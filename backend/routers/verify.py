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

    prompt = f"""You are a professional fact-checker. Follow these strict guidelines:
1. Provide a SUPER DETAILED 'summary' (2-4 sentences) that explains the context and specific evidence found.
2. Provide 'sources' that are working, direct URLs to high-quality evidence (official reports, peer-reviewed journals, or reputable news like AP, Reuters, NASA, WHO).
3. If 'Refuted', state the exact counter-evidence. If 'Supported', state the primary source that confirms it.

Claim: {text}

Return ONLY valid JSON with:
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: Detailed explanation with evidence (2-4 sentences).
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- sources: List of 2-3 working URLs. Example: [{{"title": "Space.com - Moon Composition", "url": "https://www.space.com/moon-composition.html"}}]
No text outside JSON."""

    try:
        verdict = chat_json(prompt, max_tokens=1500)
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
