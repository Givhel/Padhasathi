"""
One-time fix: creates missing teacher_sections entries for existing teachers.
Run with server STOPPED:  python fix_teacher_sections.py
"""
import sqlite3, os

DB_PATH = os.path.join(os.path.dirname(__file__), "padhasathi.db")

conn = sqlite3.connect(DB_PATH, timeout=15)
c = conn.cursor()

# Find all active teachers
c.execute('SELECT id, full_name, email, section_id FROM users WHERE role = "teacher" AND is_active = 1')
teachers = c.fetchall()

fixed = 0
for tid, name, email, sec_id in teachers:
    c.execute('SELECT section_id FROM teacher_sections WHERE teacher_id = ?', (tid,))
    assigned = [r[0] for r in c.fetchall()]
    status = "✅ OK" if assigned else "⚠️  NO SECTIONS"
    print(f"  {name} ({email}): section_id={sec_id}, teacher_sections={assigned} {status}")

    if sec_id and sec_id not in assigned:
        c.execute('INSERT INTO teacher_sections (teacher_id, section_id) VALUES (?, ?)', (tid, sec_id))
        print(f"    → FIXED: added teacher_sections({tid}, {sec_id})")
        fixed += 1

conn.commit()
conn.close()
print(f"\n✅ Fixed {fixed} missing teacher_sections entries")
print("Restart the server and the teacher dashboard should now work.")
