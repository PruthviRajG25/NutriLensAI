import io
import re
from PIL import Image
import pytesseract
from pypdf import PdfReader
from app.core.config import resolve_tesseract_path
from app.schemas.models import (
    ExtractedLabMarker,
    LabReportExtractionResponse,
)
from app.utils.image_utils import preprocess_image_for_ocr

try:
    import fitz  # type: ignore
except (ImportError, OSError):
    fitz = None

KNOWN_MARKERS = [
    "Hemoglobin",
    "HbA1c",
    "Fasting Blood Glucose",
    "Blood Glucose",
    "Total Cholesterol",
    "LDL Cholesterol",
    "HDL Cholesterol",
    "Triglycerides",
    "Vitamin D",
    "Vitamin B12",
    "TSH",
    "Creatinine",
    "Serum Ferritin",
]

LINE_PATTERN = re.compile(
    r"^(?P<name>[A-Za-z0-9\s\(\)\-\/]+?)\s+"
    r"(?P<value>\d+(?:\.\d+)?)\s*"
    r"(?P<unit>g/dL|mg/dL|ng/mL|pg/mL|%|IU/L|mIU/L|mmol/L|U/L)?\s*"
    r"(?P<ref>(?:\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?)|(?:<\s*\d+(?:\.\d+)?)|(?:>\s*\d+(?:\.\d+)?))?$",
    flags=re.IGNORECASE,
)


def parse_lab_report_text(
    raw_text: str, method: str
) -> LabReportExtractionResponse:
    warnings: list[str] = []
    markers: list[ExtractedLabMarker] = []

    date_match = re.search(
        r"(?:date|reported\s*on|collected)[:\s]*(\d{4}-\d{2}-\d{2}|\d{2}[/-]\d{2}[/-]\d{4})",
        raw_text,
        flags=re.IGNORECASE,
    )
    report_date = date_match.group(1) if date_match else None

    seen_names: set[str] = set()
    for raw_line in raw_text.splitlines():
        line = re.sub(r"\s+", " ", raw_line).strip()
        if not line or len(line) > 120:
            continue

        matched = LINE_PATTERN.match(line)
        if matched:
            name = matched.group("name").strip(" :-")
            if len(name) < 2 or name.lower() in seen_names:
                continue
            seen_names.add(name.lower())
            ref = matched.group("ref")
            unit = matched.group("unit")
            markers.append(
                ExtractedLabMarker(
                    markerName=name,
                    value=matched.group("value"),
                    unit=unit,
                    referenceRange=ref,
                    uncertain=(unit is None or ref is None),
                )
            )
            continue

        for known in KNOWN_MARKERS:
            if known.lower() in line.lower() and known.lower() not in seen_names:
                num_match = re.search(r"(\d+(?:\.\d+)?)", line)
                if num_match:
                    seen_names.add(known.lower())
                    markers.append(
                        ExtractedLabMarker(
                            markerName=known,
                            value=num_match.group(1),
                            unit=None,
                            referenceRange=None,
                            uncertain=True,
                        )
                    )

    if not markers:
        warnings.append(
            "No structured laboratory markers could be reliably parsed. Please review the source document and confirm values manually."
        )

    extraction_method = "pymupdf" if method == "pymupdf" else "tesseract"
    return LabReportExtractionResponse(
        reportDate=report_date,
        extractionMethod=extraction_method,
        markers=markers[:50],
        warnings=warnings,
    )


def _extract_pdf_text(raw_bytes: bytes) -> tuple[str, list[Image.Image]]:
    if fitz is not None:
        doc = fitz.open(stream=raw_bytes, filetype="pdf")
        pages_text = [page.get_text("text") for page in doc]
        combined = "\n".join(pages_text).strip()
        if len(combined) >= 25:
            return combined, []
        rendered: list[Image.Image] = []
        for page in doc[:5]:
            pix = page.get_pixmap(dpi=200)
            rendered.append(
                Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            )
        return combined, rendered

    reader = PdfReader(io.BytesIO(raw_bytes))
    pages_text = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages_text).strip(), []


def extract_lab_report(
    raw_bytes: bytes, filename: str, content_type: str
) -> LabReportExtractionResponse:
    is_pdf = content_type == "application/pdf" or filename.lower().endswith(".pdf")

    if is_pdf:
        combined, rendered_pages = _extract_pdf_text(raw_bytes)
        if len(combined) >= 25:
            return parse_lab_report_text(combined, method="pymupdf")

        tesseract_path = resolve_tesseract_path()
        if not tesseract_path or not rendered_pages:
            return LabReportExtractionResponse(
                reportDate=None,
                extractionMethod="tesseract",
                markers=[],
                warnings=[
                    "This PDF has no selectable text or requires Tesseract OCR for scanned pages."
                ],
            )
        pytesseract.pytesseract.tesseract_cmd = tesseract_path
        ocr_chunks = [pytesseract.image_to_string(img) for img in rendered_pages]
        return parse_lab_report_text("\n".join(ocr_chunks), method="tesseract")

    tesseract_path = resolve_tesseract_path()
    if not tesseract_path:
        return LabReportExtractionResponse(
            reportDate=None,
            extractionMethod="tesseract",
            markers=[],
            warnings=[
                "Tesseract OCR executable is not installed on this machine. Install Tesseract OCR to scan image reports."
            ],
        )

    pytesseract.pytesseract.tesseract_cmd = tesseract_path
    processed = preprocess_image_for_ocr(raw_bytes)
    text = pytesseract.image_to_string(processed)
    return parse_lab_report_text(text, method="tesseract")
