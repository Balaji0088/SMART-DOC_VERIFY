from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models.document import DocumentType, VerificationStatus


class DocumentBase(BaseModel):
    document_type: DocumentType


class DocumentResponse(BaseModel):
    id: int
    filename: str
    original_filename: str
    document_type: DocumentType
    status: VerificationStatus
    image_confidence_score: Optional[float] = None
    nlp_confidence_score: Optional[float] = None
    combined_score: Optional[float] = None
    extracted_text: Optional[str] = None
    extracted_entities: Optional[Dict[str, Any]] = None
    validation_results: Optional[Dict[str, Any]] = None
    forgery_indicators: Optional[List[str]] = None
    decision_reason: Optional[str] = None
    rejection_reasons: Optional[List[str]] = None
    processing_time_ms: Optional[int] = None
    owner_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class VerificationResult(BaseModel):
    document_id: int
    status: VerificationStatus
    combined_score: float
    image_confidence_score: Optional[float] = None
    nlp_confidence_score: Optional[float] = None
    extracted_text: Optional[str] = None
    extracted_entities: Optional[Dict[str, Any]] = None
    validation_results: Optional[Dict[str, Any]] = None
    forgery_indicators: Optional[List[str]] = None
    decision_reason: str
    rejection_reasons: Optional[List[str]] = None
    processing_time_ms: int


class AnalyticsResponse(BaseModel):
    total_uploads: int
    verified_count: int
    rejected_count: int
    pending_count: int
    error_count: int
    verification_rate: float
    monthly_trend: List[Dict[str, Any]]
    document_type_breakdown: Dict[str, int]


class MonthlyTrend(BaseModel):
    month: str
    total: int
    verified: int
    rejected: int
