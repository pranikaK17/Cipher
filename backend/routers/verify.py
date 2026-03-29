from fastapi import APIRouter
from pydantic import BaseModel
from services.llm_client import chat_json
from services.search_service import search_service
from services.cache_service import semantic_cache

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

    # --- RAG CACHE STAGE: Semantic Cache Check ---
    # Check if we've seen this claim (or a similar one) before to save time and API costs
    # This is a 'Semantic Cache' - better than just exact-match hashing
    cached_verdict = semantic_cache.get(text)
    if cached_verdict:
        # Mark as cached so frontend can show 'Instant Cache Hit'
        cached_verdict["cached"] = True
        return cached_verdict

    # --- DYNAMIC SEARCH STAGE: Real-time Web Evidence Gathering ---
    # We use Tavily for high-quality, real-time fact checking
    relevant_context = search_service.search_for_evidence(text, limit=4)
    
    context_str = ""
    sources = []
    
    if relevant_context:
        context_str = "\n\nCRITICAL CONTEXT FROM LIVE WEB SEARCH:\n"
        for doc in relevant_context:
            context_str += f"- {doc['text']} (Source: {doc['source']})\n"
            sources.append({"title": doc["source"], "url": doc["url"]})

    prompt = f"""You are a professional fact-checker. Follow these strict guidelines:
1. Provide a detailed summary (2-4 sentences) with context and specific evidence.
2. Provide sources as working URLs to high-quality evidence (official reports, peer-reviewed journals, or reputable news).
3. If 'Refuted', include specific counter-evidence. If 'Supported', include primary confirming evidence.
4. USE THE PROVIDED CONTEXT if available. If the context doesn't match, use your general knowledge.{context_str}

Claim: {text}

Return ONLY valid JSON with:
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: Detailed explanation with evidence (2-4 sentences).
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- sources: List of 2-3 objects with title and url.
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
    if "sources" not in verdict or not isinstance(verdict.get("sources"), list):
        verdict["sources"] = []
    
    # Merge LLM sources with Search results
    verdict["sources"] = sources + [s for s in verdict.get("sources", []) if s not in sources]
    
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

    # For dynamic search, source type is 'web_live'
    verdict["source_type"] = "web_live" if relevant_context else "llm"
    verdict["cached"] = False # This was a fresh check

    # --- SAVE TO RAG CACHE ---
    # Store the result for future users
    semantic_cache.set(text, verdict)

    return verdict
