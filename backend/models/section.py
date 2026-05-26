from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Section(Base):
    __tablename__ = "sections"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)     # e.g. 'A', 'B', 'C'
    stream = Column(String, nullable=False)   # 'bio' or 'physical'
    grade = Column(String, nullable=False)    # '11' or '12'
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    school = relationship("School", back_populates="sections")
    users = relationship("User", back_populates="section")
    uploads = relationship("Upload", back_populates="section")
    teacher_sections = relationship("TeacherSection", back_populates="section")
