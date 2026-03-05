import time
import logging
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.document import Document, DocumentType, VerificationStatus
from app.schemas.document import VerificationResult
from app.core.security import get_current_user
from app.services.ocr_service import ocr_service
from app.services.nlp_service import nlp_service
from app.services.image_service import image_service
from app.services.decision_service import decision_engine
from app.utils.file_utils import save_upload_file, read_file_bytes

router = APIRouter(prefix="/verify/handwritten", tags=["Handwritten Document Verification"])
logger = logging.getLogger(__name__)

ALLOWED_TYPES = {
    "image/jpeg", "image/jpg", "image/png", "image/tiff",
    "image/tif", "image/bmp", "image/x-png", "application/octet-stream",
}


@router.post("/", response_model=VerificationResult)
@router.post("", response_model=VerificationResult)
async def verify_handwritten_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a handwritten document for specialized OCR extraction,
    NLP content validation, and confidence-based verification.
    """
    ct = (file.content_type or "").split(";")[0].strip().lower()
    if ct not in ALLOWED_TYPES and file.filename:
        ext = file.filename.rsplit(".", 1)[-1].lower()
        ext_map = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png",
                   "tiff": "image/tiff", "tif": "image/tiff", "bmp": "image/bmp"}
        ct = ext_map.get(ext, ct)

    if ct not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{ct}'. Allowed: JPEG, PNG, TIFF, BMP"
        )

    start_time = time.time()
    filename, file_path, file_size = await save_upload_file(file, subfolder="handwritten")

    doc = Document(
        filename=filename,
        original_filename=file.filename,
        file_path=file_path,
        file_size=file_size,
        mime_type=ct,
        document_type=DocumentType.HANDWRITTEN,
        status=VerificationStatus.PROCESSING,
        owner_id=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    try:
        image_bytes = await read_file_bytes(file_path)
        img_score, forgery_indicators, _ = image_service.detect_forgery(image_bytes)
        extracted_text, ocr_conf = ocr_service.extract_text_handwritten(image_bytes)
        entities, validation_results, rejection_reasons, nlp_score = nlp_service.analyze_handwritten(extracted_text)

        status, combined, reason, final_rejections = decision_engine.decide(
            document_type=DocumentType.HANDWRITTEN,
            image_score=img_score,
            nlp_score=nlp_score,
            rejection_reasons=rejection_reasons,
            validation_results=validation_results,
        )

        elapsed_ms = int((time.time() - start_time) * 1000)

        doc.image_confidence_score = img_score
        doc.nlp_confidence_score = nlp_score
        doc.combined_score = combined
        doc.extracted_text = extracted_text
        doc.extracted_entities = entities
        doc.validation_results = validation_results
        doc.forgery_indicators = forgery_indicators
        doc.status = status
        doc.decision_reason = reason
        doc.rejection_reasons = final_rejections if status == VerificationStatus.REJECTED else []
        doc.processing_time_ms = elapsed_ms
        db.commit()
        db.refresh(doc)

        return VerificationResult(
            document_id=doc.id,
            status=status,
            combined_score=combined,
            image_confidence_score=img_score,
            nlp_confidence_score=nlp_score,
            extracted_text=extracted_text,
            extracted_entities=entities,
            validation_results=validation_results,
            forgery_indicators=forgery_indicators,
            decision_reason=reason,
            rejection_reasons=final_rejections,
            processing_time_ms=elapsed_ms,
        )

    except Exception as e:
        logger.error(f"Handwritten verification error: {e}", exc_info=True)
        doc.status = VerificationStatus.ERROR
        doc.decision_reason = f"Processing error: {str(e)}"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Verification failed: {str(e)}")
