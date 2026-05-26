"""
Production-grade LLM JSON parser for Padhasathi.

Handles all categories of malformed LLM output:
- Markdown code blocks
- Invalid control characters
- Unescaped newlines inside strings
- Trailing commas
- Partial corruption
- Mixed text + JSON responses
- Emojis, formulas, Nepali text, special symbols
"""
import json
import re
import logging

logger = logging.getLogger("padhasathi.llm_parser")


def parse_llm_json(raw: str, context: str = "") -> dict:
    """
    Fault-tolerant JSON parser for LLM responses.
    Tries multiple strategies in order of aggressiveness.
    Returns parsed dict or raises ValueError with details.
    """
    if not raw or not raw.strip():
        raise ValueError(f"Empty LLM response [{context}]")

    strategies = [
        ("direct", _try_direct),
        ("strip_markdown", _try_strip_markdown),
        ("extract_braces", _try_extract_braces),
        ("sanitize_control_chars", _try_sanitize),
        ("aggressive_clean", _try_aggressive_clean),
    ]

    last_error = None
    for name, strategy in strategies:
        try:
            result = strategy(raw)
            if result and isinstance(result, dict):
                logger.debug(f"[{context}] Parsed with strategy: {name}")
                return result
        except Exception as e:
            last_error = e
            logger.debug(f"[{context}] Strategy '{name}' failed: {e}")
            continue

    # All strategies failed — log raw response for debugging
    logger.error(
        f"[{context}] ALL parse strategies failed. "
        f"Last error: {last_error}. "
        f"Raw response (first 500 chars): {raw[:500]}"
    )
    raise ValueError(
        f"Failed to parse LLM JSON after 5 strategies [{context}]: {last_error}"
    )


def _try_direct(raw: str) -> dict:
    """Strategy 1: Direct parse — works if LLM returned clean JSON."""
    return json.loads(raw.strip())


def _try_strip_markdown(raw: str) -> dict:
    """Strategy 2: Strip markdown code fences (```json ... ```)."""
    text = raw.strip()
    # Remove ```json or ``` fences
    text = re.sub(r"^```(?:json)?\s*\n?", "", text, flags=re.MULTILINE)
    text = re.sub(r"\n?```\s*$", "", text, flags=re.MULTILINE)
    return json.loads(text.strip())


def _try_extract_braces(raw: str) -> dict:
    """Strategy 3: Find the outermost { ... } and parse that."""
    text = raw.strip()
    start = text.find("{")
    if start < 0:
        raise ValueError("No '{' found")

    # Find matching closing brace using a counter
    depth = 0
    end = -1
    for i in range(start, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                break

    if end <= start:
        # Fallback: use rfind
        end = text.rfind("}") + 1

    if end <= start:
        raise ValueError("No matching '}' found")

    return json.loads(text[start:end])


def _try_sanitize(raw: str) -> dict:
    """Strategy 4: Remove invalid control characters, fix common issues."""
    text = raw.strip()

    # Strip markdown fences
    text = re.sub(r"^```(?:json)?\s*\n?", "", text, flags=re.MULTILINE)
    text = re.sub(r"\n?```\s*$", "", text, flags=re.MULTILINE)

    # Extract { ... }
    start = text.find("{")
    end = text.rfind("}") + 1
    if start >= 0 and end > start:
        text = text[start:end]

    # Remove invalid control characters (keep \n, \r, \t)
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text)

    # Fix unescaped newlines inside JSON string values
    # This is the most common LLM failure mode
    text = _fix_newlines_in_strings(text)

    return json.loads(text)


def _try_aggressive_clean(raw: str) -> dict:
    """Strategy 5: Aggressive cleaning for heavily corrupted output."""
    text = raw.strip()

    # Strip everything before first { and after last }
    start = text.find("{")
    end = text.rfind("}") + 1
    if start < 0 or end <= start:
        raise ValueError("No JSON object boundaries found")
    text = text[start:end]

    # Remove ALL control characters except \n
    text = re.sub(r"[\x00-\x09\x0b-\x1f]", " ", text)

    # Replace literal newlines inside string values with \\n
    text = _fix_newlines_in_strings(text)

    # Fix trailing commas before } or ]
    text = re.sub(r",\s*([}\]])", r"\1", text)

    # Fix single quotes → double quotes (careful with apostrophes)
    # Only do this if there are no double quotes at all
    if '"' not in text and "'" in text:
        text = text.replace("'", '"')

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Last resort: try to fix broken escape sequences
        text = text.replace("\\\\", "\\")
        text = re.sub(r'\\(?!["\\/bfnrtu])', r"\\\\", text)
        return json.loads(text)


def _fix_newlines_in_strings(text: str) -> str:
    """
    Fix unescaped newlines inside JSON string values.
    This is the #1 cause of JSONDecodeError from LLMs.
    
    Walks through the text tracking whether we're inside a string,
    and replaces raw newlines with \\n when inside strings.
    """
    result = []
    in_string = False
    escape_next = False
    i = 0

    while i < len(text):
        char = text[i]

        if escape_next:
            result.append(char)
            escape_next = False
            i += 1
            continue

        if char == "\\":
            escape_next = True
            result.append(char)
            i += 1
            continue

        if char == '"':
            in_string = not in_string
            result.append(char)
            i += 1
            continue

        if in_string and char == "\n":
            result.append("\\n")
            i += 1
            continue

        if in_string and char == "\r":
            i += 1
            continue

        result.append(char)
        i += 1

    return "".join(result)
