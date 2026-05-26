from sqlalchemy.orm import Session
from datetime import date, datetime, timedelta
import logging
from models.upload import Upload
from models.question import Question
from models.concept_summary import ConceptSummary
from models.progress import StudentProgress, StudentStreak, LeaderStat
from models.user import User
from services import groq_service

logger = logging.getLogger("padhasathi.question_service")


def _to_str(val) -> str:
    """Convert any AI output to a plain string safe for SQLite."""
    if val is None:
        return ""
    if isinstance(val, list):
        return "\n".join(str(item) for item in val)
    if isinstance(val, dict):
        return str(val)
    return str(val)


def process_upload(db: Session, upload: Upload) -> dict:
    """
    Generate concept summary + questions from an upload and save to DB.
    NEVER crashes — always saves the upload and returns a response.
    """
    upload.status = "processing"
    db.commit()

    upload_data = {
        "chapter_name": upload.chapter_name,
        "lecture_number": upload.lecture_number,
        "lecture_title": upload.lecture_title,
        "formulas_equations": upload.formulas_equations,
        "numerical_examples": upload.numerical_examples,
        "key_concepts": upload.key_concepts,
        "concepts_definitions": upload.concepts_definitions,
        "diagrams_structures": upload.diagrams_structures,
        "important_points": upload.important_points,
        "reactions_equations": upload.reactions_equations,
        "concepts_mechanisms": upload.concepts_mechanisms,
        "numerical_examples_chem": upload.numerical_examples_chem,
    }

    ai_failed = False
    summary_data = {}
    questions_data = []

    # ── Generate Concept Summary (never crashes) ──
    try:
        summary_data = groq_service.generate_concept_summary(upload_data, upload.subject)
        if summary_data.get("_ai_failed"):
            ai_failed = True
            logger.warning(f"Upload {upload.id}: concept summary used fallback")
    except Exception as e:
        ai_failed = True
        summary_data = groq_service.FALLBACK_SUMMARY
        logger.error(f"Upload {upload.id}: concept summary exception: {e}")

    # Save concept summary (even if fallback)
    try:
        concept = ConceptSummary(
            upload_id=upload.id,
            section_id=upload.section_id,
            subject=upload.subject,
            chapter_name=upload.chapter_name,
            lecture_number=upload.lecture_number,
            lecture_title=upload.lecture_title,
            summary_paragraph_1=_to_str(summary_data.get("summary_paragraph_1", "")),
            summary_paragraph_2=_to_str(summary_data.get("summary_paragraph_2", "")),
            key_formulas_display=_to_str(summary_data.get("key_formulas_display", "")),
            real_world_example=_to_str(summary_data.get("real_world_example", "")),
            closing_line=_to_str(summary_data.get("closing_line", "")),
        )
        db.add(concept)
    except Exception as e:
        logger.error(f"Upload {upload.id}: failed to save concept summary: {e}")

    # ── Generate Questions (never crashes) ──
    try:
        questions_data = groq_service.generate_questions(upload_data, upload.subject)
        if not questions_data:
            logger.warning(f"Upload {upload.id}: no questions generated")
    except Exception as e:
        questions_data = []
        logger.error(f"Upload {upload.id}: question generation exception: {e}")

    # Save questions
    for q in questions_data:
        try:
            question = Question(
                upload_id=upload.id,
                section_id=upload.section_id,
                subject=upload.subject,
                chapter_name=upload.chapter_name,
                lecture_number=upload.lecture_number,
                lecture_title=upload.lecture_title,
                question_text=str(q["question_text"]),
                option_a=str(q["option_a"]),
                option_b=str(q["option_b"]),
                option_c=str(q["option_c"]),
                option_d=str(q["option_d"]),
                correct_answer=str(q["correct_answer"]),
                explanation=str(q["explanation"]),
                difficulty=str(q["difficulty"]),
                exam_type=str(q.get("exam_type", "Board")),
                topic=str(q.get("topic", "")),
            )
            db.add(question)
        except Exception as e:
            logger.error(f"Upload {upload.id}: failed to save question: {e}")

    # ── Always mark as completed (even with partial data) ──
    upload.status = "completed" if not ai_failed else "completed_partial"
    
    try:
        # Update leader stats
        leader_stat = db.query(LeaderStat).filter(
            LeaderStat.leader_id == upload.leader_id
        ).first()

        if not leader_stat:
            leader_stat = LeaderStat(
                leader_id=upload.leader_id,
                total_uploads=0,
                streak_days=0,
                leader_score=0,
                warnings=0
            )
            db.add(leader_stat)
            db.flush()

        leader_stat.total_uploads = (leader_stat.total_uploads or 0) + 1
        leader_stat.leader_score = (leader_stat.leader_score or 0) + 10

        today = date.today()
        if leader_stat.last_upload_date:
            if leader_stat.last_upload_date == today - timedelta(days=1):
                leader_stat.streak_days = (leader_stat.streak_days or 0) + 1
            elif leader_stat.last_upload_date != today:
                leader_stat.streak_days = 1
        else:
            leader_stat.streak_days = 1
        leader_stat.last_upload_date = today
    except Exception as e:
        logger.error(f"Upload {upload.id}: failed to update leader stats: {e}")

    db.commit()
    db.refresh(upload)

    logger.info(
        f"Upload {upload.id} completed: "
        f"summary={'fallback' if ai_failed else 'ok'}, "
        f"questions={len(questions_data)}"
    )

    return {
        "upload_id": upload.id,
        "concept_summary": {k: _to_str(v) for k, v in summary_data.items() if not k.startswith("_")},
        "questions_generated_count": len(questions_data),
        "status": upload.status,
        "ai_warning": "AI summary used fallback due to generation issues" if ai_failed else None,
    }


def submit_answer(db: Session, student_id: int, question_id: int, selected_answer: str) -> dict:
    """Process a student's answer submission."""
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise ValueError("Question not found")

    # Check existing progress
    progress = db.query(StudentProgress).filter(
        StudentProgress.student_id == student_id,
        StudentProgress.question_id == question_id,
    ).first()

    is_correct = selected_answer.upper() == question.correct_answer.upper()
    points = 0

    if not progress:
        progress = StudentProgress(
            student_id=student_id,
            question_id=question_id,
            upload_id=question.upload_id,
            is_completed=True,
            is_correct=is_correct,
            selected_answer=selected_answer,
            completed_at=datetime.utcnow(),
            attempts=1,
        )
        db.add(progress)
        points = 10 if is_correct else 0
    else:
        progress.attempts += 1
        progress.selected_answer = selected_answer
        progress.is_correct = is_correct
        progress.is_completed = True
        progress.completed_at = datetime.utcnow()
        if is_correct and progress.attempts == 2:
            points = 5

    

    # Update streak

    
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student_id).first()
    if not streak:
        streak = StudentStreak(
            student_id=student_id,
            current_streak=0,
            longest_streak=0,
            total_questions_solved=0,
            total_correct=0,
            weekly_score=0,
            monthly_score=0,
            doubt_points_total=0,
            doubt_points_weekly=0,
            doubt_points_monthly=0,
            doubts_asked=0,
            doubts_answered=0,
            doubts_verified=0,
        )
        db.add(streak)
        db.flush()
    streak.total_questions_solved = (
        streak.total_questions_solved or 0
    ) + 1

    if is_correct:
        streak.total_correct = (
            streak.total_correct or 0
        ) + 1
    streak.weekly_score = (
        streak.weekly_score or 0
    ) + points

    streak.monthly_score = (
        streak.monthly_score or 0
    ) + points

    today = date.today()
    if streak.last_active_date != today:
        if streak.last_active_date and streak.last_active_date == today - timedelta(days=1):
            streak.current_streak += 1
        elif streak.last_active_date != today:
            streak.current_streak = 1
        streak.last_active_date = today
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak

    db.commit()

    return {
        "is_correct": is_correct,
        "correct_answer": question.correct_answer,
        "explanation": question.explanation,
        "points_earned": points,
        "streak_updated": True,
        "current_streak": streak.current_streak,
    }


def get_student_feed(db: Session, student_id: int, section_id: int) -> list:
    """Get the student feed: uploads grouped with concept summaries and questions."""
    uploads = (
        db.query(Upload)
        .filter(Upload.section_id == section_id, Upload.status == "completed")
        .order_by(Upload.upload_date.desc(), Upload.created_at.desc())
        .limit(20)
        .all()
    )

    feed = []
    for upload in uploads:
        questions = db.query(Question).filter(Question.upload_id == upload.id, Question.is_active == True).all()
        concept = db.query(ConceptSummary).filter(ConceptSummary.upload_id == upload.id).first()

        # Get progress for each question
        q_list = []
        student_progress = []
        all_completed = True
        for q in questions:
            prog = db.query(StudentProgress).filter(
                StudentProgress.student_id == student_id,
                StudentProgress.question_id == q.id,
            ).first()
            q_list.append({
                "id": q.id,
                "question_text": q.question_text,
                "option_a": q.option_a,
                "option_b": q.option_b,
                "option_c": q.option_c,
                "option_d": q.option_d,
                "correct_answer": q.correct_answer,
                "explanation": q.explanation,
                "difficulty": q.difficulty,
                "exam_type": q.exam_type,
                "topic": q.topic,
                "is_completed": prog.is_completed if prog else False,
                "is_correct": prog.is_correct if prog else None,
            })
            if prog and prog.is_completed:
                student_progress.append({
                    "question_id": q.id,
                    "is_correct": prog.is_correct,
                    "selected_answer": prog.selected_answer,
                })
            if not prog or not prog.is_completed:
                all_completed = False

        # Check if concept was viewed
        concept_viewed = False
        if questions:
            first_prog = db.query(StudentProgress).filter(
                StudentProgress.student_id == student_id,
                StudentProgress.upload_id == upload.id,
            ).first()
            if first_prog:
                concept_viewed = first_prog.concept_viewed

        concept_data = None
        if concept:
            concept_data = {
                "summary_paragraph_1": concept.summary_paragraph_1,
                "summary_paragraph_2": concept.summary_paragraph_2,
                "key_formulas_display": concept.key_formulas_display,
                "real_world_example": concept.real_world_example,
                "closing_line": concept.closing_line,
            }

        feed.append({
            "upload_id": upload.id,
            "subject": upload.subject,
            "chapter_name": upload.chapter_name,
            "lecture_number": upload.lecture_number,
            "lecture_title": upload.lecture_title,
            "upload_date": str(upload.upload_date),
            "concept_summary": concept_data,
            "questions": q_list,
            "student_progress": student_progress,
            "all_completed": all_completed,
            "concept_viewed": concept_viewed,
            "questions_count": len(q_list),
        })

    return feed


def get_dashboard_data(db: Session, student_id: int, section_id: int) -> dict:
    """Get student dashboard summary data."""
    streak = db.query(StudentStreak).filter(StudentStreak.student_id == student_id).first()
    today = date.today()

    # Today's uploads
    today_uploads = db.query(Upload).filter(
        Upload.section_id == section_id,
        Upload.upload_date == today,
        Upload.status == "completed",
    ).all()

    today_q_ids = []
    for u in today_uploads:
        qs = db.query(Question).filter(Question.upload_id == u.id).all()
        today_q_ids.extend([q.id for q in qs])

    completed_today = db.query(StudentProgress).filter(
        StudentProgress.student_id == student_id,
        StudentProgress.question_id.in_(today_q_ids) if today_q_ids else False,
        StudentProgress.is_completed == True,
    ).count() if today_q_ids else 0

    # Rank in section
    all_streaks = db.query(StudentStreak).join(User).filter(
        User.section_id == section_id
    ).order_by(StudentStreak.weekly_score.desc()).all()
    rank = next((i + 1 for i, s in enumerate(all_streaks) if s.student_id == student_id), 0)

    accuracy = 0
    if streak and streak.total_questions_solved > 0:
        accuracy = round((streak.total_correct / streak.total_questions_solved) * 100)

    return {
        "streak": streak.current_streak if streak else 0,
        "longest_streak": streak.longest_streak if streak else 0,
        "accuracy": accuracy,
        "rank": rank,
        "weekly_score": streak.weekly_score if streak else 0,
        "today_questions_count": len(today_q_ids),
        "completed_today": completed_today,
        "today_uploads": len(today_uploads),
    }
