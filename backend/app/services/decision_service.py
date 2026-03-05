import logging
from typing import Optional, List, Tuple, Dict, Any
from app.config import get_settings
from app.models.document import DocumentType, VerificationStatus

logger = logging.getLogger(__name__)
settings = get_settings()


class DecisionEngine:
    """
    Combines image authenticity score and NLP validation score
    to produce a final VERIFIED / REJECTED decision.
    """

    def __init__(self):
        self.image_threshold = settings.image_confidence_threshold
        self.nlp_threshold = settings.nlp_confidence_threshold
        self.combined_threshold = settings.combined_threshold

    def decide(
        self,
        document_type: DocumentType,
        image_score: Optional[float],
        nlp_score: Optional[float],
        rejection_reasons: List[str],
        validation_results: Dict[str, bool],
    ) -> Tuple[VerificationStatus, float, str, List[str]]:
        """
        Core decision logic.
        Returns: (status, combined_score, decision_reason, final_rejection_reasons)
        """
        final_rejections = list(rejection_reasons)
        decision_parts = []

        if document_type == DocumentType.IMAGE:
            # Image-only: only forgery detection matters
            combined = image_score or 0.0
            if combined >= self.image_threshold:
                status = VerificationStatus.VERIFIED
                reason = (
                    f"Image authenticity confirmed. "
                    f"Forgery detection score: {combined:.1%} "
                    f"(threshold: {self.image_threshold:.1%})"
                )
            else:
                status = VerificationStatus.REJECTED
                reason = (
                    f"Image failed authenticity check. "
                    f"Score: {combined:.1%} below threshold {self.image_threshold:.1%}"
                )
                if not final_rejections:
                    final_rejections.append("Image authenticity score below acceptable threshold")

        elif document_type == DocumentType.PRINTED:
            # Printed doc: NLP is primary, image score is secondary
            img_w, nlp_w = 0.30, 0.70
            if image_score is not None:
                combined = (image_score * img_w) + ((nlp_score or 0.0) * nlp_w)
            else:
                combined = nlp_score or 0.0

            # Check if required fields passed
            required_fields = ["name", "date", "id_number"]
            missing_required = [f for f in required_fields if not validation_results.get(f, False)]

            if missing_required:
                status = VerificationStatus.REJECTED
                reason = f"Missing required fields: {', '.join(missing_required)}. Combined score: {combined:.1%}"
            elif combined >= self.combined_threshold:
                status = VerificationStatus.VERIFIED
                reason = (
                    f"Printed document verified. "
                    f"All required fields present. Combined score: {combined:.1%}"
                )
            else:
                status = VerificationStatus.REJECTED
                reason = f"Combined score {combined:.1%} below threshold {self.combined_threshold:.1%}"
                if not final_rejections:
                    final_rejections.append("Insufficient document confidence score")

        elif document_type == DocumentType.HANDWRITTEN:
            # Handwritten: NLP heavily weighted, lower expectations
            img_w, nlp_w = 0.25, 0.75
            if image_score is not None:
                combined = (image_score * img_w) + ((nlp_score or 0.0) * nlp_w)
            else:
                combined = nlp_score or 0.0

            adjusted_threshold = self.combined_threshold * 0.90  # Slightly lenient for handwritten

            required_fields = ["name", "date", "id_number"]
            missing_required = [f for f in required_fields if not validation_results.get(f, False)]

            if len(missing_required) > 1:
                status = VerificationStatus.REJECTED
                reason = f"Multiple required fields missing: {', '.join(missing_required)}"
            elif combined >= adjusted_threshold:
                status = VerificationStatus.VERIFIED
                reason = (
                    f"Handwritten document verified. "
                    f"Core fields identified. Score: {combined:.1%}"
                )
            else:
                status = VerificationStatus.REJECTED
                reason = f"Handwritten document score {combined:.1%} insufficient for verification"
                if not final_rejections:
                    final_rejections.append("Handwritten content could not be reliably verified")
        else:
            combined = 0.0
            status = VerificationStatus.ERROR
            reason = "Unknown document type"

        return status, round(combined, 4), reason, final_rejections


decision_engine = DecisionEngine()
