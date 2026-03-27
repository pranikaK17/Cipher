# services/grok_client.py
# Grok-4 via xAI API. Falls back to GPT-4o if rate-limited.

import os
import json
from openai import OpenAI

_grok = OpenAI(
    api_key=os.getenv("GROK_API_KEY", ""),
    base_url="https://api.x.ai/v1"
)

openai_fallback = OpenAI(api_key=os.getenv("OPENAI_API_KEY", ""))


def chat(prompt: str, max_tokens: int = 800) -> str:
    """Send a prompt to Grok-4. Returns the raw text response."""
    try:
        r = _grok.chat.completions.create(
            model="grok-4",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=max_tokens
        )
        return r.choices[0].message.content.strip()
    except Exception as e:
        print(f"[Grok] Primary failed ({e}), falling back to GPT-4o")
        r = openai_fallback.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            max_tokens=max_tokens
        )
        return r.choices[0].message.content.strip()
