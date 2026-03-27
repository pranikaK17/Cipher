# routers/tone.py
from fastapi import APIRouter
from pydantic import BaseModel
from services.grok_client import chat as grok_chat
import json

router = APIRouter()


class ToneRequest(BaseModel):
    text: str


@router.post("/tone")
async def analyze_tone(req: ToneRequest):
    prompt = f"""Analyze the emotional manipulation in this text.

Text: {req.text[:1500]}

Return ONLY valid JSON:
- manipulation_score: 0.0-1.0 (0 = neutral, 1 = highly manipulative)
- manipulation_level: HIGH | MEDIUM | LOW
- flags: array of strings naming specific techniques used (e.g. "fear appeal", "urgency", "conspiracy framing", "us vs them", "caps abuse", "exclamation abuse", "loaded language")
- rewritten: a neutral, factual rewrite of the same information without manipulation

No text outside the JSON."""

    try:
        result = json.loads(grok_chat(prompt))
        return result
    except Exception:
        return {
            "manipulation_score": 0.0,
            "manipulation_level": "LOW",
            "flags": [],
            "rewritten": req.text
        }
