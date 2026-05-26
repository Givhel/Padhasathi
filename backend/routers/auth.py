from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.section import Section
from models.school import School
from services.auth_service import verify_password
from utils.jwt_handler import create_token
from utils.deps import get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: str
    password: str
    role: str


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="No account found with this email")
    if not user.is_active:
        raise HTTPException(status_code=401, detail="Account is deactivated. Contact your admin.")
    if not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid password. Please try again.")
    if user.role != data.role:
        raise HTTPException(status_code=401, detail=f"This account is registered as {user.role}, not {data.role}. Please select the correct role.")

    section_name = ""
    school_name = ""
    if user.section_id:
        section = db.query(Section).filter(Section.id == user.section_id).first()
        if section:
            section_name = f"Grade {section.grade} — {section.name}"
            school = db.query(School).filter(School.id == section.school_id).first()
            school_name = school.name if school else ""
    elif user.school_id:
        school = db.query(School).filter(School.id == user.school_id).first()
        school_name = school.name if school else ""

    token = create_token({"user_id": user.id, "role": user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "section_id": user.section_id,
            "school_id": user.school_id,
            "section_name": section_name,
            "school_name": school_name,
            "stream": user.stream,
            "grade": user.grade,
            "subject": user.subject,
        },
    }


@router.get("/me")
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    section_name = ""
    school_name = ""
    if user.section_id:
        section = db.query(Section).filter(Section.id == user.section_id).first()
        if section:
            section_name = f"Grade {section.grade} — {section.name}"
            school = db.query(School).filter(School.id == section.school_id).first()
            school_name = school.name if school else ""
    return {
        "id": user.id, "full_name": user.full_name, "email": user.email,
        "role": user.role, "section_id": user.section_id, "school_id": user.school_id,
        "section_name": section_name, "school_name": school_name,
        "stream": user.stream, "grade": user.grade, "subject": user.subject,
    }
