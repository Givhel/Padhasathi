from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import date


class StreakResponse(BaseModel):
    current_streak: int
    longest_streak: int
    total_questions_solved: int
    total_correct: int
    accuracy: float
    weekly_score: int
    monthly_score: int
    streak_milestone: Optional[str] = None


class ProgressResponse(BaseModel):
    streak: StreakResponse
    weekly_rank: int
    total_students: int
    subject_wise_progress: Dict[str, dict]


class DashboardResponse(BaseModel):
    today_questions_count: int
    completed_today: int
    streak: int
    rank: int
    pending_subjects: List[str]
    accuracy: float


class LeaderboardEntry(BaseModel):
    rank: int
    student_name: str
    score: int
    streak: int
    accuracy: float
    questions_solved: int


class LeaderStatsResponse(BaseModel):
    total_uploads: int
    streak_days: int
    leader_score: int
    warnings: int
    last_upload_date: Optional[date] = None
    uploaded_today: bool = False
