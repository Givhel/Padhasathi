from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserLogin(BaseModel):
    email: str
    password: str
    role: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    section_id: Optional[int] = None
    stream: Optional[str] = None
    grade: Optional[str] = None
    section_name: Optional[str] = None
    school_name: Optional[str] = None
    is_active: bool = True

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class UserCreate(BaseModel):
    full_name: str
    email: str
    password: str
    role: str

    school_id: Optional[int] = None
    section_id: Optional[int] = None

    stream: Optional[str] = None
    grade: Optional[str] = None
    subject: Optional[str] = None
