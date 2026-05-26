"""
Groq LLM service for Padhasathi.
Production-grade: retry logic, structured output, fault-tolerant parsing.
"""
import os
import logging
from typing import Optional
from groq import Groq
from dotenv import load_dotenv
from services.llm_parser import parse_llm_json

load_dotenv()

logger = logging.getLogger("padhasathi.groq")

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "llama-3.3-70b-versatile"

# Maximum retries for LLM generation
MAX_RETRIES = 3

# Temperature schedule: lower on retries for more deterministic output
TEMPERATURE_SCHEDULE = [0.5, 0.3, 0.1]


# ══════════════════════════════════════════════
# SYSTEM PROMPTS
# ══════════════════════════════════════════════

JSON_RULES = """

CRITICAL OUTPUT RULES:
- Respond with ONLY a valid JSON object. Nothing else.
- No markdown, no backticks, no explanations before or after.
- All string values must use proper JSON escaping.
- Use \\n for newlines inside strings, never raw newlines.
- Escape all special characters: quotes (\"), backslashes (\\\\).
- Do NOT include trailing commas.
- Do NOT wrap response in ```json``` blocks."""

CONCEPT_SUMMARY_SYSTEM = (
    "You are an exceptional educator who specializes in explaining Grade XI and XII "
    "concepts to Nepali students preparing for CEE, IOE, and Board exams. Take raw "
    "classroom notes from a class leader and transform them into a beautifully written, "
    "student-friendly concept summary. Your writing style: Clear, conversational, "
    "engaging — like a brilliant friend explaining concepts. Use real world examples "
    "Nepali students can relate to. Simplify without losing accuracy. Make students "
    "feel confident and excited to practice." + JSON_RULES
)

PHYSICS_SYSTEM = (
    "You are an expert Physics question creator for Nepal's Grade XI and XII examinations. "
    "You create questions for CEE, IOE, and NEB Board exams. NEB Physics syllabus: "
    "Mechanics, Thermodynamics, Waves, Optics, Electricity, Modern Physics, Semiconductors. "
    "CEE questions: Numerical and conceptual, moderate difficulty. IOE questions: More "
    "numerical, higher difficulty, formula application required. Board questions: Mix of "
    "conceptual and numerical. Always verify all numerical answers. Wrong options must "
    "represent common student mistakes." + JSON_RULES
)

CHEMISTRY_SYSTEM = (
    "You are an expert Chemistry question creator for Nepal's Grade XI and XII examinations. "
    "You create questions for CEE and NEB Board exams. NEB Chemistry syllabus: Physical, "
    "Inorganic, and Organic Chemistry. CEE Chemistry: Heavy on organic reactions, mechanism "
    "based. Board Chemistry: Balance of all three branches. Use correct IUPAC nomenclature. "
    "Include reaction equations where relevant. Wrong options should be common "
    "misconceptions students make." + JSON_RULES
)

BIOLOGY_SYSTEM = (
    "You are an expert Biology question creator for Nepal's Grade XI and XII examinations. "
    "You create questions for CEE (Biology is highest weightage) and NEB Board exams. "
    "NEB Biology syllabus: Cell biology, Plant anatomy, Plant physiology, Animal diversity, "
    "Human anatomy, Genetics, Evolution, Ecology, Biotechnology. CEE Biology: Highly "
    "specific, tests precise knowledge, diagram-based concepts. No numerical questions — "
    "Biology is concept and fact based. Use correct scientific and Latin terminology. "
    "Wrong options should be biologically plausible misconceptions." + JSON_RULES
)

MATHEMATICS_SYSTEM = (
    "You are an expert Mathematics question creator for Nepal's Grade XI and XII examinations. "
    "You create questions for IOE (Mathematics is most critical subject) and NEB Board exams. "
    "NEB Mathematics syllabus: Algebra, Trigonometry, Coordinate Geometry, Calculus, Vectors, "
    "Probability. IOE Mathematics: Calculation-heavy, multi-step, requires strong formula "
    "knowledge. ALWAYS verify every numerical answer yourself before writing options. "
    "Wrong options must represent realistic calculation errors. Show key formula used "
    "and step by step solution in explanation." + JSON_RULES
)

SUBJECT_SYSTEMS = {
    "physics": PHYSICS_SYSTEM,
    "chemistry": CHEMISTRY_SYSTEM,
    "biology": BIOLOGY_SYSTEM,
    "mathematics": MATHEMATICS_SYSTEM,
}


# ══════════════════════════════════════════════
# CONTENT HELPERS
# ══════════════════════════════════════════════

def get_subject_content(data: dict, subject: str) -> str:
    if subject in ["physics", "mathematics"]:
        return f"""Formulas and Equations: {data.get('formulas_equations', '') or ''}
Numerical Examples: {data.get('numerical_examples', '') or ''}
Key Concepts: {data.get('key_concepts', '') or ''}"""
    elif subject == "biology":
        return f"""Key Concepts and Definitions: {data.get('concepts_definitions', '') or ''}
Diagrams and Structures: {data.get('diagrams_structures', '') or ''}
Important Points: {data.get('important_points', '') or ''}"""
    elif subject == "chemistry":
        return f"""Reactions and Equations: {data.get('reactions_equations', '') or ''}
Concepts and Mechanisms: {data.get('concepts_mechanisms', '') or ''}
Numerical Examples: {data.get('numerical_examples_chem', '') or ''}"""
    return ""


def build_concept_prompt(data: dict, subject: str) -> str:
    content = get_subject_content(data, subject)
    return f"""Transform these classroom notes into a student-friendly concept summary.

CLASSROOM NOTES:
Subject: {subject.upper()}
Chapter: {data['chapter_name']}
Lecture: {data['lecture_number']} — {data['lecture_title']}
Content: {content}

Respond ONLY with this exact JSON structure (no other text):
{{
  "summary_paragraph_1": "First paragraph — explain the core concept in 4-5 sentences.",
  "summary_paragraph_2": "Second paragraph — go deeper with mechanism, formula, or process.",
  "key_formulas_display": "Clean list of formulas or key points from today's lecture.",
  "real_world_example": "One specific vivid real world example.",
  "closing_line": "A short punchy motivating line."
}}"""


def build_question_prompt(data: dict, subject: str) -> str:
    content = get_subject_content(data, subject)
    return f"""Generate exactly 8 high quality MCQ questions based on today's classroom notes.

TODAY'S CLASS:
Subject: {subject.upper()}
Chapter: {data['chapter_name']}
Lecture: {data['lecture_number']} — {data['lecture_title']}
Content: {content}

Distribution:
- 2 Easy questions (Board level)
- 4 Medium questions (CEE/IOE level)
- 2 Hard questions (Advanced CEE/IOE)

Respond ONLY with this exact JSON structure (no other text):
{{
  "questions": [
    {{
      "question_text": "Complete question text?",
      "option_a": "First option",
      "option_b": "Second option",
      "option_c": "Third option",
      "option_d": "Fourth option",
      "correct_answer": "A",
      "explanation": "Detailed explanation with formula or reasoning.",
      "difficulty": "easy",
      "exam_type": "Board",
      "topic": "specific topic from today's lecture"
    }}
  ]
}}"""


# ══════════════════════════════════════════════
# CORE GENERATION WITH RETRY
# ══════════════════════════════════════════════

def _call_groq(system: str, user_prompt: str, temperature: float, max_tokens: int) -> str:
    """Make a single Groq API call and return raw content string."""
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_prompt},
            ],
            temperature=temperature,
            max_tokens=max_tokens,
            response_format={"type": "json_object"},
        )
        return response.choices[0].message.content
    except Exception as e:
        # If response_format not supported, retry without it
        if "response_format" in str(e) or "json_object" in str(e):
            logger.warning("response_format=json_object not supported, falling back")
            response = client.chat.completions.create(
                model=MODEL,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=temperature,
                max_tokens=max_tokens,
            )
            return response.choices[0].message.content
        raise


def _generate_with_retry(
    system: str,
    user_prompt: str,
    max_tokens: int,
    context: str,
) -> dict:
    """
    Generate LLM response with automatic retry on parse failure.
    - Up to MAX_RETRIES attempts
    - Temperature decreases each retry for more deterministic output
    - Logs every attempt and failure
    """
    last_error = None
    raw_response = None

    for attempt in range(MAX_RETRIES):
        temp = TEMPERATURE_SCHEDULE[min(attempt, len(TEMPERATURE_SCHEDULE) - 1)]

        try:
            logger.info(f"[{context}] Attempt {attempt + 1}/{MAX_RETRIES} (temp={temp})")
            raw_response = _call_groq(system, user_prompt, temp, max_tokens)

            if not raw_response:
                logger.warning(f"[{context}] Empty response on attempt {attempt + 1}")
                continue

            result = parse_llm_json(raw_response, context=f"{context}_attempt{attempt+1}")
            logger.info(f"[{context}] Success on attempt {attempt + 1}")
            return result

        except Exception as e:
            last_error = e
            logger.warning(
                f"[{context}] Attempt {attempt + 1} failed: {e}. "
                f"Raw (first 300): {(raw_response or '')[:300]}"
            )

    # All retries exhausted
    logger.error(
        f"[{context}] ALL {MAX_RETRIES} retries failed. Last error: {last_error}"
    )
    raise ValueError(f"LLM generation failed after {MAX_RETRIES} retries [{context}]: {last_error}")


# ══════════════════════════════════════════════
# PUBLIC API
# ══════════════════════════════════════════════

# Fallback data when generation fails completely
FALLBACK_SUMMARY = {
    "summary_paragraph_1": "AI summary generation is temporarily unavailable. Please review the classroom notes directly.",
    "summary_paragraph_2": "The concept summary will be regenerated soon. Focus on the key formulas and concepts from your notes.",
    "key_formulas_display": "Refer to classroom notes for formulas.",
    "real_world_example": "Check with your teacher for real-world applications.",
    "closing_line": "Keep practicing — your dedication is what matters most! 💪",
}

CONCEPT_SUMMARY_FIELDS = [
    "summary_paragraph_1", "summary_paragraph_2",
    "key_formulas_display", "real_world_example", "closing_line",
]

QUESTION_FIELDS = [
    "question_text", "option_a", "option_b", "option_c", "option_d",
    "correct_answer", "explanation", "difficulty",
]


def generate_concept_summary(data: dict, subject: str) -> dict:
    """
    Generate an AI concept summary from classroom notes.
    Returns a dict with guaranteed keys. Never raises — returns fallback on failure.
    """
    try:
        result = _generate_with_retry(
            system=CONCEPT_SUMMARY_SYSTEM,
            user_prompt=build_concept_prompt(data, subject),
            max_tokens=2000,
            context=f"concept_{subject}_{data.get('chapter_name', 'unknown')}",
        )

        # Validate required fields exist
        for field in CONCEPT_SUMMARY_FIELDS:
            if field not in result or not result[field]:
                result[field] = FALLBACK_SUMMARY[field]

        return result

    except Exception as e:
        logger.error(f"Concept summary generation failed completely: {e}")
        return {**FALLBACK_SUMMARY, "_ai_failed": True, "_error": str(e)}


def generate_questions(data: dict, subject: str) -> list:
    """
    Generate 8 MCQ questions from classroom notes.
    Returns a list of question dicts. Never raises — returns empty list on failure.
    """
    try:
        result = _generate_with_retry(
            system=SUBJECT_SYSTEMS.get(subject, PHYSICS_SYSTEM),
            user_prompt=build_question_prompt(data, subject),
            max_tokens=4000,
            context=f"questions_{subject}_{data.get('chapter_name', 'unknown')}",
        )

        questions = result.get("questions", [])

        # Validate each question has required fields
        valid_questions = []
        for i, q in enumerate(questions):
            missing = [f for f in QUESTION_FIELDS if f not in q or not q[f]]
            if missing:
                logger.warning(f"Question {i+1} missing fields: {missing}, skipping")
                continue
            # Normalize correct_answer to uppercase A/B/C/D
            q["correct_answer"] = str(q["correct_answer"]).upper().strip()
            if q["correct_answer"] not in ["A", "B", "C", "D"]:
                logger.warning(f"Question {i+1} invalid correct_answer: {q['correct_answer']}, skipping")
                continue
            valid_questions.append(q)

        if not valid_questions:
            logger.error("No valid questions after validation")

        return valid_questions

    except Exception as e:
        logger.error(f"Question generation failed completely: {e}")
        return []
