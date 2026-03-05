import re
import logging
from typing import Dict, Any, Tuple, List, Optional

logger = logging.getLogger(__name__)

# Required field patterns
PATTERNS = {
    "name": [
        r"(?i)(?:name|full\s*name|applicant)[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})",
        r"I,\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})[,\s]",
        r"\b([A-Z][a-z]+\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b",
    ],
    "date": [
        r"\b(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})\b",
        r"\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|"
        r"August|September|October|November|December)\s+\d{4})\b",
        r"\b(\d{4}[\/\-]\d{2}[\/\-]\d{2})\b",
    ],
    "id_number": [
        r"(?i)(?:id|id\s*number|id\s*no|reference|ref)[:\s#]+([A-Z0-9\-]{6,20})",
        r"\b([A-Z]{2,3}[-\s]?\d{4,10}[-\s]?\d{0,6})\b",
        r"(?i)(?:passport|license|doc)[:\s#]+([A-Z0-9]{6,15})",
    ],
    "authority": [
        r"(?i)(?:authority|issued\s*by|department|ministry|office)[:\s]+(.{5,60}?)(?:\n|$)",
    ],
    "expiry": [
        r"(?i)(?:expir[ey]|valid\s*until|expiry\s*date)[:\s]+(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})",
    ]
}

REQUIRED_FIELDS = ["name", "date", "id_number"]
OPTIONAL_FIELDS = ["authority", "expiry"]


class NLPService:
    def __init__(self):
        self.spacy_available = self._load_spacy()

    def _load_spacy(self) -> bool:
        try:
            import spacy
            try:
                self.nlp = spacy.load("en_core_web_sm")
                return True
            except OSError:
                logger.warning("spaCy model not found — using regex NLP fallback")
                self.nlp = None
                return False
        except ImportError:
            logger.warning("spaCy not installed — using regex NLP fallback")
            self.nlp = None
            return False

    def extract_entities(self, text: str) -> Dict[str, Any]:
        """Extract named entities from text."""
        entities = {}

        # Regex-based extraction
        for field, patterns in PATTERNS.items():
            for pattern in patterns:
                match = re.search(pattern, text)
                if match:
                    entities[field] = match.group(1).strip()
                    break

        # Augment with spaCy if available
        if self.spacy_available and self.nlp:
            try:
                doc = self.nlp(text)
                for ent in doc.ents:
                    if ent.label_ == "PERSON" and "name" not in entities:
                        entities["name"] = ent.text
                    elif ent.label_ == "DATE" and "date" not in entities:
                        entities["date"] = ent.text
                    elif ent.label_ == "ORG" and "authority" not in entities:
                        entities["authority"] = ent.text
            except Exception as e:
                logger.warning(f"spaCy extraction error: {e}")

        return entities

    def validate_fields(self, entities: Dict[str, Any], text: str) -> Tuple[Dict[str, bool], List[str], float]:
        """
        Validate required fields and return (results_dict, rejection_reasons, confidence_score).
        """
        results = {}
        rejection_reasons = []

        # Check required fields
        for field in REQUIRED_FIELDS:
            present = field in entities and bool(entities[field])
            results[field] = present
            if not present:
                rejection_reasons.append(f"Missing required field: {field.replace('_', ' ').title()}")

        # Check optional fields
        for field in OPTIONAL_FIELDS:
            results[field] = field in entities and bool(entities[field])

        # Content quality checks
        if len(text.strip()) < 20:
            rejection_reasons.append("Extracted text too short — possible OCR failure")
            results["text_quality"] = False
        else:
            results["text_quality"] = True

        # ID format validation
        if "id_number" in entities:
            id_val = entities["id_number"]
            if len(id_val) < 5:
                rejection_reasons.append("ID number format appears invalid")
                results["id_format_valid"] = False
            else:
                results["id_format_valid"] = True

        # Date format validation
        if "date" in entities:
            results["date_format_valid"] = True
        else:
            results["date_format_valid"] = False

        # Compute confidence score
        required_passed = sum(1 for f in REQUIRED_FIELDS if results.get(f, False))
        optional_passed = sum(1 for f in OPTIONAL_FIELDS if results.get(f, False))
        total_score = (required_passed / len(REQUIRED_FIELDS)) * 0.70
        total_score += (optional_passed / len(OPTIONAL_FIELDS)) * 0.20
        if results.get("text_quality"):
            total_score += 0.10

        return results, rejection_reasons, round(total_score, 3)

    def analyze_handwritten(self, text: str) -> Tuple[Dict[str, Any], Dict[str, bool], List[str], float]:
        """Full NLP pipeline for handwritten documents."""
        entities = self.extract_entities(text)
        validation, rejections, confidence = self.validate_fields(entities, text)

        # Handwritten penalty — inherently less reliable
        adjusted_confidence = confidence * 0.88

        return entities, validation, rejections, round(adjusted_confidence, 3)

    def analyze_printed(self, text: str) -> Tuple[Dict[str, Any], Dict[str, bool], List[str], float]:
        """Full NLP pipeline for printed documents."""
        entities = self.extract_entities(text)
        validation, rejections, confidence = self.validate_fields(entities, text)
        return entities, validation, rejections, confidence


nlp_service = NLPService()
