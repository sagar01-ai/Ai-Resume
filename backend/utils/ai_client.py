import json
import re
from typing import Any, Optional, Tuple
from openai import AsyncOpenAI
from utils.config import settings

_PLACEHOLDER_KEYS = {
    "",
    "your_groq_api_key_here",
    "your_openai_api_key_here",
    "your-groq-api-key",
    "your-openai-api-key",
}


def get_ai_client() -> Tuple[Optional[AsyncOpenAI], str]:
    """Return (AsyncOpenAI client, model_name), preferring Groq then OpenAI."""
    groq_key = (settings.GROQ_API_KEY or "").strip()
    if groq_key and groq_key not in _PLACEHOLDER_KEYS:
        return (
            AsyncOpenAI(api_key=groq_key, base_url="https://api.groq.com/openai/v1"),
            "llama-3.1-8b-instant",
        )

    openai_key = (settings.OPENAI_API_KEY or "").strip()
    if openai_key and openai_key not in _PLACEHOLDER_KEYS:
        return (
            AsyncOpenAI(api_key=openai_key),
            "gpt-4o-mini",
        )

    return None, ""


def extract_json_payload(raw_text: str) -> Any:
    """Parse JSON cleanly even if wrapped in markdown fences or extra prose."""
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    obj_match = re.search(r"\{[\s\S]*\}", text)
    arr_match = re.search(r"\[[\s\S]*\]", text)
    candidates = [m for m in (obj_match, arr_match) if m]
    candidates.sort(key=lambda m: m.start())
    for match in candidates:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            continue
    raise ValueError(f"Could not parse JSON from AI response: {text[:120]}")
