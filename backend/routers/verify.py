from fastapi import APIRouter
from pydantic import BaseModel
from services.llm_client import chat_json
from services.cache_service import semantic_cache
from services.search_service import search_service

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

    # 1. Check Semantic Cache first
    cached_verdict = semantic_cache.get(text)
    if cached_verdict:
        # If cache hit, return it immediately
        cached_verdict["cached"] = True
        cached_verdict["source_type"] = "cache"
        return cached_verdict

    # 2. Cache Miss: Perform Real-time Evidence Search (Tavily)
    print(f"[Verify] Cache Miss for: {text[:30]}... Searching web...")
    search_results = search_service.search_for_evidence(text, limit=4)
    
    context = ""
    if search_results:
        context = "\n\n### Evidence Context:\n" + "\n".join([
            f"- {res['source']}: {res['text']} ({res['url']})" for res in search_results
        ])

    # 3. Augment Prompt with Search Results (RAG)
    prompt = """You are a professional fact-checker. Follow these strict guidelines:
1. Provide a detailed summary (2-4 sentences) with context and specific evidence.
2. Provide sources as working URLs to high-quality evidence (official reports, peer-reviewed journals, or reputable news).
3. If 'Refuted', include specific counter-evidence. If 'Supported', include primary confirming evidence.
<<CONTEXT>>

Claim: <<CLAIM>>

Return ONLY valid JSON with:
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: Detailed explanation with evidence (2-4 sentences).
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- sources: List of 2-3 objects with title and url.
No text outside JSON.""".replace("<<CONTEXT>>", context if context else "").replace("<<CLAIM>>", text)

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
    if "sources" not in verdict or not isinstance(verdict.get("sources"), list):
        verdict["sources"] = []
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

    verdict["source_type"] = "llm_search" if search_results else "llm"
    verdict["cached"] = False

    # 4. Save to Semantic Cache for future hits
    print(f"[Verify] Saving to cache: {text[:30]}...")
    semantic_cache.set(text, verdict)

    return verdict
