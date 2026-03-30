from io import BytesIO
import base64

from fastapi import APIRouter
from pydantic import BaseModel
from PIL import Image
import pytesseract

from services.llm_client import chat_json, vision_chat_json

router = APIRouter()


class OCRRequest(BaseModel):
    image: str
    mode: str = "full_page"


def _check_authenticity(image_b64: str) -> dict:
    prompt = """Analyze this image for signs of AI generation or deepfake manipulation.
    Check for:
    - AI artifacts (distorted hands, inconsistent lighting, repeating patterns).
    - Metadata artifacts or unnatural textures.
    - Deepfake facial blending errors.

    Return JSON:
    - is_authentic: true | false
    - score: 0.0 to 1.0 (1.0 = definitely authentic)
    - analysis: short explanation of what you found.
    - confidence: 0.0 to 1.0
    """
    try:
        return vision_chat_json(prompt, image_b64, max_tokens=1000)
    except Exception:
        return {"is_authentic": True, "score": 1.0, "analysis": "Authenticity analysis unavailable.", "confidence": 0.0}


def _extract_claims_from_vision(image_b64: str) -> list[str]:
    prompt = """Describe the main factual or viral claims made in this image (e.g. news headlines, social media posts, infographics). 
    Return up to 3 clear, checkable text claims.
    Return JSON: {{"claims": ["claim 1"]}}
    """
    try:
        res = vision_chat_json(prompt, image_b64, max_tokens=1000)
        return res.get("claims", [])
    except Exception:
        return []


def _extract_text_from_b64(image_b64: str) -> str:
    image_bytes = base64.b64decode(image_b64)
    img = Image.open(BytesIO(image_bytes)).convert("L")
    # Using PSM 11 for better sparse text detection
    text = pytesseract.image_to_string(img, config="--psm 11")
    return (text or "").strip()


def _split_claims(text: str) -> list[str]:
    prompt = """From this extracted text, identifying viral/misinformation claims.
    Text: <<TEXT>>
    Return JSON: {"claims": ["claim 1"]}
    """.replace("<<TEXT>>", text[:3000])
    try:
        result = chat_json(prompt, max_tokens=600)
        return result.get("claims", [])[:3]
    except Exception:
        return []


def _verify_claim_text(claim: str) -> dict:
    prompt = """Fact-check this claim and return JSON only.
    Claim: <<CLAIM>>

    Return JSON:
    - stance: Supported | Refuted | Uncertain
    - confidence: float
    - summary: text
    - manipulation_score: float
    - manipulation_level: HIGH | MEDIUM | LOW
    - sources: list of objects (title, url)
    """.replace("<<CLAIM>>", claim)
    try:
        return chat_json(prompt, max_tokens=900)
    except Exception:
        return {"stance": "Uncertain", "confidence": 0.0, "summary": "N/A", "sources": []}


@router.post("/ocr")
async def ocr_and_verify(req: OCRRequest):
    # 1. Check Authenticity & Get Visual Claims simultaneously
    vision_claims = _extract_claims_from_vision(req.image)
    authenticity = _check_authenticity(req.image)

    # 2. OCR Text Extraction (Fallback/Add-on)
    try:
        ocr_text = _extract_text_from_b64(req.image)
        ocr_claims = _split_claims(ocr_text) if len(ocr_text) > 10 else []
    except Exception:
        ocr_claims = []

    # Combine and Deduplicate (roughly)
    all_claims = list(set(vision_claims + ocr_claims))[:4]
    
    verdicts = []
    for claim in all_claims:
        v = _verify_claim_text(claim)
        v["claim"] = claim
        v["source_type"] = "vision_plus_ocr"
        v["cached"] = False
        verdicts.append(v)

    if not verdicts:
        # If no specific claims found, return a general visual verdict
        v = {"claim": "Visual Content Analysis", "stance": "Uncertain", "summary": "No specific factual claims detected in text or visuals.", "sources": [], "source_type": "vision"}
        verdicts.append(v)

    return {
        "authenticity": authenticity,
        "extracted_text": ocr_text if 'ocr_text' in locals() else "",
        "verdicts": verdicts,
        "source_type": "vision_ocr_hybrid"
    }
