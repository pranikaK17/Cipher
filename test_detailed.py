import os
from dotenv import load_dotenv
from backend.services.llm_client import chat_json

load_dotenv("backend/.env")

prompt = """You are a professional fact-checker. Follow these strict guidelines:
1. Provide a SUPER DETAILED 'summary' (2-4 sentences) that explains the context and specific evidence found.
2. Provide 'sources' that are working, direct URLs to high-quality evidence (official reports, peer-reviewed journals, or reputable news like AP, Reuters, NASA, WHO).
3. If 'Refuted', state the exact counter-evidence. If 'Supported', state the primary source that confirms it.

Claim: The moon is made of cheese.

Return ONLY valid JSON with:
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: Detailed explanation with evidence (2-4 sentences).
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- sources: List of 2-3 working URLs. Example: [{"title": "Space.com - Moon Composition", "url": "https://www.space.com/moon-composition.html"}]
No text outside JSON."""

try:
    print("Testing chat_json...")
    res = chat_json(prompt, max_tokens=1500)
    print("Response:")
    print(res)
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
