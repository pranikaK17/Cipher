# routers/verify.py
from fastapi import APIRouter
from pydantic import BaseModel
from services.classifier import classify_claim
from services.grok_client import chat as grok_chat
from services.consensus_client import search_papers
from services.cache import embed, search_cache, store_result
import json, os

router = APIRouter()


class ClaimRequest(BaseModel):
    text: str


@router.post("/verify")
async def verify_claim(req: ClaimRequest):
    text = req.text.strip()

    if len(text) < 15:
        return {"stance": "Uncertain", "confidence": 0, "summary": "Text too short.", "sources": [], "source_type": "none", "manipulation_score": 0, "manipulation_level": "LOW", "cached": False}

    vector = embed(text)
    cached = search_cache(vector)
    if cached:
        v = cached.payload["verdict"]
        v["cached"] = True
        return v

    claim_type = classify_claim(text)
    sources, source_type, context = [], "web_search", ""

    if claim_type == "scientific":
        papers = search_papers(text, limit=5)
        if papers:
            source_type = "academic_papers"
            sources = [{"title": p.get("title", ""), "doi": p.get("doi", ""), "citations": p.get("citation_count", 0)} for p in papers]
            context = "\n\n".join([f"Title: {p.get('title', '')}\nAbstract: {p.get('abstract', '')}\nCitations: {p.get('citation_count', 0)}" for p in papers])

    if not context:
        try:
            from tavily import TavilyClient
            tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
            sr = tavily.search(query=text, search_depth="advanced", max_results=5)
            web_sources = sr.get("results", [])
            context = "\n\n".join([f"Source: {s.get('url', '')}\nTitle: {s.get('title', '')}\nContent: {s.get('content', '')}" for s in web_sources])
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
No text outside JSON."""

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
