# services/cache.py
import os
import uuid
from openai import OpenAI
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, VectorParams, Distance

_openai = OpenAI(api_key=os.getenv("OPENAI_API_KEY", ""))
_qdrant = QdrantClient(url=os.getenv("QDRANT_URL", ""), api_key=os.getenv("QDRANT_API_KEY", ""))
COLLECTION = os.getenv("QDRANT_COLLECTION", "vcr_claims")
SIMILARITY_THRESHOLD = 0.88


def init_qdrant():
    try:
        existing = [c.name for c in _qdrant.get_collections().collections]
        if COLLECTION not in existing:
            _qdrant.create_collection(COLLECTION, vectors_config=VectorParams(size=1536, distance=Distance.COSINE))
    except Exception as e:
        print(f"[Qdrant] Init error: {e}")


def embed(text: str) -> list[float]:
    r = _openai.embeddings.create(model="text-embedding-3-small", input=text[:2000])
    return r.data[0].embedding


def search_cache(vector):
    results = _qdrant.search(collection_name=COLLECTION, query_vector=vector, limit=1, score_threshold=SIMILARITY_THRESHOLD, with_payload=True)
    return results[0] if results else None


def store_result(vector, claim: str, verdict: dict):
    _qdrant.upsert(collection_name=COLLECTION, points=[PointStruct(id=str(uuid.uuid4()), vector=vector, payload={"claim": claim, "verdict": verdict})])


def get_stats() -> dict:
    try:
        count = _qdrant.count(collection_name=COLLECTION).count
        return {"total_claims_verified": count, "cache_active": True}
    except Exception:
        return {"total_claims_verified": 0, "cache_active": False}
