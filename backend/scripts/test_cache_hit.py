import os
import sys
from dotenv import load_dotenv

# Add parent directory to path to import backend modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load env vars from .env file
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

from services.cache_service import semantic_cache

def test_hit(query: str):
    print(f"🔍 Searching for: '{query}'")
    result = semantic_cache.get(query)
    
    if result:
        print(f"✅ CACHE HIT!")
        print(f"📍 Confidence Stance: {result.get('stance')}")
        print(f"📝 Summary: {result.get('summary')}")
    else:
        print(f"❌ CACHE MISS.")

if __name__ == "__main__":
    test_hit("Did UNESCO declare Indian National Anthem as best?")
