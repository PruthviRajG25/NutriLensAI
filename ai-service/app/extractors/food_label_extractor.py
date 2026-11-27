import re
import pytesseract
from PIL import Image
from app.core.config import resolve_tesseract_path
from app.schemas.models import (
    FoodLabelExtractionResponse,
    NutritionFieldsSchema,
)
from app.utils.image_utils import preprocess_image_for_ocr

COMMON_ALLERGENS = [
    "milk",
    "dairy",
    "peanuts",
    "tree nuts",
    "almonds",
    "cashews",
    "soy",
    "wheat",
    "gluten",
    "egg",
    "eggs",
    "fish",
    "shellfish",
    "sesame",
]


def _extract_number(pattern: str, text: str) -> float | None:
    match = re.search(pattern, text, flags=re.IGNORECASE)
    if not match:
        return None
    try:
        return float(match.group(1))
    except (ValueError, IndexError):
        return None


def parse_food_label_text(raw_text: str) -> FoodLabelExtractionResponse:
    """Parse OCR text into structured nutrition fields. Unavailable values stay None (null)."""
    normalized = re.sub(r"[ \t]+", " ", raw_text).strip()
    warnings: list[str] = []

    serving_match = re.search(
        r"serving\s*size[:\s]*([^\n\r]{2,40})", normalized, flags=re.IGNORECASE
    )
    serving_size = serving_match.group(1).strip() if serving_match else None

    fields = NutritionFieldsSchema(
        productName=None,
        servingSize=serving_size,
        calories=_extract_number(
            r"(?:calories|energy)\D{0,15}(\d+(?:\.\d+)?)\s*(?:kcal)?", normalized
        ),
        proteinG=_extract_number(
            r"protein\D{0,15}(\d+(?:\.\d+)?)\s*g", normalized
        ),
        carbohydratesG=_extract_number(
            r"(?:total\s*)?carbohydrate[s]?\D{0,15}(\d+(?:\.\d+)?)\s*g",
            normalized,
        ),
        totalFatG=_extract_number(
            r"total\s*fat\D{0,15}(\d+(?:\.\d+)?)\s*g", normalized
        ),
        saturatedFatG=_extract_number(
            r"saturated\s*fat\D{0,15}(\d+(?:\.\d+)?)\s*g", normalized
        ),
        transFatG=_extract_number(
            r"trans\s*fat\D{0,15}(\d+(?:\.\d+)?)\s*g", normalized
        ),
        totalSugarG=_extract_number(
            r"(?:total\s*)?sugars?\D{0,15}(\d+(?:\.\d+)?)\s*g", normalized
        ),
        addedSugarG=_extract_number(
            r"(?:includes\s*)?added\s*sugars?\D{0,15}(\d+(?:\.\d+)?)\s*g",
            normalized,
        ),
        sodiumMg=_extract_number(
            r"sodium\D{0,15}(\d+(?:\.\d+)?)\s*mg", normalized
        ),
    )

    ingredients: list[str] = []
    ing_match = re.search(
        r"ingredients[:\s]*([^\n\r]+)", normalized, flags=re.IGNORECASE
    )
    if ing_match:
        ingredients = [
            item.strip(" .")
            for item in ing_match.group(1).split(",")
            if item.strip(" .")
        ][:25]

    lowered = normalized.lower()
    allergens = [a for a in COMMON_ALLERGENS if a in lowered]

    populated_count = sum(
        1
        for value in [
            fields.calories,
            fields.proteinG,
            fields.carbohydratesG,
            fields.totalFatG,
            fields.totalSugarG,
            fields.sodiumMg,
        ]
        if value is not None
    )
    if populated_count == 0:
        warnings.append(
            "No nutrition values could be confidently read from the image. Please verify or enter fields manually."
        )
    elif populated_count < 4:
        warnings.append(
            "Some nutrition fields were not detected and remain null. Please confirm all values."
        )

    confidence = round(min(0.95, 0.35 + populated_count * 0.1), 2)
    return FoodLabelExtractionResponse(
        extractedNutrition=fields,
        ingredients=ingredients,
        allergens=allergens,
        confidence=confidence if populated_count > 0 else 0.0,
        warnings=warnings,
    )


def extract_food_label_from_image(raw_bytes: bytes) -> FoodLabelExtractionResponse:
    tesseract_path = resolve_tesseract_path()
    if not tesseract_path:
        return FoodLabelExtractionResponse(
            extractedNutrition=NutritionFieldsSchema(),
            ingredients=[],
            allergens=[],
            confidence=0.0,
            warnings=[
                "Tesseract OCR executable is not installed on this machine. Install Tesseract OCR or enter label values manually."
            ],
        )

    pytesseract.pytesseract.tesseract_cmd = tesseract_path
    processed: Image.Image = preprocess_image_for_ocr(raw_bytes)
    text = pytesseract.image_to_string(processed)
    return parse_food_label_text(text)
