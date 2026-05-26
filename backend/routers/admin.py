from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from utils.deps import get_current_admin
from models.user import User
from models.school import School
from models.section import Section
from models.question import Question
from models.upload import Upload
from services.auth_service import hash_password
from models.teacher_section import TeacherSection
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter(prefix="/api/admin", tags=["admin"])


# ── Schemas ──
class SchoolCreate(BaseModel):
    name: str
    address: Optional[str] = None
    contact_email: Optional[str] = None

class SchoolUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    contact_email: Optional[str] = None
    is_active: Optional[bool] = None

class SectionCreate(BaseModel):
    name: str
    stream: str
    grade: str
    school_id: int

class SectionUpdate(BaseModel):
    name: Optional[str] = None
    stream: Optional[str] = None
    grade: Optional[str] = None

class UserCreate(BaseModel):
    full_name: str
    email: str
    password: str
    role: str
    school_id: Optional[int] = None
    section_id: Optional[int] = None
    stream: Optional[str] = None
    grade: Optional[str] = None
    subject: Optional[str] = None          # for teachers
    section_ids: Optional[List[int]] = None # for teachers — multi-section assignment

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None       # Only update if provided
    role: Optional[str] = None
    school_id: Optional[int] = None
    section_id: Optional[int] = None
    stream: Optional[str] = None
    grade: Optional[str] = None
    is_active: Optional[bool] = None

class BulkUserCreate(BaseModel):
    users: List[UserCreate]


# ── Stats ──
@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    return {
        "total_schools": db.query(School).filter(School.is_active == True).count(),
        "total_students": db.query(User).filter(User.role == "student", User.is_active == True).count(),
        "total_leaders": db.query(User).filter(User.role == "leader", User.is_active == True).count(),
        "total_teachers": db.query(User).filter(User.role == "teacher", User.is_active == True).count(),
        "active_sections": db.query(Section).count(),
        "total_questions_generated": db.query(Question).count(),
        "total_uploads": db.query(Upload).filter(Upload.status == "completed").count(),
    }


# ── Schools CRUD ──
@router.post("/schools")
def create_school(data: SchoolCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    school = School(name=data.name, address=data.address, contact_email=data.contact_email)
    db.add(school)
    db.commit()
    db.refresh(school)
    return {"id": school.id, "name": school.name, "address": school.address, "contact_email": school.contact_email, "is_active": school.is_active}

@router.get("/schools")
def list_schools(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    schools = db.query(School).all()
    result = []
    for s in schools:
        students = db.query(User).filter(User.school_id == s.id, User.role == "student", User.is_active == True).count()
        sections = db.query(Section).filter(Section.school_id == s.id).count()
        result.append({
            "id": s.id, "name": s.name, "address": s.address, "contact_email": s.contact_email,
            "is_active": s.is_active, "students_count": students, "sections_count": sections,
        })
    return result

@router.put("/schools/{school_id}")
def update_school(school_id: int, data: SchoolUpdate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    for key, val in data.dict(exclude_unset=True).items():
        setattr(school, key, val)
    db.commit()
    db.refresh(school)
    return {"id": school.id, "name": school.name, "address": school.address, "is_active": school.is_active}

@router.delete("/schools/{school_id}")
def delete_school(school_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    school.is_active = False
    db.commit()
    return {"message": "School deactivated"}


# ── Sections CRUD ──
@router.post("/sections")
def create_section(data: SectionCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    school = db.query(School).filter(School.id == data.school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    section = Section(name=data.name, stream=data.stream, grade=data.grade, school_id=data.school_id)
    db.add(section)
    db.commit()
    db.refresh(section)
    return {"id": section.id, "name": section.name, "stream": section.stream, "grade": section.grade, "school_id": section.school_id, "school_name": school.name}

@router.get("/sections")
def list_sections(school_id: Optional[int] = None, grade: Optional[str] = None, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    q = db.query(Section)
    if school_id:
        q = q.filter(Section.school_id == school_id)
    if grade:
        q = q.filter(Section.grade == grade)
    sections = q.all()
    result = []
    for s in sections:
        school = db.query(School).filter(School.id == s.school_id).first()
        students = db.query(User).filter(User.section_id == s.id, User.is_active == True).count()
        result.append({
            "id": s.id, "name": s.name, "stream": s.stream, "grade": s.grade,
            "school_id": s.school_id, "school_name": school.name if school else "",
            "students_count": students, "display_name": f"Grade {s.grade} — Section {s.name} ({s.stream})",
        })
    return result

@router.put("/sections/{section_id}")
def update_section(section_id: int, data: SectionUpdate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    section = db.query(Section).filter(Section.id == section_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    for key, val in data.dict(exclude_unset=True).items():
        setattr(section, key, val)
    db.commit()
    return {"message": "Updated"}

@router.delete("/sections/{section_id}")
def delete_section(section_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    section = db.query(Section).filter(Section.id == section_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    db.delete(section)
    db.commit()
    return {"message": "Deleted"}


# ── Users CRUD ──
@router.post("/users")
def create_user(data: UserCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    user = User(
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role,
        school_id=data.school_id,
        section_id=data.section_id,
        stream=data.stream,
        grade=data.grade,
        subject=data.subject if data.role == 'teacher' else None,
        created_by=admin.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # For teachers, create teacher_section assignments
    if data.role == 'teacher':
        assigned_section_ids = set()
        # From section_ids list (multi-section assignment)
        if data.section_ids:
            assigned_section_ids.update(data.section_ids)
        # From single section_id (admin form)
        if data.section_id:
            assigned_section_ids.add(data.section_id)
        for sid in assigned_section_ids:
            existing = db.query(TeacherSection).filter(
                TeacherSection.teacher_id == user.id, TeacherSection.section_id == sid
            ).first()
            if not existing:
                db.add(TeacherSection(teacher_id=user.id, section_id=sid))
        if assigned_section_ids:
            db.commit()

    section_name = ""
    if user.section_id:
        sec = db.query(Section).filter(Section.id == user.section_id).first()
        section_name = f"Grade {sec.grade} — {sec.name}" if sec else ""

    return {
        "id": user.id, "full_name": user.full_name, "email": user.email,
        "role": user.role, "school_id": user.school_id, "section_id": user.section_id,
        "stream": user.stream, "grade": user.grade, "subject": user.subject,
        "section_name": section_name, "is_active": user.is_active, "password": data.password,
    }

@router.get("/users")
def list_users(school_id: Optional[int] = None, role: Optional[str] = None, section_id: Optional[int] = None, grade: Optional[str] = None, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    q = db.query(User).filter(User.role != "admin")
    if school_id:
        q = q.filter(User.school_id == school_id)
    if role:
        q = q.filter(User.role == role)
    if section_id:
        q = q.filter(User.section_id == section_id)
    if grade:
        q = q.filter(User.grade == grade)
    users = q.order_by(User.created_at.desc()).all()
    result = []
    for u in users:
        school = db.query(School).filter(School.id == u.school_id).first() if u.school_id else None
        section = db.query(Section).filter(Section.id == u.section_id).first() if u.section_id else None
        result.append({
            "id": u.id, "full_name": u.full_name, "email": u.email, "role": u.role,
            "school_id": u.school_id, "school_name": school.name if school else "",
            "section_id": u.section_id,
            "section_name": f"Grade {section.grade} — {section.name}" if section else "",
            "stream": u.stream, "grade": u.grade, "is_active": u.is_active,
        })
    return result

@router.put("/users/{user_id}")
def update_user(user_id: int, data: UserUpdate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    update_data = data.dict(exclude_unset=True)

    # Handle password separately — must be hashed
    if 'password' in update_data:
        pwd = update_data.pop('password')
        if pwd:  # only update if non-empty string
            user.password_hash = hash_password(pwd)

    # Handle email uniqueness check
    if 'email' in update_data and update_data['email'] != user.email:
        existing = db.query(User).filter(User.email == update_data['email'], User.id != user_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use by another account")

    for key, val in update_data.items():
        setattr(user, key, val)

    # If this is a teacher and section_id changed, sync teacher_sections
    if user.role == 'teacher' and 'section_id' in update_data and update_data['section_id']:
        new_sid = update_data['section_id']
        existing = db.query(TeacherSection).filter(
            TeacherSection.teacher_id == user.id, TeacherSection.section_id == new_sid
        ).first()
        if not existing:
            db.add(TeacherSection(teacher_id=user.id, section_id=new_sid))

    db.commit()
    db.refresh(user)


    section_name = ""
    if user.section_id:
        sec = db.query(Section).filter(Section.id == user.section_id).first()
        section_name = f"Grade {sec.grade} — {sec.name}" if sec else ""

    return {
        "message": "User updated successfully",
        "user": {
            "id": user.id, "full_name": user.full_name, "email": user.email,
            "role": user.role, "section_id": user.section_id, "school_id": user.school_id,
            "section_name": section_name, "is_active": user.is_active,
        }
    }

@router.delete("/users/{user_id}")
def deactivate_user(user_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    db.commit()
    return {"message": "User deactivated"}

@router.post("/users/bulk")
def bulk_create_users(data: BulkUserCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    created = 0
    failed = 0
    errors = []
    for u in data.users:
        try:
            existing = db.query(User).filter(User.email == u.email).first()
            if existing:
                errors.append(f"{u.email}: already exists")
                failed += 1
                continue
            user = User(
                full_name=u.full_name, email=u.email, password_hash=hash_password(u.password),
                role=u.role, school_id=u.school_id, section_id=u.section_id,
                stream=u.stream, grade=u.grade, created_by=admin.id,
            )
            db.add(user)
            created += 1
        except Exception as e:
            errors.append(f"{u.email}: {str(e)}")
            failed += 1
    db.commit()
    return {"created_count": created, "failed_count": failed, "errors": errors}
