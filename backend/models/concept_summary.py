from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from database import Base
from sqlalchemy.orm import relationship
from datetime import datetime

class ConceptSummary(Base):
    __tablename__ = "concept_summaries"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=False, unique=True)
    section_id = Column(Integer, ForeignKey("sections.id"), nullable=False)
    subject = Column(String, nullable=False)
    chapter_name = Column(String, nullable=False)
    lecture_number = Column(Integer, nullable=False)
    lecture_title = Column(String, nullable=False)
    summary_paragraph_1 = Column(Text, nullable=False)
    summary_paragraph_2 = Column(Text, nullable=False)
    key_formulas_display = Column(Text, nullable=True)
    real_world_example = Column(Text, nullable=True)
    closing_line = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    upload = relationship("Upload", back_populates="concept_summary")
