from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.database import Base


class DocumentType(str, enum.Enum):
    IMAGE = "image"
    PRINTED = "printed"
    HANDWRITTEN = "handwritten"


class VerificationStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    VERIFIED = "verified"
    REJECTED = "rejected"
    ERROR = "error"


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=True)
    mime_type = Column(String, nullable=True)
    document_type = Column(Enum(DocumentType), nullable=False)
    status = Column(Enum(VerificationStatus), default=VerificationStatus.PENDING)

    # Scores
    image_confidence_score = Column(Float, nullable=True)
    nlp_confidence_score = Column(Float, nullable=True)
    combined_score = Column(Float, nullable=True)

    # OCR & NLP Results
    extracted_text = Column(Text, nullable=True)
    extracted_entities = Column(JSON, nullable=True)   # {name, date, id_number, ...}
    validation_results = Column(JSON, nullable=True)   # {field: pass/fail, ...}
    forgery_indicators = Column(JSON, nullable=True)   # list of detected anomalies

    # Decision
    decision_reason = Column(Text, nullable=True)
    rejection_reasons = Column(JSON, nullable=True)

    # Metadata
    processing_time_ms = Column(Integer, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    owner = relationship("User", back_populates="documents")

    def __repr__(self):
        return f"<Document(id={self.id}, type={self.document_type}, status={self.status})>"
