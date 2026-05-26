from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from utils.deps import get_current_teacher
from models.user import User
from models.section import Section
from models.school import School
from models.question import Question
from models.upload import Upload
from models.progress import StudentProgress, StudentStreak
from models.teacher_section import TeacherSection
from datetime import date

router = APIRouter(prefix="/api/teacher", tags=["teacher"])


@router.get("/me")
def teacher_me(db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    ts = db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id).all()
    sections = []
    for t in ts:
        sec = db.query(Section).filter(Section.id == t.section_id).first()
        if not sec:
            continue
        school = db.query(School).filter(School.id == sec.school_id).first()
        count = db.query(User).filter(User.section_id == sec.id, User.role == "student", User.is_active == True).count()
        sections.append({
            "section_id": sec.id, "section_name": f"Grade {sec.grade} — {sec.name}",
            "grade": sec.grade, "stream": sec.stream,
            "school_name": school.name if school else "", "student_count": count,
        })
    return {
        "id": teacher.id, "full_name": teacher.full_name, "email": teacher.email,
        "subject": teacher.subject, "assigned_sections": sections,
    }


@router.get("/overview")
def teacher_overview(db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    section_ids = [t.section_id for t in db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id).all()]
    if not section_ids:
        return {"subject": teacher.subject, "total_students": 0, "total_sections": 0,
                "avg_accuracy": 0, "avg_streak": 0, "active_today": 0,
                "top_performer": None, "needs_attention": [], "questions_practiced_week": 0}

    students = db.query(User).filter(User.section_id.in_(section_ids), User.role == "student", User.is_active == True).all()
    student_ids = [s.id for s in students]

    # Accuracy from streaks
    streaks = db.query(StudentStreak).filter(StudentStreak.student_id.in_(student_ids)).all() if student_ids else []
    streak_map = {s.student_id: s for s in streaks}

    total_correct = sum(s.total_correct for s in streaks)
    total_solved = sum(s.total_questions_solved for s in streaks)
    avg_acc = round((total_correct / total_solved * 100)) if total_solved > 0 else 0
    avg_streak_val = round(sum(s.current_streak for s in streaks) / len(streaks)) if streaks else 0

    active_today = sum(1 for s in streaks if s.last_active_date == date.today())
    weekly_total = sum(s.weekly_score for s in streaks)

    # Top performer
    top = None
    if streaks:
        best = max(streaks, key=lambda s: (s.total_correct / s.total_questions_solved * 100) if s.total_questions_solved > 0 else 0)
        best_user = next((u for u in students if u.id == best.student_id), None)
        if best_user and best.total_questions_solved > 0:
            top = {"name": best_user.full_name, "accuracy": round(best.total_correct / best.total_questions_solved * 100), "streak": best.current_streak}

    # Needs attention
    attention = []
    for s in streaks:
        acc = round(s.total_correct / s.total_questions_solved * 100) if s.total_questions_solved > 0 else 0
        if acc < 40 or s.current_streak == 0:
            user = next((u for u in students if u.id == s.student_id), None)
            if user:
                sec = db.query(Section).filter(Section.id == user.section_id).first()
                attention.append({"name": user.full_name, "accuracy": acc, "streak": s.current_streak,
                                  "last_active": str(s.last_active_date) if s.last_active_date else "Never",
                                  "section": f"Grade {sec.grade}-{sec.name}" if sec else ""})

    return {
        "subject": teacher.subject, "total_students": len(students), "total_sections": len(section_ids),
        "avg_accuracy": avg_acc, "avg_streak": avg_streak_val, "active_today": active_today,
        "top_performer": top, "needs_attention": attention[:10], "questions_practiced_week": weekly_total,
    }


@router.get("/sections")
def teacher_sections(db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    ts = db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id).all()
    result = []
    for t in ts:
        sec = db.query(Section).filter(Section.id == t.section_id).first()
        if not sec:
            continue
        school = db.query(School).filter(School.id == sec.school_id).first()
        students = db.query(User).filter(User.section_id == sec.id, User.role == "student", User.is_active == True).all()
        sids = [s.id for s in students]
        streaks = db.query(StudentStreak).filter(StudentStreak.student_id.in_(sids)).all() if sids else []

        total_c = sum(s.total_correct for s in streaks)
        total_s = sum(s.total_questions_solved for s in streaks)
        avg_acc = round(total_c / total_s * 100) if total_s > 0 else 0
        avg_str = round(sum(s.current_streak for s in streaks) / len(streaks)) if streaks else 0
        active = sum(1 for s in streaks if s.last_active_date == date.today())

        # Top student
        top = None
        if streaks:
            best = max(streaks, key=lambda s: (s.total_correct / s.total_questions_solved * 100) if s.total_questions_solved > 0 else 0)
            bu = next((u for u in students if u.id == best.student_id), None)
            if bu and best.total_questions_solved > 0:
                top = {"name": bu.full_name, "accuracy": round(best.total_correct / best.total_questions_solved * 100)}

        result.append({
            "section_id": sec.id, "section_name": f"Grade {sec.grade} — {sec.name}",
            "grade": sec.grade, "stream": sec.stream,
            "school_name": school.name if school else "",
            "student_count": len(students), "avg_accuracy": avg_acc, "avg_streak": avg_str,
            "active_today": active, "top_student": top,
        })
    return result


@router.get("/section/{section_id}/students")
def section_students(section_id: int, db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    # Verify teacher has access
    access = db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id, TeacherSection.section_id == section_id).first()
    if not access:
        raise HTTPException(status_code=403, detail="Not assigned to this section")

    students = db.query(User).filter(User.section_id == section_id, User.role == "student", User.is_active == True).all()
    result = []
    for st in students:
        streak = db.query(StudentStreak).filter(StudentStreak.student_id == st.id).first()
        acc = round(streak.total_correct / streak.total_questions_solved * 100) if streak and streak.total_questions_solved > 0 else 0
        result.append({
            "student_id": st.id, "full_name": st.full_name,
            "total_questions_attempted": streak.total_questions_solved if streak else 0,
            "total_correct": streak.total_correct if streak else 0,
            "accuracy": acc, "current_streak": streak.current_streak if streak else 0,
            "last_active": str(streak.last_active_date) if streak and streak.last_active_date else "Never",
            "weekly_score": streak.weekly_score if streak else 0,
            "performance_trend": "stable",
        })
    result.sort(key=lambda x: x["accuracy"], reverse=True)
    return result


@router.get("/section/{section_id}/lectures")
def section_lectures(section_id: int, db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    access = db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id, TeacherSection.section_id == section_id).first()
    if not access:
        raise HTTPException(status_code=403, detail="Not assigned to this section")

    uploads = db.query(Upload).filter(
        Upload.section_id == section_id, Upload.subject == teacher.subject, Upload.status == "completed"
    ).order_by(Upload.upload_date.desc()).all()

    students = db.query(User).filter(User.section_id == section_id, User.role == "student", User.is_active == True).all()
    total_students = len(students)
    result = []
    for u in uploads:
        questions = db.query(Question).filter(Question.upload_id == u.id, Question.is_active == True).all()
        q_ids = [q.id for q in questions]
        if not q_ids:
            continue
        completed_students = set()
        total_correct = 0
        total_answered = 0
        for st in students:
            progs = db.query(StudentProgress).filter(StudentProgress.student_id == st.id, StudentProgress.question_id.in_(q_ids), StudentProgress.is_completed == True).all()
            if len(progs) == len(q_ids) and len(q_ids) > 0:
                completed_students.add(st.id)
            total_correct += sum(1 for p in progs if p.is_correct)
            total_answered += len(progs)

        avg_acc = round(total_correct / total_answered * 100) if total_answered > 0 else 0
        comp_rate = round(len(completed_students) / total_students * 100) if total_students > 0 else 0

        result.append({
            "upload_id": u.id, "chapter_name": u.chapter_name, "lecture_number": u.lecture_number,
            "lecture_title": u.lecture_title, "upload_date": str(u.upload_date),
            "section_avg_accuracy": avg_acc, "completion_rate": comp_rate,
            "total_students": total_students, "completed_count": len(completed_students),
            "questions_count": len(q_ids),
        })
    return result


@router.get("/student/{student_id}/detail")
def student_detail(student_id: int, db: Session = Depends(get_db), teacher: User = Depends(get_current_teacher)):
    student = db.query(User).filter(User.id == student_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    access = db.query(TeacherSection).filter(TeacherSection.teacher_id == teacher.id, TeacherSection.section_id == student.section_id).first()
    if not access:
        raise HTTPException(status_code=403, detail="Not your student")

    sec = db.query(Section).filter(Section.id == student.section_id).first()
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student.id).first()
    acc = round(streak.total_correct / streak.total_questions_solved * 100) if streak and streak.total_questions_solved > 0 else 0

    # Lecture performance for teacher's subject
    uploads = db.query(Upload).filter(Upload.section_id == student.section_id, Upload.subject == teacher.subject, Upload.status == "completed").all()
    lectures = []
    topic_scores = {}
    for u in uploads:
        qs = db.query(Question).filter(Question.upload_id == u.id, Question.is_active == True).all()
        q_ids = [q.id for q in qs]
        if not q_ids:
            continue
        progs = db.query(StudentProgress).filter(StudentProgress.student_id == student.id, StudentProgress.question_id.in_(q_ids), StudentProgress.is_completed == True).all()
        correct = sum(1 for p in progs if p.is_correct)
        l_acc = round(correct / len(progs) * 100) if progs else 0
        lectures.append({"lecture_title": u.lecture_title, "chapter_name": u.chapter_name, "accuracy": l_acc, "completed": len(progs) == len(q_ids), "date": str(u.upload_date)})
        for q in qs:
            topic = q.topic or q.chapter_name
            if topic not in topic_scores:
                topic_scores[topic] = {"correct": 0, "total": 0}
            p = next((p for p in progs if p.question_id == q.id), None)
            if p:
                topic_scores[topic]["total"] += 1
                if p.is_correct:
                    topic_scores[topic]["correct"] += 1

    weak = [t for t, v in topic_scores.items() if v["total"] > 0 and (v["correct"] / v["total"] * 100) < 50]
    strong = [t for t, v in topic_scores.items() if v["total"] > 0 and (v["correct"] / v["total"] * 100) > 80]

    return {
        "student": {"name": student.full_name, "section": f"Grade {sec.grade}-{sec.name}" if sec else "", "grade": sec.grade if sec else "", "stream": sec.stream if sec else ""},
        "subject_stats": {"total_attempted": streak.total_questions_solved if streak else 0, "total_correct": streak.total_correct if streak else 0, "accuracy": acc, "current_streak": streak.current_streak if streak else 0, "longest_streak": streak.longest_streak if streak else 0, "weekly_score": streak.weekly_score if streak else 0},
        "lecture_performance": lectures, "weak_topics": weak, "strong_topics": strong,
    }
