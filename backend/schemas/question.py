from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class QuestionResponse(BaseModel):
    id: int
    subject: str
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    difficulty: str
    exam_type: str
    chapter_name: Optional[str] = None
    topic: Optional[str] = None
    is_completed: bool = False
    selected_answer: Optional[str] = None
    is_correct: Optional[bool] = None

    class Config:
        from_attributes = True


class QuestionWithAnswer(QuestionResponse):
    correct_answer: str
    explanation: str


class AnswerSubmit(BaseModel):
    selected_answer: str


class AnswerResult(BaseModel):
    is_correct: bool
    correct_answer: str
    explanation: str
    streak_updated: bool
    current_streak: int
    points_earned: int


class QuizSubmit(BaseModel):
    answers: List[dict]  # [{ question_id: int, selected_answer: str }]


class QuizResult(BaseModel):
    score: int
    total: int
    percentage: float
    correct_answers: List[dict]
    points_earned: int
