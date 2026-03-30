import os
import sys
import json
import uuid
from typing import List, Dict, Any
from dotenv import load_dotenv

# Add parent directory to path to import backend modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load env vars from .env file
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

from services.cache_service import semantic_cache
from services.llm_client import chat_json

# Seed Categories
CATEGORIES = {
    "General Myths": {
        "count": 10,
        "prompt": "diverse and interesting general science/history claims like 'Drinking 8 glasses of water', 'Napoleon was short', 'Great Wall visible from space'."
    },
    "Ridiculous Conspiracies": {
        "count": 10,
        "prompt": "lighthearted, weird, or harmlessly absurd conspiracy claims like 'Birds are government drones', 'Lizards run the world', 'Australia doesn't exist', 'The moon is hollow'. EXCLUDE serious political, hateful, or harmful conspiracies."
    },
    "Indian Context": {
        "count": 10,
        "prompt": "famous Indian urban legends and WhatsApp myths like 'UNESCO declared anthem as best', 'Nano-chip in 2000 rupee notes', 'NASA Diwali photo'."
    }
}

def generate_and_seed(category_name: str, config: Dict[str, Any]):
    print(f"\n🚀 Processing Category: {category_name}...")
    
    prompt = f"""Generate a list of exactly {config['count']} {config['prompt']} 
For each claim, provide a professional fact-check verdict.

Each entry MUST have:
- claim: The text of the claim.
- stance: Supported | Refuted | Uncertain
- confidence: 0.0-1.0
- summary: Detailed explanation with context and evidence (2-4 sentences).
- manipulation_score: 0.0-1.0
- manipulation_level: HIGH | MEDIUM | LOW
- sources: List of 2-3 objects with title and url.

Return ONLY a JSON list of objects."""

    try:
        data = chat_json(prompt, max_tokens=4000)
        
        # Extraction logic
        items = []
        if isinstance(data, list):
            items = data
        elif isinstance(data, dict):
            # Try to find the list inside the dict (sometimes LLMs wrap it)
            for key in data:
                if isinstance(data[key], list):
                    items = data[key]
                    break
        
        if not items:
            print(f"⚠️ No items found for {category_name}")
            return

        success_count = 0
        for entry in items:
            claim_text = entry.pop("claim", None)
            if not claim_text:
                continue
            
            print(f"📝 Seeding: {claim_text[:60]}...")
            semantic_cache.set(claim_text, entry)
            success_count += 1
        
        print(f"✅ Successfully seeded {success_count} claims for {category_name}!")

    except Exception as e:
        print(f"❌ Error processing {category_name}: {e}")

def run_full_seed():
    print("🌟 Starting Universal Cipher Seeding Process...")
    for category, config in CATEGORIES.items():
        generate_and_seed(category, config)
    print("\n✨ All categories seeded successfully to Qdrant!")

if __name__ == "__main__":
    run_full_seed()
