"""
POST /ocr
Accepts a base64-encoded image (screenshot or photo), extracts text via
Tesseract (fast path) or GPT-4o Vision (fallback for styled/blurry text),
then splits the text into individual claims and runs each through the
/verify pipeline.

Request body:
{
  "image": "<base64 PNG or JPEG>",
  "mode": "full_page" | "region" | "image"
}

Response:
{
  "extracted_text": "...",
  "claims_found": ["Claim 1", "Claim 2"],
  "verdicts": [ { ...same as /verify response... }, ... ]
}
"""

from fastapi import APIRouter
from pydantic import BaseModel
from services.ocr_service import extract_text_from_image, split_into_claims
from services.classifier import classify_claim
from services.grok_client import chat as grok_chat
from services.consensus_client import search_papers
from services.cache import search_cache, store_result, embed
import json
import os

router = APIRouter()


class OCRRequest(BaseModel):
    image: str          # base64-encoded PNG or JPEG
    mode: str = "full_page"   # "full_page" | "region" | "image"


@router.post("/ocr")
async def ocr_and_verify(req: OCRRequest):
    # Step 1: Extract text from image
    extracted_text = extract_text_from_image(req.image)

    if not extracted_text or len(extracted_text.strip()) < 10:
        return {
            "extracted_text": "",
            "claims_found": [],
            "verdicts": [],
            "error": "No readable text found in image."
        }

    # Step 2: Split into individual claims using Grok
    claims = split_into_claims(extracted_text)

    # Step 3: Verify each claim (reuse same pipeline as /verify)
    verdicts = []
    for claim in claims[:5]:   # cap at 5 claims per image to manage latency
        verdict = await _verify_single_claim(claim)
        verdict["claim"] = claim
        verdicts.append(verdict)

    return {
        "extracted_text": extracted_text,
        "claims_found": claims,
        "verdicts": verdicts
    }


async def _verify_single_claim(text: str) -> dict:
    """Reuses the same verify logic as the /verify endpoint."""
    # Cache check
    vector = embed(text)
    cached = search_cache(vector)
    if cached:
        v = cached.payload["verdict"]
        v["cached"] = True
        return v

    # Classify and retrieve evidence (same as verify router)
    claim_type = classify_claim(text)
    sources = []
    source_type = "web_search"
    context = ""

    if claim_type == "scientific":
        papers = search_papers(text, limit=5)
        if papers:
            source_type = "academic_papers"
            sources = [
                {"title": p.get("title", ""), "doi": p.get("doi", ""), "citations": p.get("citation_count", 0)}
                for p in papers
            ]
            context = "\n\n".join([
                f"Title: {p.get('title', '')}\nAbstract: {p.get('abstract', '')}\nCitations: {p.get('citation_count', 0)}"
                for p in papers
            ])

    if not context:
        try:
            from tavily import TavilyClient
            tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
            sr = tavily.search(query=text, search_depth="advanced", max_results=5)
            web_sources = sr.get("results", [])
            context = "\n\n".join([
                f"Source: {s.get('url', '')}\nTitle: {s.get('title', '')}\nContent: {s.get('content', '')}"
                for s in web_sources
            ])
            sources = [{"url": s.get("url", "")} for s in web_sources]
        except Exception:
            context = "No live sources available."

    prompt = f"""You are a professional fact-checker.

Claim: {text}

Evidence: {context[:4000]}

Return ONLY valid JSON:
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: one clear sentence
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW

No text outside the JSON."""

    try:
        verdict = json.loads(grok_chat(prompt))
    except Exception:
        verdict = {"stance": "Uncertain", "confidence": 0.0, "summary": "Verification unavailable.", "manipulation_score": 0, "manipulation_level": "LOW"}

    verdict["sources"] = sources
    verdict["source_type"] = source_type
    verdict["cached"] = False

    try:
        store_result(vector, text, verdict)
    except Exception:
        pass

    return verdict
