"""
Migration script to add doubt community columns to student_streaks table.
Run this once after updating the codebase.
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "padhasathi.db")


def migrate():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Get existing columns
    cursor.execute("PRAGMA table_info(student_streaks)")
    existing_cols = {row[1] for row in cursor.fetchall()}

    new_columns = [
        ("doubt_points_total", "INTEGER DEFAULT 0"),
        ("doubt_points_weekly", "INTEGER DEFAULT 0"),
        ("doubt_points_monthly", "INTEGER DEFAULT 0"),
        ("doubts_asked", "INTEGER DEFAULT 0"),
        ("doubts_answered", "INTEGER DEFAULT 0"),
        ("doubts_verified", "INTEGER DEFAULT 0"),
    ]

    for col_name, col_type in new_columns:
        if col_name not in existing_cols:
            print(f"Adding column: {col_name}")
            cursor.execute(f"ALTER TABLE student_streaks ADD COLUMN {col_name} {col_type}")
        else:
            print(f"Column already exists: {col_name}")

    conn.commit()
    conn.close()
    print("\n✅ Migration complete!")


if __name__ == "__main__":
    migrate()
