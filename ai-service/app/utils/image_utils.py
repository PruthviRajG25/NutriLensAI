import io
from PIL import Image, ImageOps


def preprocess_image_for_ocr(raw_bytes: bytes) -> Image.Image:
    """Normalize orientation, convert to grayscale, and upscale small labels for Tesseract."""
    image = Image.open(io.BytesIO(raw_bytes))
    image = ImageOps.exif_transpose(image)
    gray = ImageOps.grayscale(image)
    width, height = gray.size
    if width < 900:
        scale = 900 / max(width, 1)
        gray = gray.resize((int(width * scale), int(height * scale)))
    return ImageOps.autocontrast(gray)
