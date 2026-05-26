from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=False)
    section_id = Column(Integer, ForeignKey("sections.id"), nullable=False)
    subject = Column(String, nullable=False)
    chapter_name = Column(String, nullable=False)
    lecture_number = Column(Integer, nullable=False)
    lecture_title = Column(String, nullable=True)
    question_text = Column(Text, nullable=False)
    option_a = Column(Text, nullable=False)
    option_b = Column(Text, nullable=False)
    option_c = Column(Text, nullable=False)
    option_d = Column(Text, nullable=False)
    correct_answer = Column(String, nullable=False)  # A, B, C, or D
    explanation = Column(Text, nullable=False)
    difficulty = Column(String, nullable=False)  # easy, medium, hard
    exam_type = Column(String, nullable=False)   # Board, CEE, IOE
    topic = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    upload = relationship("Upload", back_populates="questions")
    progress = relationship("StudentProgress", back_populates="question")
