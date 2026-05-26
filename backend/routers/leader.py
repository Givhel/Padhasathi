from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from utils.deps import get_current_leader
from models.user import User
from models.upload import Upload
from models.question import Question
from models.progress import LeaderStat
from services.question_service import process_upload
from pydantic import BaseModel
from typing import Optional
from datetime import date
import logging

logger = logging.getLogger("padhasathi.leader")

router = APIRouter(prefix="/api/leader", tags=["leader"])


class UploadCreate(BaseModel):
    subject: str
    chapter_name: str
    lecture_number: int
    lecture_title: str
    # Physics / Mathematics
    formulas_equations: Optional[str] = None
    numerical_examples: Optional[str] = None
    key_concepts: Optional[str] = None
    # Biology
    concepts_definitions: Optional[str] = None
    diagrams_structures: Optional[str] = None
    important_points: Optional[str] = None
    # Chemistry
    reactions_equations: Optional[str] = None
    concepts_mechanisms: Optional[str] = None
    numerical_examples_chem: Optional[str] = None


@router.post("/upload")
def create_upload(data: UploadCreate, db: Session = Depends(get_db), leader: User = Depends(get_current_leader)):
    upload = Upload(
        leader_id=leader.id,
        section_id=leader.section_id,
        subject=data.subject,
        chapter_name=data.chapter_name,
        lecture_number=data.lecture_number,
        lecture_title=data.lecture_title,
        formulas_equations=data.formulas_equations,
        numerical_examples=data.numerical_examples,
        key_concepts=data.key_concepts,
        concepts_definitions=data.concepts_definitions,
        diagrams_structures=data.diagrams_structures,
        important_points=data.important_points,
        reactions_equations=data.reactions_equations,
        concepts_mechanisms=data.concepts_mechanisms,
        numerical_examples_chem=data.numerical_examples_chem,
        upload_date=date.today(),
    )
    db.add(upload)
    db.commit()
    db.refresh(upload)

    try:
        result = process_upload(db, upload)
        return result
    except Exception as e:
        # Last-resort safety net — upload is saved, AI processing failed
        logger.error(f"Upload {upload.id} process_upload crashed: {e}", exc_info=True)
        try:
            upload.status = "failed"
            db.commit()
        except Exception:
            pass
        return {
            "upload_id": upload.id,
            "concept_summary": {},
            "questions_generated_count": 0,
            "status": "failed",
            "ai_warning": "AI processing failed. Upload saved — content will be retried.",
        }


@router.get("/uploads")
def get_uploads(db: Session = Depends(get_db), leader: User = Depends(get_current_leader)):
    uploads = db.query(Upload).filter(
        Upload.leader_id == leader.id
    ).order_by(Upload.created_at.desc()).all()
    result = []
    for u in uploads:
        q_count = db.query(Question).filter(Question.upload_id == u.id).count()
        result.append({
            "id": u.id, "subject": u.subject, "chapter_name": u.chapter_name,
            "lecture_number": u.lecture_number, "lecture_title": u.lecture_title,
            "upload_date": str(u.upload_date), "status": u.status,
            "questions_count": q_count,
        })
    return result


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), leader: User = Depends(get_current_leader)):
    stat = db.query(LeaderStat).filter(LeaderStat.leader_id == leader.id).first()
    today = date.today()
    uploaded_today = db.query(Upload).filter(
        Upload.leader_id == leader.id, Upload.upload_date == today
    ).count() > 0
    total_questions = db.query(Question).join(Upload).filter(Upload.leader_id == leader.id).count()
    return {
        "total_uploads": stat.total_uploads if stat else 0,
        "streak_days": stat.streak_days if stat else 0,
        "leader_score": stat.leader_score if stat else 0,
        "warnings": stat.warnings if stat else 0,
        "uploaded_today": uploaded_today,
        "total_questions_generated": total_questions,
    }
