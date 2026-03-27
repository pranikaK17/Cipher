"""
OCR Service
-----------
Two-path OCR pipeline:
  1. Tesseract (pytesseract) — fast, free, works well on clean screenshots
  2. GPT-4o Vision — fallback for blurry, styled, or low-contrast images

Also contains split_into_claims() which uses Grok to extract individual
verifiable factual claims from a block of text.
"""

import base64
import os
import json
from io import BytesIO

# ── Tesseract path ─────────────────────────────────────────────────────
def _tesseract_ocr(image_bytes: bytes) -> str:
    """Run Tesseract on raw image bytes. Returns extracted text."""
    try:
        import pytesseract
        from PIL import Image
        img = Image.open(BytesIO(image_bytes))
        # Pre-process: convert to greyscale for better accuracy
        img = img.convert("L")
        text = pytesseract.image_to_string(img, config="--psm 6")
        return text.strip()
    except Exception as e:
        print(f"[OCR] Tesseract failed: {e}")
        return ""


# ── GPT-4o Vision fallback ─────────────────────────────────────────────
def _vision_ocr(image_b64: str) -> str:
    """
    Use GPT-4o Vision to extract text from a base64-encoded image.
    Handles stylised fonts, low contrast, overlaid text, memes, etc.
    """
    try:
        from openai import OpenAI
        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        response = client.chat.completions.create(
            model="gpt-4o",
            max_tokens=1000,
            messages=[{
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/png;base64,{image_b64}",
                            "detail": "high"
                        }
                    },
                    {
                        "type": "text",
                        "text": (
                            "Extract all text visible in this image exactly as it appears. "
                            "Include headlines, body text, captions, labels, and any overlaid text. "
                            "Return only the extracted text, no commentary."
                        )
                    }
                ]
            }]
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"[OCR] Vision fallback failed: {e}")
        return ""


# ── Main entry point ──────────────────────────────────────────────────
def extract_text_from_image(image_b64: str) -> str:
    """
    Given a base64-encoded image string, return the extracted text.
    Tries Tesseract first (fast), falls back to GPT-4o Vision if result
    is too short (< 30 chars), suggesting a styled/blurry image.
    """
    image_bytes = base64.b64decode(image_b64)
    text = _tesseract_ocr(image_bytes)

    if len(text) < 30:
        # Tesseract got nothing useful — try the vision model
        print("[OCR] Tesseract result too short, trying GPT-4o Vision...")
        text = _vision_ocr(image_b64)

    return text


# ── Claim splitter ────────────────────────────────────────────────────
def split_into_claims(text: str) -> list[str]:
    """
    Use Grok to extract individual verifiable factual claims from a block
    of text (e.g. from a screenshot of a news article or social post).

    Returns a list of claim strings, capped at 5.
    """
    from services.grok_client import chat as grok_chat

    prompt = f"""From the following text, extract up to 5 individual factual claims that can be independently verified.
Ignore opinions, questions, and calls to action.

Text:
\"\"\"{text[:3000]}\"\"\"

Return ONLY a JSON array of strings, no other text. Example:
["Claim 1", "Claim 2", "Claim 3"]"""

    try:
        result = json.loads(grok_chat(prompt))
        if isinstance(result, list):
            return [str(c) for c in result[:5]]
    except Exception:
        pass

    # Fallback: treat the whole text as a single claim
    return [text[:400]]
