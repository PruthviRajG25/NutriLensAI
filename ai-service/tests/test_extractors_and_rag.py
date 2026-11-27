from fastapi.testclient import TestClient
from app.extractors.food_label_extractor import parse_food_label_text
from app.extractors.lab_report_extractor import extract_lab_report
from app.main import app
from app.retrieval.rag_store import retrieve_relevant_sources

client = TestClient(app)


def _build_minimal_pdf(lines: list[str]) -> bytes:
    """Create a valid minimal single-page PDF with selectable text for unit tests."""
    escaped = []
    y = 740
    for line in lines:
        safe = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        escaped.append(f"BT /F1 12 Tf 50 {y} Td ({safe}) Tj ET")
        y -= 18
    stream = "\n".join(escaped).encode("latin-1")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        b"4 0 obj\n<< /Length "
        + str(len(stream)).encode("ascii")
        + b" >>\nstream\n"
        + stream
        + b"\nendstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))

    pdf.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(pdf)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["service"] == "nutrilens-ai-service"
    assert data["status"] == "ok"


def test_food_label_parser_keeps_missing_values_null():
    sample_ocr = """
    Serving Size: 40 g
    Calories 150 kcal
    Protein 6 g
    Total Fat 3.5 g
    Total Sugars 2 g
    Sodium 110 mg
    Ingredients: Rolled oats, chia seeds, almonds
    """
    parsed = parse_food_label_text(sample_ocr)
    assert parsed.extractedNutrition.calories == 150.0
    assert parsed.extractedNutrition.proteinG == 6.0
    assert parsed.extractedNutrition.transFatG is None
    assert parsed.extractedNutrition.addedSugarG is None
    assert "almonds" in parsed.allergens


def test_lab_report_pdf_extraction():
    pdf_bytes = _build_minimal_pdf(
        [
            "Date: 2026-11-20",
            "Hemoglobin 14.1 g/dL 13.0 - 17.0",
            "Fasting Blood Glucose 92 mg/dL 70 - 99",
        ]
    )

    result = extract_lab_report(pdf_bytes, "lab.pdf", "application/pdf")
    assert result.extractionMethod == "pymupdf"
    assert result.reportDate == "2026-11-20"
    names = [m.markerName for m in result.markers]
    assert "Hemoglobin" in names
    assert "Fasting Blood Glucose" in names


def test_rag_source_attribution():
    sources = retrieve_relevant_sources("How much added sugar and sodium per day?")
    assert len(sources) >= 1
    orgs = {s.organization for s in sources}
    assert "WHO" in orgs or "FDA" in orgs


def test_chat_endpoint_returns_sources_and_disclaimer():
    res = client.post(
        "/chat",
        json={
            "message": "What does WHO recommend for added sugar and salt?",
            "userContext": {"allergies": ["peanuts"]},
            "history": [],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["sources"]) >= 1
    assert "not medical diagnosis" in body["disclaimer"].lower()
