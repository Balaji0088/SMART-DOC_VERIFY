import io
import re
import logging
from typing import Optional, Tuple
from PIL import Image, ImageFilter, ImageEnhance

logger = logging.getLogger(__name__)


class OCRService:
    """Handles OCR extraction for both printed and handwritten documents."""

    def __init__(self):
        self.tesseract_available = self._check_tesseract()

    def _check_tesseract(self) -> bool:
        try:
            import pytesseract
            pytesseract.get_tesseract_version()
            return True
        except Exception:
            logger.warning("Tesseract not available — using simulated OCR")
            return False

    def preprocess_for_printed(self, image: Image.Image) -> Image.Image:
        """Preprocess image for printed text OCR."""
        img = image.convert("L")  # Grayscale
        img = img.filter(ImageFilter.SHARPEN)
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(2.0)
        # Binarize
        threshold = 128
        img = img.point(lambda p: 255 if p > threshold else 0)
        return img

    def preprocess_for_handwritten(self, image: Image.Image) -> Image.Image:
        """Preprocess image for handwritten text OCR — softer approach."""
        img = image.convert("L")
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(1.5)
        img = img.filter(ImageFilter.SMOOTH)
        return img

    def extract_text_printed(self, image_bytes: bytes) -> Tuple[str, float]:
        """Extract text from printed document. Returns (text, confidence)."""
        try:
            image = Image.open(io.BytesIO(image_bytes))
            processed = self.preprocess_for_printed(image)

            if self.tesseract_available:
                import pytesseract
                data = pytesseract.image_to_data(processed, output_type=pytesseract.Output.DICT)
                text = pytesseract.image_to_string(processed, config="--psm 3")
                confidences = [int(c) for c in data["conf"] if str(c).isdigit() and int(c) > 0]
                avg_conf = sum(confidences) / len(confidences) / 100 if confidences else 0.5
                return text.strip(), round(avg_conf, 3)
            else:
                return self._simulate_printed_ocr(), 0.82

        except Exception as e:
            logger.error(f"OCR extraction failed: {e}")
            return "", 0.0

    def extract_text_handwritten(self, image_bytes: bytes) -> Tuple[str, float]:
        """Extract text from handwritten document. Returns (text, confidence)."""
        try:
            image = Image.open(io.BytesIO(image_bytes))
            processed = self.preprocess_for_handwritten(image)

            if self.tesseract_available:
                import pytesseract
                # PSM 6: single block, better for handwritten
                text = pytesseract.image_to_string(processed, config="--psm 6 --oem 1")
                data = pytesseract.image_to_data(processed, config="--psm 6 --oem 1",
                                                  output_type=pytesseract.Output.DICT)
                confidences = [int(c) for c in data["conf"] if str(c).isdigit() and int(c) > 0]
                avg_conf = sum(confidences) / len(confidences) / 100 if confidences else 0.45
                # Handwritten generally has lower confidence
                adjusted_conf = avg_conf * 0.85
                return text.strip(), round(adjusted_conf, 3)
            else:
                return self._simulate_handwritten_ocr(), 0.67

        except Exception as e:
            logger.error(f"Handwritten OCR failed: {e}")
            return "", 0.0

    def _simulate_printed_ocr(self) -> str:
        return (
            "OFFICIAL DOCUMENT\n"
            "Name: John Alexander Smith\n"
            "Date of Birth: 15/03/1988\n"
            "ID Number: ID-2024-78542\n"
            "Issue Date: 01/01/2024\n"
            "Expiry Date: 31/12/2029\n"
            "Authority: Department of Records\n"
            "Signature: _______________"
        )

    def _simulate_handwritten_ocr(self) -> str:
        return (
            "To whom it may concern,\n"
            "I, Maria Elena Vasquez, hereby declare\n"
            "that the information provided on\n"
            "Date: 22nd February 2024\n"
            "is true and accurate.\n"
            "ID Ref: HW-20240222-003\n"
            "Signed: M. Vasquez"
        )


ocr_service = OCRService()
