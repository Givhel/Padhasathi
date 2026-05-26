import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, admin, student, leader, teacher, doubts

# ── Structured Logging ──
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
# Set padhasathi loggers to DEBUG for detailed AI pipeline visibility
logging.getLogger("padhasathi").setLevel(logging.DEBUG)

# Import all models so tables are created
from models.user import User
from models.school import School
from models.section import Section
from models.upload import Upload
from models.question import Question
from models.concept_summary import ConceptSummary
from models.progress import StudentProgress, StudentStreak, LeaderStat
from models.teacher_section import TeacherSection
from models.doubt import Doubt, DoubtAnswer, DoubtUpvote, DoubtPoints, DoubtBadge

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Padhasathi API", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(student.router)
app.include_router(leader.router)
app.include_router(teacher.router)
app.include_router(doubts.router)
app.include_router(doubts.teacher_router)
app.include_router(doubts.admin_router)


@app.get("/")
def root():
    return {"name": "Padhasathi API", "version": "2.0", "status": "running"}
