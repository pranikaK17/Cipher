# setup_qdrant.py
# Run this ONCE before starting the backend for the first time.
# Creates the Qdrant collection for semantic caching.
#
# Usage: python setup_qdrant.py

from dotenv import load_dotenv
load_dotenv()

import os
from qdrant_client import QdrantClient
from qdrant_client.models import VectorParams, Distance

QDRANT_URL = os.getenv("QDRANT_URL")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
COLLECTION = os.getenv("QDRANT_COLLECTION", "vcr_claims")

if not QDRANT_URL or not QDRANT_API_KEY:
    print("❌ QDRANT_URL or QDRANT_API_KEY missing from .env")
    exit(1)

client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)

existing = [c.name for c in client.get_collections().collections]

if COLLECTION in existing:
    print(f"✅ Collection '{COLLECTION}' already exists — nothing to do.")
else:
    client.create_collection(
        collection_name=COLLECTION,
        vectors_config=VectorParams(size=1536, distance=Distance.COSINE)
    )
    print(f"✅ Collection '{COLLECTION}' created successfully.")

print(f"   Qdrant URL: {QDRANT_URL}")
print(f"   Collection: {COLLECTION}")
print(f"\nYou're ready. Run: uvicorn main:app --reload")
