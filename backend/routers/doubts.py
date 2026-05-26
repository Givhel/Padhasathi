from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from database import get_db
from utils.deps import get_current_user, get_current_teacher, get_current_admin
from models.user import User
from models.upload import Upload
from models.section import Section
from models.school import School
from models.doubt import Doubt, DoubtAnswer, DoubtUpvote, DoubtPoints, DoubtBadge
from models.progress import StudentStreak
from models.teacher_section import TeacherSection
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date, timedelta

router = APIRouter(prefix="/api/doubts", tags=["doubts"])


# ── Points config ──
DOUBT_POINTS = {
    'ask_doubt': 2,
    'answer_doubt': 10,
    'answer_verified': 20,
    'answer_upvoted': 5,
    'doubt_resolved': 5,
}

# ── Badge definitions ──
DOUBT_BADGES = [
    {'id': 'first_doubt', 'name': 'Curious Mind 🤔', 'description': 'Asked your first doubt', 'field': 'doubts_asked', 'threshold': 1},
    {'id': 'first_answer', 'name': 'Helper 🤝', 'description': 'Answered your first doubt', 'field': 'doubts_answered', 'threshold': 1},
    {'id': 'verified_answer', 'name': 'Scholar ✅', 'description': 'Got your first answer verified by a teacher', 'field': 'doubts_verified', 'threshold': 1},
    {'id': 'top_solver_10', 'name': 'Problem Solver 🧠', 'description': 'Answered 10 doubts', 'field': 'doubts_answered', 'threshold': 10},
    {'id': 'top_solver_50', 'name': 'Community Champion 🏆', 'description': 'Answered 50 doubts', 'field': 'doubts_answered', 'threshold': 50},
    {'id': 'top_solver_100', 'name': 'Padhasathi Scholar 👑', 'description': 'Answered 100 doubts — you are a legend', 'field': 'doubts_answered', 'threshold': 100},
]


# ── Schemas ──
class AskDoubt(BaseModel):
    upload_id: int
    doubt_text: str

class AnswerDoubt(BaseModel):
    answer_text: str

class AwardBadge(BaseModel):
    student_id: int
    badge_name: str
    badge_description: str
    month: Optional[str] = None


# ── Helpers ──
def _award_points(db: Session, student_id: int, points: int, action: str, doubt_id: int = None, answer_id: int = None):
    """Award doubt points and update streak totals."""
    record = DoubtPoints(
        student_id=student_id, points=points, action=action,
        doubt_id=doubt_id, answer_id=answer_id,
    )
    db.add(record)

    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student_id).first()
    if not streak:
        streak = StudentStreak(student_id=student_id)
        db.add(streak)
        db.flush()

    streak.doubt_points_total = (streak.doubt_points_total or 0) + points
    streak.doubt_points_weekly = (streak.doubt_points_weekly or 0) + points
    streak.doubt_points_monthly = (streak.doubt_points_monthly or 0) + points


def _check_badges(db: Session, student_id: int):
    """Check and award any newly earned badges."""
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student_id).first()
    if not streak:
        return

    existing = {b.badge_name for b in db.query(DoubtBadge).filter(DoubtBadge.student_id == student_id).all()}

    for badge_def in DOUBT_BADGES:
        if badge_def['name'] in existing:
            continue
        value = getattr(streak, badge_def['field'], 0) or 0
        if value >= badge_def['threshold']:
            db.add(DoubtBadge(
                student_id=student_id,
                badge_name=badge_def['name'],
                badge_description=badge_def['description'],
            ))


def _format_time_ago(dt: datetime) -> str:
    """Simple time-ago formatter."""
    if not dt:
        return ""
    diff = datetime.utcnow() - dt
    seconds = int(diff.total_seconds())
    if seconds < 60:
        return "just now"
    elif seconds < 3600:
        mins = seconds // 60
        return f"{mins}m ago"
    elif seconds < 86400:
        hours = seconds // 3600
        return f"{hours}h ago"
    else:
        days = seconds // 86400
        return f"{days}d ago"


# ═══════════════════════════════════════════
# STUDENT ROUTES
# ═══════════════════════════════════════════

@router.post("/ask")
def ask_doubt(data: AskDoubt, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Post a new doubt. Awards 2 points."""
    if user.role not in ("student", "leader"):
        raise HTTPException(status_code=403, detail="Only students can ask doubts")

    upload = db.query(Upload).filter(Upload.id == data.upload_id).first()
    if not upload:
        raise HTTPException(status_code=404, detail="Lecture not found")
    if upload.section_id != user.section_id:
        raise HTTPException(status_code=403, detail="Not your section")

    doubt = Doubt(
        upload_id=upload.id,
        section_id=upload.section_id,
        student_id=user.id,
        subject=upload.subject,
        chapter_name=upload.chapter_name,
        lecture_number=upload.lecture_number,
        doubt_text=data.doubt_text.strip(),
    )
    db.add(doubt)
    db.flush()

    _award_points(db, user.id, DOUBT_POINTS['ask_doubt'], 'asked', doubt_id=doubt.id)

    streak = db.query(StudentStreak).filter(StudentStreak.student_id == user.id).first()
    if streak:
        streak.doubts_asked = (streak.doubts_asked or 0) + 1

    _check_badges(db, user.id)
    db.commit()

    return {"doubt_id": doubt.id, "points_awarded": DOUBT_POINTS['ask_doubt']}


@router.get("/{upload_id}")
def get_doubts(upload_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Get all doubts for a lecture."""
    doubts = db.query(Doubt).filter(Doubt.upload_id == upload_id).order_by(Doubt.created_at.desc()).all()
    result = []
    for d in doubts:
        student = db.query(User).filter(User.id == d.student_id).first()
        answers_data = []
        for a in d.answers:
            answerer = db.query(User).filter(User.id == a.answered_by).first()
            upvoted = db.query(DoubtUpvote).filter(
                DoubtUpvote.answer_id == a.id, DoubtUpvote.upvoted_by == user.id
            ).first() is not None

            answers_data.append({
                "answer_id": a.id,
                "answer_text": a.answer_text,
                "answered_by_name": answerer.full_name if answerer else "Unknown",
                "answered_by_id": a.answered_by,
                "is_verified": a.is_verified,
                "upvotes": a.upvotes,
                "upvoted_by_me": upvoted,
                "created_at": a.created_at.isoformat() if a.created_at else "",
                "time_ago": _format_time_ago(a.created_at),
            })

        # Sort: verified first, then by upvotes
        answers_data.sort(key=lambda x: (-x["is_verified"], -x["upvotes"]))

        # Increment view count
        d.views = (d.views or 0) + 1

        result.append({
            "doubt_id": d.id,
            "doubt_text": d.doubt_text,
            "student_name": student.full_name if student else "Unknown",
            "student_id": d.student_id,
            "is_mine": d.student_id == user.id,
            "created_at": d.created_at.isoformat() if d.created_at else "",
            "time_ago": _format_time_ago(d.created_at),
            "is_resolved": d.is_resolved,
            "views": d.views or 0,
            "answers": answers_data,
        })

    db.commit()  # save view increments
    return result


@router.post("/{doubt_id}/answer")
def answer_doubt(doubt_id: int, data: AnswerDoubt, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Answer a doubt. Awards 10 points."""
    if user.role not in ("student", "leader"):
        raise HTTPException(status_code=403, detail="Only students can answer doubts")

    doubt = db.query(Doubt).filter(Doubt.id == doubt_id).first()
    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt not found")
    if doubt.section_id != user.section_id:
        raise HTTPException(status_code=403, detail="Not your section")

    answer = DoubtAnswer(
        doubt_id=doubt.id,
        answered_by=user.id,
        answer_text=data.answer_text.strip(),
    )
    db.add(answer)
    db.flush()

    _award_points(db, user.id, DOUBT_POINTS['answer_doubt'], 'answered', doubt_id=doubt.id, answer_id=answer.id)

    streak = db.query(StudentStreak).filter(StudentStreak.student_id == user.id).first()
    if streak:
        streak.doubts_answered = (streak.doubts_answered or 0) + 1

    _check_badges(db, user.id)
    db.commit()

    return {"answer_id": answer.id, "points_awarded": DOUBT_POINTS['answer_doubt']}


@router.post("/answers/{answer_id}/upvote")
def upvote_answer(answer_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Toggle upvote on an answer. Awards 5 points when answer hits 5 upvotes (once)."""
    answer = db.query(DoubtAnswer).filter(DoubtAnswer.id == answer_id).first()
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")

    existing = db.query(DoubtUpvote).filter(
        DoubtUpvote.answer_id == answer_id, DoubtUpvote.upvoted_by == user.id
    ).first()

    if existing:
        # Remove upvote
        db.delete(existing)
        answer.upvotes = max(0, (answer.upvotes or 0) - 1)
        db.commit()
        return {"upvoted": False, "total_upvotes": answer.upvotes}
    else:
        # Add upvote
        upvote = DoubtUpvote(answer_id=answer_id, upvoted_by=user.id)
        db.add(upvote)
        answer.upvotes = (answer.upvotes or 0) + 1
        db.flush()

        # Award bonus at 5 upvotes (check if already awarded)
        if answer.upvotes == 5:
            already_awarded = db.query(DoubtPoints).filter(
                DoubtPoints.answer_id == answer_id, DoubtPoints.action == 'upvoted'
            ).first()
            if not already_awarded:
                _award_points(db, answer.answered_by, DOUBT_POINTS['answer_upvoted'], 'upvoted', answer_id=answer_id)

        db.commit()
        return {"upvoted": True, "total_upvotes": answer.upvotes}


@router.post("/{doubt_id}/resolve")
def resolve_doubt(doubt_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Mark doubt as resolved. Only the asker can resolve. Awards 5 points."""
    doubt = db.query(Doubt).filter(Doubt.id == doubt_id).first()
    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt not found")
    if doubt.student_id != user.id:
        raise HTTPException(status_code=403, detail="Only the person who asked can resolve")
    if doubt.is_resolved:
        return {"resolved": True, "message": "Already resolved"}

    doubt.is_resolved = True
    _award_points(db, user.id, DOUBT_POINTS['doubt_resolved'], 'resolved', doubt_id=doubt.id)
    db.commit()

    return {"resolved": True, "points_awarded": DOUBT_POINTS['doubt_resolved']}


@router.get("/stats/leaderboard")
def doubt_leaderboard(
    period: str = Query("monthly", pattern="^(weekly|monthly|alltime)$"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Doubt community leaderboard for the user's section."""
    if period == "weekly":
        score_col = StudentStreak.doubt_points_weekly
    elif period == "monthly":
        score_col = StudentStreak.doubt_points_monthly
    else:
        score_col = StudentStreak.doubt_points_total

    streaks = (
        db.query(StudentStreak)
        .join(User, User.id == StudentStreak.student_id)
        .filter(User.section_id == user.section_id, User.is_active == True)
        .order_by(score_col.desc())
        .all()
    )

    result = []
    for i, s in enumerate(streaks):
        st = db.query(User).filter(User.id == s.student_id).first()
        sec = db.query(Section).filter(Section.id == st.section_id).first() if st else None

        # Get top badge
        top_badge = db.query(DoubtBadge).filter(
            DoubtBadge.student_id == s.student_id
        ).order_by(DoubtBadge.awarded_at.desc()).first()

        if period == "weekly":
            pts = s.doubt_points_weekly or 0
        elif period == "monthly":
            pts = s.doubt_points_monthly or 0
        else:
            pts = s.doubt_points_total or 0

        if pts == 0 and (s.doubts_answered or 0) == 0:
            continue

        result.append({
            "rank": i + 1,
            "student_name": st.full_name if st else "Unknown",
            "student_id": s.student_id,
            "section": f"Grade {sec.grade}-{sec.name}" if sec else "",
            "doubts_answered": s.doubts_answered or 0,
            "doubts_verified": s.doubts_verified or 0,
            "total_doubt_points": pts,
            "top_badge": top_badge.badge_name if top_badge else None,
            "is_me": s.student_id == user.id,
        })

    # Re-rank after filtering
    for i, item in enumerate(result):
        item["rank"] = i + 1

    return result


@router.get("/stats/my-stats")
def my_doubt_stats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Get current user's doubt community stats and badges."""
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == user.id).first()

    badges = db.query(DoubtBadge).filter(DoubtBadge.student_id == user.id).all()

    if not streak:
        return {
            "total_doubt_points": 0, "weekly_doubt_points": 0, "monthly_doubt_points": 0,
            "doubts_asked": 0, "doubts_answered": 0, "doubts_verified": 0,
            "badges": [],
        }

    return {
        "total_doubt_points": streak.doubt_points_total or 0,
        "weekly_doubt_points": streak.doubt_points_weekly or 0,
        "monthly_doubt_points": streak.doubt_points_monthly or 0,
        "doubts_asked": streak.doubts_asked or 0,
        "doubts_answered": streak.doubts_answered or 0,
        "doubts_verified": streak.doubts_verified or 0,
        "badges": [{"badge_name": b.badge_name, "badge_description": b.badge_description, "awarded_at": b.awarded_at.isoformat() if b.awarded_at else ""} for b in badges],
    }


@router.get("/notifications/count")
def doubt_notification_count(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Count unresolved doubts in the user's section (simple notification)."""
    unresolved = db.query(Doubt).filter(
        Doubt.section_id == user.section_id,
        Doubt.is_resolved == False,
    ).count()

    # Count new answers to my doubts (answers from last 24 hours)
    day_ago = datetime.utcnow() - timedelta(hours=24)
    my_doubt_ids = [d.id for d in db.query(Doubt).filter(Doubt.student_id == user.id).all()]
    new_answers = 0
    if my_doubt_ids:
        new_answers = db.query(DoubtAnswer).filter(
            DoubtAnswer.doubt_id.in_(my_doubt_ids),
            DoubtAnswer.answered_by != user.id,
            DoubtAnswer.created_at >= day_ago,
        ).count()

    return {"unresolved_count": unresolved, "new_answers": new_answers}


# ═══════════════════════════════════════════
# TEACHER ROUTES
# ═══════════════════════════════════════════

teacher_router = APIRouter(prefix="/api/teacher/doubts", tags=["teacher-doubts"])


@teacher_router.get("/{section_id}")
def teacher_section_doubts(
    section_id: int,
    subject: Optional[str] = None,
    resolved: Optional[bool] = None,
    db: Session = Depends(get_db),
    teacher: User = Depends(get_current_teacher),
):
    """Get all doubts in a teacher's section."""
    access = db.query(TeacherSection).filter(
        TeacherSection.teacher_id == teacher.id, TeacherSection.section_id == section_id
    ).first()
    if not access:
        raise HTTPException(status_code=403, detail="Not assigned to this section")

    query = db.query(Doubt).filter(Doubt.section_id == section_id)
    if subject:
        query = query.filter(Doubt.subject == subject)
    if resolved is not None:
        query = query.filter(Doubt.is_resolved == resolved)

    doubts = query.order_by(Doubt.created_at.desc()).all()
    result = []
    for d in doubts:
        student = db.query(User).filter(User.id == d.student_id).first()
        answers_data = []
        for a in d.answers:
            answerer = db.query(User).filter(User.id == a.answered_by).first()
            answers_data.append({
                "answer_id": a.id,
                "answer_text": a.answer_text,
                "answered_by_name": answerer.full_name if answerer else "Unknown",
                "is_verified": a.is_verified,
                "upvotes": a.upvotes or 0,
                "created_at": a.created_at.isoformat() if a.created_at else "",
                "time_ago": _format_time_ago(a.created_at),
            })
        answers_data.sort(key=lambda x: (-x["is_verified"], -x["upvotes"]))

        result.append({
            "doubt_id": d.id,
            "doubt_text": d.doubt_text,
            "student_name": student.full_name if student else "Unknown",
            "subject": d.subject,
            "chapter_name": d.chapter_name,
            "lecture_number": d.lecture_number,
            "created_at": d.created_at.isoformat() if d.created_at else "",
            "time_ago": _format_time_ago(d.created_at),
            "is_resolved": d.is_resolved,
            "views": d.views or 0,
            "answers_count": len(answers_data),
            "answers": answers_data,
        })
    return result


@teacher_router.post("/answers/{answer_id}/verify")
def verify_answer(answer_id: int, db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    """Teacher verifies an answer. Awards 20 bonus points to the answerer."""
    answer = db.query(DoubtAnswer).filter(DoubtAnswer.id == answer_id).first()
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")

    doubt = db.query(Doubt).filter(Doubt.id == answer.doubt_id).first()
    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt not found")

    # Verify teacher has access to this section
    access = db.query(TeacherSection).filter(
        TeacherSection.teacher_id == teacher.id, TeacherSection.section_id == doubt.section_id
    ).first()
    if not access:
        raise HTTPException(status_code=403, detail="Not your section")

    if answer.is_verified:
        return {"verified": True, "message": "Already verified"}

    answer.is_verified = True
    answer.verified_by = teacher.id
    answer.verified_at = datetime.utcnow()

    _award_points(db, answer.answered_by, DOUBT_POINTS['answer_verified'], 'verified', doubt_id=doubt.id, answer_id=answer.id)

    streak = db.query(StudentStreak).filter(StudentStreak.student_id == answer.answered_by).first()
    if streak:
        streak.doubts_verified = (streak.doubts_verified or 0) + 1

    _check_badges(db, answer.answered_by)
    db.commit()

    return {"verified": True, "points_awarded": DOUBT_POINTS['answer_verified']}


@teacher_router.get("/overview/stats")
def teacher_doubt_stats(db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    """Teacher's doubt dashboard stats across all their sections."""
    section_ids = [t.section_id for t in db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id).all()]
    if not section_ids:
        return {"total_doubts": 0, "resolved_doubts": 0, "unresolved_doubts": 0, "most_doubted_topics": [], "top_solvers": []}

    all_doubts = db.query(Doubt).filter(Doubt.section_id.in_(section_ids)).all()
    total = len(all_doubts)
    resolved = sum(1 for d in all_doubts if d.is_resolved)

    # Most doubted topics
    topic_counts = {}
    for d in all_doubts:
        key = f"{d.subject} — {d.chapter_name}"
        topic_counts[key] = topic_counts.get(key, 0) + 1
    most_doubted = sorted(topic_counts.items(), key=lambda x: -x[1])[:5]

    # Top solvers
    student_ids = set()
    for sid in section_ids:
        students = db.query(User).filter(User.section_id == sid, User.role.in_(["student", "leader"]), User.is_active == True).all()
        student_ids.update(s.id for s in students)

    top_solvers = []
    if student_ids:
        streaks = db.query(StudentStreak).filter(
            StudentStreak.student_id.in_(student_ids)
        ).order_by(StudentStreak.doubts_answered.desc()).limit(5).all()

        for s in streaks:
            if (s.doubts_answered or 0) == 0:
                continue
            st = db.query(User).filter(User.id == s.student_id).first()
            sec = db.query(Section).filter(Section.id == st.section_id).first() if st else None
            top_solvers.append({
                "student_name": st.full_name if st else "Unknown",
                "section": f"Grade {sec.grade}-{sec.name}" if sec else "",
                "doubts_answered": s.doubts_answered or 0,
                "doubts_verified": s.doubts_verified or 0,
                "points": s.doubt_points_total or 0,
            })

    return {
        "total_doubts": total,
        "resolved_doubts": resolved,
        "unresolved_doubts": total - resolved,
        "most_doubted_topics": [{"topic": t, "count": c} for t, c in most_doubted],
        "top_solvers": top_solvers,
    }


# ═══════════════════════════════════════════
# ADMIN ROUTES
# ═══════════════════════════════════════════

admin_router = APIRouter(prefix="/api/admin/doubts", tags=["admin-doubts"])


@admin_router.get("/monthly-winner")
def monthly_winner(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    """Get top solver per section for the current month."""
    sections = db.query(Section).all()
    result = []
    for sec in sections:
        students = db.query(User).filter(
            User.section_id == sec.id, User.role.in_(["student", "leader"]), User.is_active == True
        ).all()
        sids = [s.id for s in students]
        if not sids:
            continue

        best = db.query(StudentStreak).filter(
            StudentStreak.student_id.in_(sids)
        ).order_by(StudentStreak.doubt_points_monthly.desc()).first()

        if best and (best.doubt_points_monthly or 0) > 0:
            st = db.query(User).filter(User.id == best.student_id).first()
            school = db.query(School).filter(School.id == sec.school_id).first()
            result.append({
                "section": f"Grade {sec.grade}-{sec.name}",
                "school": school.name if school else "",
                "student_name": st.full_name if st else "Unknown",
                "student_id": best.student_id,
                "monthly_points": best.doubt_points_monthly or 0,
                "doubts_answered": best.doubts_answered or 0,
            })
    return result


@admin_router.post("/award-badge")
def admin_award_badge(data: AwardBadge, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    """Admin manually awards a badge to a student."""
    student = db.query(User).filter(User.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    badge = DoubtBadge(
        student_id=data.student_id,
        badge_name=data.badge_name,
        badge_description=data.badge_description,
        month=data.month,
    )
    db.add(badge)
    db.commit()

    return {"badge_awarded": True, "badge_name": data.badge_name}
