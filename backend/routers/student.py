from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from utils.deps import get_current_student
from models.user import User
from models.question import Question
from models.progress import StudentProgress, StudentStreak
from services.question_service import submit_answer, get_student_feed, get_dashboard_data
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/api/student", tags=["student"])


class AnswerSubmit(BaseModel):
    selected_answer: str

class QuizAnswer(BaseModel):
    question_id: int
    selected_answer: str

class QuizSubmit(BaseModel):
    answers: list[QuizAnswer]


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    return get_dashboard_data(db, student.id, student.section_id)


@router.get("/feed")
def student_feed(db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    return get_student_feed(db, student.id, student.section_id)


@router.post("/concept/{upload_id}/viewed")
def mark_concept_viewed(upload_id: int, db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    progs = db.query(StudentProgress).filter(
        StudentProgress.student_id == student.id,
        StudentProgress.upload_id == upload_id,
    ).all()
    for p in progs:
        p.concept_viewed = True
    # If no progress records exist yet, create one placeholder
    if not progs:
        questions = db.query(Question).filter(Question.upload_id == upload_id).all()
        for q in questions:
            prog = StudentProgress(
                student_id=student.id,
                question_id=q.id,
                upload_id=upload_id,
                concept_viewed=True,
            )
            db.add(prog)
    db.commit()
    return {"message": "Concept marked as viewed"}


@router.get("/questions/today")
def today_questions(db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    """Legacy endpoint — returns all today's questions flat."""
    from datetime import date
    from models.upload import Upload
    today = date.today()
    uploads = db.query(Upload).filter(
        Upload.section_id == student.section_id,
        Upload.upload_date == today,
        Upload.status == "completed",
    ).all()
    result = []
    for upload in uploads:
        questions = db.query(Question).filter(Question.upload_id == upload.id, Question.is_active == True).all()
        for q in questions:
            prog = db.query(StudentProgress).filter(
                StudentProgress.student_id == student.id,
                StudentProgress.question_id == q.id,
            ).first()
            result.append({
                "id": q.id, "subject": q.subject, "chapter_name": q.chapter_name,
                "question_text": q.question_text, "option_a": q.option_a,
                "option_b": q.option_b, "option_c": q.option_c, "option_d": q.option_d,
                "difficulty": q.difficulty, "exam_type": q.exam_type, "topic": q.topic,
                "lecture_title": q.lecture_title,
                "is_completed": prog.is_completed if prog else False,
                "is_correct": prog.is_correct if prog else None,
            })
    return result


@router.post("/question/{question_id}/complete")
def complete_question(question_id: int, data: AnswerSubmit, db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    return submit_answer(db, student.id, question_id, data.selected_answer)


@router.get("/quiz/{subject}")
def get_quiz(subject: str, db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    from sqlalchemy.sql.expression import func
    questions = (
        db.query(Question)
        .filter(Question.section_id == student.section_id, Question.subject == subject, Question.is_active == True)
        .order_by(func.random())
        .limit(10)
        .all()
    )
    if len(questions) < 3:
        raise HTTPException(status_code=400, detail="Not enough questions for a quiz yet")
    return [
        {"id": q.id, "question_text": q.question_text, "option_a": q.option_a,
         "option_b": q.option_b, "option_c": q.option_c, "option_d": q.option_d,
         "difficulty": q.difficulty, "exam_type": q.exam_type, "topic": q.topic}
        for q in questions
    ]


@router.post("/quiz/submit")
def submit_quiz(data: QuizSubmit, db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    score = 0
    total = len(data.answers)
    results = []
    for ans in data.answers:
        res = submit_answer(db, student.id, ans.question_id, ans.selected_answer)
        if res["is_correct"]:
            score += 1
        results.append({
            "question_id": ans.question_id,
            "selected_answer": ans.selected_answer,
            "is_correct": res["is_correct"],
            "correct_answer": res["correct_answer"],
        })
    percentage = round((score / total) * 100) if total > 0 else 0
    bonus = 30 if score == total and total > 0 else 0
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student.id).first()
    if streak and bonus:
        streak.weekly_score += bonus
        streak.monthly_score += bonus
        db.commit()
    return {
        "score": score, "total": total, "percentage": percentage,
        "points_earned": score * 10 + bonus, "correct_answers": results,
    }


@router.get("/progress")
def get_progress(db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student.id).first()
    if not streak:
        return {"current_streak": 0, "longest_streak": 0, "total_solved": 0, "total_correct": 0, "accuracy": 0, "weekly_score": 0}
    accuracy = round((streak.total_correct / streak.total_questions_solved * 100)) if streak.total_questions_solved > 0 else 0
    return {
        "current_streak": streak.current_streak, "longest_streak": streak.longest_streak,
        "total_solved": streak.total_questions_solved, "total_correct": streak.total_correct,
        "accuracy": accuracy, "weekly_score": streak.weekly_score, "monthly_score": streak.monthly_score,
    }


@router.get("/leaderboard")
def leaderboard(db: Session = Depends(get_db), student: User = Depends(get_current_student)):
    streaks = db.query(StudentStreak).join(User).filter(
        User.section_id == student.section_id, User.is_active == True
    ).order_by(StudentStreak.weekly_score.desc()).all()
    result = []
    for i, s in enumerate(streaks):
        user = db.query(User).filter(User.id == s.student_id).first()
        accuracy = round((s.total_correct / s.total_questions_solved * 100)) if s.total_questions_solved > 0 else 0
        result.append({
            "rank": i + 1, "student_id": s.student_id,
            "student_name": user.full_name if user else "Unknown",
            "score": s.weekly_score, "streak": s.current_streak, "accuracy": accuracy,
        })
    return result
