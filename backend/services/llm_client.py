import json
import os
from typing import Any

import requests
from openai import OpenAI


def _extract_json(text: str) -> dict[str, Any]:
    s = (text or "").strip()
    if s.startswith("```"):
        s = s.strip("`")
        if "\n" in s:
            s = s.split("\n", 1)[1].strip()
    try:
        parsed = json.loads(s)
        return parsed if isinstance(parsed, dict) else {"value": parsed}
    except Exception:
        pass

    start = s.find("{")
    end = s.rfind("}")
    if start != -1 and end != -1 and end > start:
        return json.loads(s[start : end + 1])

    raise ValueError(f"Could not parse JSON from model output: {text[:120]}...")


def _chat_openai_compatible(*, api_key: str, base_url: str | None, model: str, prompt: str, max_tokens: int) -> str:
    client = OpenAI(api_key=api_key, base_url=base_url) if base_url else OpenAI(api_key=api_key)
    r = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=max_tokens,
    )
    return (r.choices[0].message.content or "").strip()


def _chat_gemini(prompt: str, max_tokens: int) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    model = os.getenv("GEMINI_MODEL", "gemini-1.5-flash").strip() or "gemini-1.5-flash"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    params = {"key": api_key}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": max_tokens,
            "responseMimeType": "application/json",
        },
    }
    resp = requests.post(url, params=params, json=payload, timeout=40)
    resp.raise_for_status()
    data = resp.json()
    parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    if not parts:
        raise RuntimeError("Gemini returned empty content")
    return str(parts[0].get("text", "")).strip()


def _chat_gemini_vision(prompt: str, image_b64: str, max_tokens: int) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    model = "gemini-1.5-flash" # Use flash for speed
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    params = {"key": api_key}
    
    payload = {
        "contents": [{
            "parts": [
                {"text": prompt},
                {"inline_data": {"mime_type": "image/png", "data": image_b64}}
            ]
        }],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": max_tokens,
            "responseMimeType": "application/json",
        },
    }
    resp = requests.post(url, params=params, json=payload, timeout=50)
    resp.raise_for_status()
    data = resp.json()
    parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    if not parts:
        raise RuntimeError("Gemini Vision returned empty content")
    return str(parts[0].get("text", "")).strip()


def vision_chat_json(prompt: str, image_b64: str, max_tokens: int = 1500) -> dict[str, Any]:
    """Analyze image with Gemini Vision and return JSON."""
    try:
        return _extract_json(_chat_gemini_vision(prompt, image_b64, max_tokens))
    except Exception as e:
        print(f"[Vision] Error: {e}")
        return {}


def chat_json(prompt: str, *, provider: str | None = None, max_tokens: int = 800) -> dict[str, Any]:
    """Return a JSON object response using configured provider.

    Supported providers:
    - groq (OpenAI-compatible via api.groq.com)
    - gemini (REST API)
    - openai (default fallback)
    - anthropic is treated as openai fallback in this implementation
    """
    provider_name = (provider or os.getenv("CIPHER_LLM_PROVIDER", "groq")).lower().strip()

    if provider_name == "gemini":
        try:
            return _extract_json(_chat_gemini(prompt, max_tokens))
        except Exception:
            pass

    if provider_name == "groq":
        try:
            return _extract_json(
                _chat_openai_compatible(
                    api_key=os.getenv("GROQ_API_KEY", "").strip(),
                    base_url="https://api.groq.com/openai/v1",
                    model=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
                    prompt=prompt,
                    max_tokens=max_tokens,
                )
            )
        except Exception:
            pass

    return _extract_json(
        _chat_openai_compatible(
            api_key=os.getenv("OPENAI_API_KEY", "").strip(),
            base_url=None,
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            prompt=prompt,
            max_tokens=max_tokens,
        )
    )
