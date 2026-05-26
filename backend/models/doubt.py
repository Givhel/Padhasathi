from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Date, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime


class Doubt(Base):
    __tablename__ = "doubts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=False)
    section_id = Column(Integer, ForeignKey("sections.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject = Column(String, nullable=False)
    chapter_name = Column(String, nullable=False)
    lecture_number = Column(Integer, nullable=False)
    doubt_text = Column(Text, nullable=False)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    views = Column(Integer, default=0)

    student = relationship("User", foreign_keys=[student_id])
    upload = relationship("Upload")
    section = relationship("Section")
    answers = relationship("DoubtAnswer", back_populates="doubt", order_by="DoubtAnswer.created_at")


class DoubtAnswer(Base):
    __tablename__ = "doubt_answers"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    doubt_id = Column(Integer, ForeignKey("doubts.id"), nullable=False)
    answered_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    answer_text = Column(Text, nullable=False)
    is_verified = Column(Boolean, default=False)
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime, nullable=True)
    upvotes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    doubt = relationship("Doubt", back_populates="answers")
    answerer = relationship("User", foreign_keys=[answered_by])
    verifier = relationship("User", foreign_keys=[verified_by])
    upvote_records = relationship("DoubtUpvote", back_populates="answer")


class DoubtUpvote(Base):
    __tablename__ = "doubt_upvotes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    answer_id = Column(Integer, ForeignKey("doubt_answers.id"), nullable=False)
    upvoted_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (UniqueConstraint("answer_id", "upvoted_by", name="uq_doubt_upvote"),)

    answer = relationship("DoubtAnswer", back_populates="upvote_records")
    user = relationship("User", foreign_keys=[upvoted_by])


class DoubtPoints(Base):
    __tablename__ = "doubt_points"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    points = Column(Integer, default=0)
    action = Column(String, nullable=False)  # 'asked', 'answered', 'verified', 'upvoted', 'resolved'
    doubt_id = Column(Integer, ForeignKey("doubts.id"), nullable=True)
    answer_id = Column(Integer, ForeignKey("doubt_answers.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("User", foreign_keys=[student_id])


class DoubtBadge(Base):
    __tablename__ = "doubt_badges"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    badge_name = Column(String, nullable=False)
    badge_description = Column(String, nullable=False)
    awarded_at = Column(DateTime, default=datetime.utcnow)
    month = Column(String, nullable=True)  # e.g. '2025-06'

    student = relationship("User", foreign_keys=[student_id])
