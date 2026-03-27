import json
import os
import traceback
from typing import Any


def _extract_json(text: str) -> dict[str, Any]:
    """
    Best-effort JSON extraction for LLM outputs.
    Accepts either pure JSON or JSON wrapped in markdown fences.
    """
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
        try:
            return json.loads(s[start : end + 1])
        except Exception:
            pass
    raise ValueError("Could not parse JSON from model output")


def chat_json(prompt: str, *, provider: str | None = None, max_tokens: int = 800) -> dict[str, Any]:
    """
    Return a JSON object response using OpenAI or Anthropic.
    """
    try:
        provider = (provider or os.getenv("CIPHER_LLM_PROVIDER", "openai")).lower().strip()

        if provider == "anthropic":
            from anthropic import Anthropic

            client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", ""))
            model = os.getenv("ANTHROPIC_MODEL", "claude-3-5-sonnet-latest")
            r = client.messages.create(
                model=model,
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}],
            )
            text = ""
            for block in r.content:
                if getattr(block, "type", None) == "text":
                    text += block.text
            return _extract_json(text)

        # default: OpenAI
        from openai import OpenAI

        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY", ""))
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        r = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            max_tokens=max_tokens,
        )
        return _extract_json(r.choices[0].message.content)
    except Exception:
        traceback.print_exc()
        raise

