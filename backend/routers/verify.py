# routers/verify.py
from fastapi import APIRouter
from pydantic import BaseModel
from backend.services.llm_client import chat_json

router = APIRouter()


class ClaimRequest(BaseModel):
    text: str


@router.post("/verify")
async def verify_claim(req: ClaimRequest):
    text = req.text.strip()

    if len(text) < 5:
        return {
            "stance": "Uncertain",
            "confidence": 0,
            "summary": "Text too short to analyze.",
            "sources": [],
            "source_type": "none",
            "manipulation_score": 0,
            "manipulation_level": "LOW",
            "cached": False
        }

    prompt = f"""You are a professional fact-checker. Provide a detailed summary (2-4 sentences) and credible sources.
Return ONLY valid JSON.

Claim: {text}

JSON Format:
{{
  "stance": "Supported" | "Refuted" | "Uncertain",
  "confidence": 0.0-1.0,
  "summary": "Detailed explanation with evidence (2-4 sentences).",
  "manipulation_score": 0.0-1.0,
  "manipulation_level": "HIGH" | "MEDIUM" | "LOW",
  "sources": [{{"title": "Source Title", "url": "https://example.com"}}]
}}"""

    try:
        verdict = chat_json(prompt, max_tokens=1024)
    except Exception as e:
        print(f"[Verify] LLM Error: {e}")
        verdict = {
            "stance": "Uncertain",
            "confidence": 0.0,
            "summary": "Verification unavailable.",
            "manipulation_score": 0,
            "manipulation_level": "LOW",
            "sources": []
        }

    # Ensure required fields exist in verdict from LLM
    if "sources" not in verdict:
        verdict["sources"] = []
    
    verdict["source_type"] = "llm"
    verdict["cached"] = False

    return verdict
