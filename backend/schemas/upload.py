from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


class UploadCreate(BaseModel):
    subject: str
    chapter_name: str
    topics_covered: List[str]
    key_formulas: Optional[str] = ""
    class_examples: Optional[str] = ""
    additional_notes: Optional[str] = ""


class UploadResponse(BaseModel):
    id: int
    subject: str
    chapter_name: str
    topics_covered: str
    upload_date: date
    status: str
    questions_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class UploadResultResponse(BaseModel):
    upload_id: int
    questions_generated_count: int
    status: str
