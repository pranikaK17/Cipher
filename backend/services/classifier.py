# services/classifier.py
import json
from services.grok_client import chat as grok_chat


def classify_claim(text: str) -> str:
    prompt = f"""Classify this claim as exactly one word: 'scientific'
(health, biology, vaccines, medicine, climate, nutrition) or 'general'
(politics, news, celebrity, sports, business).

Claim: {text}

Return ONLY the JSON: {{"type": "scientific"}} or {{"type": "general"}}"""
    try:
        result = json.loads(grok_chat(prompt))
        return result.get("type", "general")
    except Exception:
        return "general"
