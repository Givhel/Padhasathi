from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime, date

class Upload(Base):
    __tablename__ = "uploads"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    leader_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    section_id = Column(Integer, ForeignKey("sections.id"), nullable=False)
    subject = Column(String, nullable=False)
    chapter_name = Column(String, nullable=False)
    lecture_number = Column(Integer, nullable=False)
    lecture_title = Column(String, nullable=False)

    # Physics / Mathematics fields
    formulas_equations = Column(Text, nullable=True)
    numerical_examples = Column(Text, nullable=True)
    key_concepts = Column(Text, nullable=True)

    # Biology fields
    concepts_definitions = Column(Text, nullable=True)
    diagrams_structures = Column(Text, nullable=True)
    important_points = Column(Text, nullable=True)

    # Chemistry fields
    reactions_equations = Column(Text, nullable=True)
    concepts_mechanisms = Column(Text, nullable=True)
    numerical_examples_chem = Column(Text, nullable=True)

    upload_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="pending")  # pending, processing, completed, failed

    leader = relationship("User", back_populates="uploads")
    section = relationship("Section", back_populates="uploads")
    questions = relationship("Question", back_populates="upload")
    concept_summary = relationship("ConceptSummary", back_populates="upload", uselist=False)
