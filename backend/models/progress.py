from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class StudentProgress(Base):
    __tablename__ = "student_progress"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=False)
    is_completed = Column(Boolean, default=False)
    is_correct = Column(Boolean, nullable=True)
    selected_answer = Column(String, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    attempts = Column(Integer, default=0)
    concept_viewed = Column(Boolean, default=False)

    student = relationship("User", back_populates="progress")
    question = relationship("Question", back_populates="progress")


class StudentStreak(Base):
    __tablename__ = "student_streaks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    last_active_date = Column(Date, nullable=True)
    total_questions_solved = Column(Integer, default=0)
    total_correct = Column(Integer, default=0)
    weekly_score = Column(Integer, default=0)
    monthly_score = Column(Integer, default=0)

    # Doubt community stats
    doubt_points_total = Column(Integer, default=0)
    doubt_points_weekly = Column(Integer, default=0)
    doubt_points_monthly = Column(Integer, default=0)
    doubts_asked = Column(Integer, default=0)
    doubts_answered = Column(Integer, default=0)
    doubts_verified = Column(Integer, default=0)

    student = relationship("User", back_populates="streak")


class LeaderStat(Base):
    __tablename__ = "leader_stats"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    leader_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    total_uploads = Column(Integer, default=0)
    streak_days = Column(Integer, default=0)
    last_upload_date = Column(Date, nullable=True)
    leader_score = Column(Integer, default=0)
    warnings = Column(Integer, default=0)

    leader = relationship("User", back_populates="leader_stat")
