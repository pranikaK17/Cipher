from fastapi import APIRouter
from pydantic import BaseModel

from backend.services.llm_client import chat_json

router = APIRouter()


class ToneRequest(BaseModel):
    text: str


@router.post("/tone")
async def analyze_tone(req: ToneRequest):
    prompt = f"""Analyze emotional manipulation in this text and return JSON only.

Text: {req.text[:2000]}

Return fields:
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- flags: array of short strings
- rewritten: neutral rewrite of the original text
"""

    try:
        result = chat_json(prompt, max_tokens=800)
    except Exception:
        result = {}

    if "manipulation_score" not in result:
        result["manipulation_score"] = 0.0
    if "manipulation_level" not in result:
        result["manipulation_level"] = "LOW"
    if "flags" not in result or not isinstance(result.get("flags"), list):
        result["flags"] = []
    if "rewritten" not in result:
        result["rewritten"] = req.text

    return result
