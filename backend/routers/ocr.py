from io import BytesIO
import base64

from fastapi import APIRouter
from pydantic import BaseModel
from PIL import Image
import pytesseract

from backend.services.llm_client import chat_json

router = APIRouter()


class OCRRequest(BaseModel):
    image: str
    mode: str = "full_page"


def _extract_text_from_b64(image_b64: str) -> str:
    image_bytes = base64.b64decode(image_b64)
    img = Image.open(BytesIO(image_bytes)).convert("L")
    text = pytesseract.image_to_string(img, config="--psm 6")
    return (text or "").strip()


def _split_claims(text: str) -> list[str]:
    prompt = f"""From this extracted text, return up to 5 factual claims as JSON.

Text:
{text[:3000]}

Return ONLY JSON with this shape:
{{"claims": ["claim 1", "claim 2"]}}
"""
    try:
        result = chat_json(prompt, max_tokens=600)
        claims = result.get("claims", [])
        if isinstance(claims, list):
            cleaned = [str(c).strip() for c in claims if str(c).strip()]
            if cleaned:
                return cleaned[:5]
    except Exception:
        pass
    return [text[:400]] if text else []


def _verify_claim_text(claim: str) -> dict:
    prompt = f"""Fact-check this claim and return JSON only.

Claim: {claim}

Return JSON fields:
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: one to three short sentences
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- sources: list of objects with title and url
"""
    try:
        verdict = chat_json(prompt, max_tokens=900)
    except Exception:
        verdict = {}

    if "stance" not in verdict:
        verdict["stance"] = "Uncertain"
    if "confidence" not in verdict:
        verdict["confidence"] = 0.0
    if "summary" not in verdict:
        verdict["summary"] = "Verification unavailable."
    if "manipulation_score" not in verdict:
        verdict["manipulation_score"] = 0.0
    if "manipulation_level" not in verdict:
        verdict["manipulation_level"] = "LOW"
    if "sources" not in verdict or not isinstance(verdict.get("sources"), list):
        verdict["sources"] = []

    verdict["source_type"] = "llm"
    verdict["cached"] = False
    return verdict


@router.post("/ocr")
async def ocr_and_verify(req: OCRRequest):
    try:
        extracted_text = _extract_text_from_b64(req.image)
    except Exception:
        return {
            "extracted_text": "",
            "claims_found": [],
            "verdicts": [],
            "error": "No readable text found in image.",
        }

    if len(extracted_text) < 10:
        return {
            "extracted_text": extracted_text,
            "claims_found": [],
            "verdicts": [],
            "error": "No readable text found in image.",
        }

    claims = _split_claims(extracted_text)
    verdicts = []
    for claim in claims[:5]:
        v = _verify_claim_text(claim)
        v["claim"] = claim
        verdicts.append(v)

    return {
        "extracted_text": extracted_text,
        "claims_found": claims,
        "verdicts": verdicts,
    }
