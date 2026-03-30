import os
from typing import Optional, Dict, Any
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, VectorParams, Distance
import uuid
import requests
from dotenv import load_dotenv

# Load env variables relative to this file's location (backend/services/cache_service.py)
# .env is in backend/.env
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "backend", ".env")
# Fallback for if we are already in backend but structure is different
if not os.path.exists(env_path):
    env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")

load_dotenv(env_path)

class SemanticCache:
    def __init__(self):
        self.url = os.getenv("QDRANT_URL", "").strip()
        self.api_key = os.getenv("QDRANT_API_KEY", "").strip()
        self.collection_name = "claim_cache"
        self.client = None
        
        # Initialize client (Cloud or Local-Memory fallback)
        if self.url:
            self.client = QdrantClient(url=self.url, api_key=self.api_key)
        else:
            # Fallback to in-memory locally if no cloud URL provided
            self.client = QdrantClient(":memory:")
            print("[Cache] Initialized local in-memory Qdrant (NO persistence). Provide QDRANT_URL for persistence.")

        self._ensure_collection()

    def _ensure_collection(self):
        try:
            collections = self.client.get_collections().collections
            exists = any(c.name == self.collection_name for c in collections)
            if not exists:
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(size=3072, distance=Distance.COSINE),
                )
        except Exception as e:
            print(f"[Cache] Error initializing collection: {e}")

    def _get_embedding(self, text: str) -> Optional[list[float]]:
        # Using Gemini embeddings (already verified to work at 3072 dims)
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent"
        params = {"key": api_key}
        payload = {"model": "models/gemini-embedding-001", "content": {"parts": [{"text": text}]}}
        
        try:
            resp = requests.post(url, params=params, json=payload, timeout=10)
            resp.raise_for_status()
            return resp.json()["embedding"]["values"]
        except Exception as e:
            print(f"[Cache] Embedding Error: {e}")
            return None

    def get(self, claim: str) -> Optional[Dict[str, Any]]:
        """Search for a semantically similar claim in the cache."""
        if not self.client: return None
        
        vector = self._get_embedding(claim)
        if not vector: return None
        
        try:
            results = self.client.search(
                collection_name=self.collection_name,
                query_vector=vector,
                limit=1
            )
            if results:
                point = results[0]
                score = point.score
                print(f"[Cache] Best match score: {score:.4f} for: {claim[:30]}...")
                if score > 0.82: # Slightly more lenient for semantic matches
                    print(f"[Cache] HIT!")
                    return point.payload
        except Exception as e:
            print(f"[Cache] Search Error: {e}")
        return None

    def set(self, claim: str, verdict: Dict[str, Any]):
        """Save a verdict to semantic cache."""
        if not self.client: return
        
        vector = self._get_embedding(claim)
        if not vector: return
        
        try:
            self.client.upsert(
                collection_name=self.collection_name,
                points=[
                    PointStruct(
                        id=str(uuid.uuid4()),
                        vector=vector,
                        payload=verdict
                    )
                ]
            )
            print(f"[Cache] Saved new entry to cache.")
        except Exception as e:
            print(f"[Cache] Save Error: {e}")

# Singleton instance
semantic_cache = SemanticCache()
