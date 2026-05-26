"""Seed script for Padhasathi V2 — creates admin, school, sections, leaders, students."""
from database import engine, SessionLocal, Base
from models.user import User
from models.school import School
from models.section import Section
from models.progress import StudentStreak, LeaderStat
from models.upload import Upload
from models.question import Question
from models.concept_summary import ConceptSummary
from models.progress import StudentProgress
from services.auth_service import hash_password

# Create all tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

print("🌱 Seeding Padhasathi V2 database...\n")

# ── Admin ──
admin = db.query(User).filter(User.email == "admin@padhasathi.com").first()
if not admin:
    admin = User(
        full_name="Padhasathi Admin",
        email="admin@padhasathi.com",
        password_hash=hash_password("admin123"),
        role="admin",
    )
    db.add(admin)
    db.flush()
    print("  ✅ Admin: admin@padhasathi.com / admin123")

# ── School ──
school = db.query(School).filter(School.name == "Kathmandu Model College").first()
if not school:
    school = School(name="Kathmandu Model College", address="Bagbazar, Kathmandu", contact_email="info@kmc.edu.np")
    db.add(school)
    db.flush()
    print(f"  ✅ School: {school.name}")

# ── Sections ──
sections_data = [
    {"name": "A", "stream": "bio", "grade": "11"},
    {"name": "B", "stream": "physical", "grade": "11"},
    {"name": "A", "stream": "bio", "grade": "12"},
    {"name": "B", "stream": "physical", "grade": "12"},
]
sections = {}
for sd in sections_data:
    key = f"{sd['grade']}-{sd['name']}"
    sec = db.query(Section).filter(
        Section.name == sd["name"], Section.grade == sd["grade"], Section.school_id == school.id
    ).first()
    if not sec:
        sec = Section(name=sd["name"], stream=sd["stream"], grade=sd["grade"], school_id=school.id)
        db.add(sec)
        db.flush()
        print(f"  ✅ Section: Grade {sd['grade']}-{sd['name']} ({sd['stream']})")
    sections[key] = sec

# ── Leaders ──
leaders_data = [
    {"name": "Aarav Sharma", "email": "leader@padhasathi.com", "password": "leader123", "section": "11-A", "stream": "bio", "grade": "11"},
    {"name": "Priya Thapa", "email": "leader2@padhasathi.com", "password": "leader123", "section": "11-B", "stream": "physical", "grade": "11"},
]
for ld in leaders_data:
    existing = db.query(User).filter(User.email == ld["email"]).first()
    if not existing:
        user = User(
            full_name=ld["name"], email=ld["email"], password_hash=hash_password(ld["password"]),
            role="leader", section_id=sections[ld["section"]].id, school_id=school.id,
            stream=ld["stream"], grade=ld["grade"], created_by=admin.id,
        )
        db.add(user)
        db.flush()
        ls = LeaderStat(leader_id=user.id)
        db.add(ls)
        print(f"  ✅ Leader: {ld['name']} ({ld['email']})")

# ── Students ──
students_data = [
    {"name": "Anisha Gurung", "email": "student@padhasathi.com", "section": "11-A", "stream": "bio", "grade": "11"},
    {"name": "Bikash Tamang", "email": "bikash@padhasathi.com", "section": "11-A", "stream": "bio", "grade": "11"},
    {"name": "Chandani Rai", "email": "chandani@padhasathi.com", "section": "11-A", "stream": "bio", "grade": "11"},
    {"name": "Deepak Karki", "email": "deepak@padhasathi.com", "section": "11-B", "stream": "physical", "grade": "11"},
    {"name": "Elina Shrestha", "email": "elina@padhasathi.com", "section": "11-B", "stream": "physical", "grade": "11"},
    {"name": "Gaurav Adhikari", "email": "gaurav@padhasathi.com", "section": "11-A", "stream": "bio", "grade": "11"},
    {"name": "Hari Bhandari", "email": "hari@padhasathi.com", "section": "11-A", "stream": "bio", "grade": "11"},
]
for sd in students_data:
    existing = db.query(User).filter(User.email == sd["email"]).first()
    if not existing:
        user = User(
            full_name=sd["name"], email=sd["email"], password_hash=hash_password("student123"),
            role="student", section_id=sections[sd["section"]].id, school_id=school.id,
            stream=sd["stream"], grade=sd["grade"], created_by=admin.id,
        )
        db.add(user)
        db.flush()
        streak = StudentStreak(student_id=user.id)
        db.add(streak)
        print(f"  ✅ Student: {sd['name']} ({sd['email']})")

db.commit()
db.close()

print("\n🎉 Seeding complete!")
print("\n📋 Test Credentials:")
print("  Admin:   admin@padhasathi.com / admin123")
print("  Leader:  leader@padhasathi.com / leader123")
print("  Student: student@padhasathi.com / student123")
