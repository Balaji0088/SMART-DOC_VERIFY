from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from collections import defaultdict
from app.database import get_db
from app.models.document import Document, DocumentType, VerificationStatus
from app.models.user import User
from app.schemas.document import AnalyticsResponse
from app.core.security import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin Analytics"])


@router.get("/analytics", response_model=AnalyticsResponse)
def get_analytics(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """
    Admin-only endpoint: comprehensive analytics on all document verifications.
    """
    # Total counts
    total = db.query(func.count(Document.id)).scalar() or 0
    verified = db.query(func.count(Document.id)).filter(
        Document.status == VerificationStatus.VERIFIED
    ).scalar() or 0
    rejected = db.query(func.count(Document.id)).filter(
        Document.status == VerificationStatus.REJECTED
    ).scalar() or 0
    pending = db.query(func.count(Document.id)).filter(
        Document.status == VerificationStatus.PENDING
    ).scalar() or 0
    error = db.query(func.count(Document.id)).filter(
        Document.status == VerificationStatus.ERROR
    ).scalar() or 0

    verification_rate = round(verified / total, 4) if total > 0 else 0.0

    # Monthly trend — last 12 months
    twelve_months_ago = datetime.utcnow() - timedelta(days=365)
    monthly_docs = (
        db.query(Document)
        .filter(Document.created_at >= twelve_months_ago)
        .all()
    )

    monthly_data = defaultdict(lambda: {"total": 0, "verified": 0, "rejected": 0})
    for doc in monthly_docs:
        key = doc.created_at.strftime("%Y-%m")
        monthly_data[key]["total"] += 1
        if doc.status == VerificationStatus.VERIFIED:
            monthly_data[key]["verified"] += 1
        elif doc.status == VerificationStatus.REJECTED:
            monthly_data[key]["rejected"] += 1

    monthly_trend = [
        {"month": k, **v}
        for k, v in sorted(monthly_data.items())
    ]

    # Document type breakdown
    type_breakdown = {}
    for doc_type in DocumentType:
        count = db.query(func.count(Document.id)).filter(
            Document.document_type == doc_type
        ).scalar() or 0
        type_breakdown[doc_type.value] = count

    return AnalyticsResponse(
        total_uploads=total,
        verified_count=verified,
        rejected_count=rejected,
        pending_count=pending,
        error_count=error,
        verification_rate=verification_rate,
        monthly_trend=monthly_trend,
        document_type_breakdown=type_breakdown,
    )


@router.get("/documents", response_model=list)
def list_all_documents(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """List all documents across all users (admin only)."""
    from app.schemas.document import DocumentResponse
    docs = db.query(Document).offset(skip).limit(limit).all()
    return [DocumentResponse.model_validate(d) for d in docs]


@router.get("/users")
def list_all_users(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """List all registered users (admin only)."""
    from app.schemas.user import UserResponse
    users = db.query(User).all()
    return [UserResponse.model_validate(u) for u in users]
