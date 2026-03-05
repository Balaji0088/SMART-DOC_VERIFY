import time
import logging
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.document import Document, DocumentType, VerificationStatus
from app.schemas.document import VerificationResult
from app.core.security import get_current_user
from app.services.image_service import image_service
from app.services.decision_service import decision_engine
from app.utils.file_utils import save_upload_file, read_file_bytes

router = APIRouter(prefix="/verify/image", tags=["Image Verification"])
logger = logging.getLogger(__name__)

# Accept both lowercase and uppercase MIME variants Windows may send
ALLOWED_TYPES = {
    "image/jpeg", "image/jpg", "image/png", "image/tiff",
    "image/bmp", "image/webp", "image/x-png",
    # Some browsers send these for tiff
    "image/tif", "image/x-tiff",
    # Fallback: octet-stream can happen when browser can't detect type
    "application/octet-stream",
}


@router.post("/", response_model=VerificationResult)
@router.post("", response_model=VerificationResult)  # accept with or without trailing slash
async def verify_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Upload an image document for forgery detection.
    Returns authenticity score and final verification decision.
    """
    # Normalise content type (strip charset suffix if present)
    ct = (file.content_type or "").split(";")[0].strip().lower()

    # Fallback: infer from filename extension if content_type is missing
    if ct not in ALLOWED_TYPES and file.filename:
        ext = file.filename.rsplit(".", 1)[-1].lower()
        ext_map = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png",
                   "tiff": "image/tiff", "tif": "image/tiff", "bmp": "image/bmp",
                   "webp": "image/webp"}
        ct = ext_map.get(ext, ct)

    if ct not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{ct}'. Allowed: JPEG, PNG, TIFF, BMP, WebP"
        )

    start_time = time.time()

    filename, file_path, file_size = await save_upload_file(file, subfolder="images")

    doc = Document(
        filename=filename,
        original_filename=file.filename,
        file_path=file_path,
        file_size=file_size,
        mime_type=ct,
        document_type=DocumentType.IMAGE,
        status=VerificationStatus.PROCESSING,
        owner_id=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    try:
        image_bytes = await read_file_bytes(file_path)
        img_score, indicators, analysis = image_service.detect_forgery(image_bytes)

        status, combined, reason, rejections = decision_engine.decide(
            document_type=DocumentType.IMAGE,
            image_score=img_score,
            nlp_score=None,
            rejection_reasons=indicators if img_score < 0.65 else [],
            validation_results={},
        )

        elapsed_ms = int((time.time() - start_time) * 1000)

        doc.image_confidence_score = img_score
        doc.combined_score = combined
        doc.status = status
        doc.decision_reason = reason
        doc.forgery_indicators = indicators
        doc.rejection_reasons = rejections if status == VerificationStatus.REJECTED else []
        doc.processing_time_ms = elapsed_ms
        db.commit()
        db.refresh(doc)

        return VerificationResult(
            document_id=doc.id,
            status=status,
            combined_score=combined,
            image_confidence_score=img_score,
            forgery_indicators=indicators,
            decision_reason=reason,
            rejection_reasons=rejections,
            processing_time_ms=elapsed_ms,
        )

    except Exception as e:
        logger.error(f"Image verification error: {e}", exc_info=True)
        doc.status = VerificationStatus.ERROR
        doc.decision_reason = f"Processing error: {str(e)}"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Verification failed: {str(e)}")
