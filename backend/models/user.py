from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # 'student', 'leader', 'teacher', 'admin'
    section_id = Column(Integer, ForeignKey("sections.id"), nullable=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    stream = Column(String, nullable=True)  # 'bio' or 'physical'
    grade = Column(String, nullable=True)   # '11' or '12'
    subject = Column(String, nullable=True) # 'physics','chemistry','biology','mathematics' — teachers only
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    section = relationship("Section", back_populates="users")
    school = relationship("School", back_populates="users")
    uploads = relationship("Upload", back_populates="leader")
    progress = relationship("StudentProgress", back_populates="student")
    streak = relationship("StudentStreak", back_populates="student", uselist=False)
    leader_stat = relationship("LeaderStat", back_populates="leader", uselist=False)
    teacher_sections = relationship("TeacherSection", back_populates="teacher")
    

    