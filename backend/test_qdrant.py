import os
from dotenv import load_dotenv
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams

load_dotenv()

def test_connection():
    url = os.getenv("QDRANT_URL", "").strip()
    api_key = os.getenv("QDRANT_API_KEY", "").strip()
    
    print(f"📡 Testing Qdrant connection...")
    print(f"🔗 URL: {url or ':memory: (Local)'}")
    
    try:
        if url:
            client = QdrantClient(url=url, api_key=api_key)
        else:
            client = QdrantClient(":memory:")
            
        # Try to list collections
        collections = client.get_collections().collections
        print(f"✅ Connection Successful!")
        print(f"📚 Available Collections: {[c.name for c in collections]}")
        
        # Test collection creation if not exists
        if "claim_cache" not in [c.name for c in collections]:
            print(f"🛠️ Creating 'claim_cache' collection...")
            client.create_collection(
                collection_name="claim_cache",
                vectors_config=VectorParams(size=3072, distance=Distance.COSINE),
            )
            print(f"✅ Collection Ready!")
        else:
            print(f"✅ 'claim_cache' is already existing and ready.")
            
    except Exception as e:
        print(f"❌ Connection Failed: {e}")

if __name__ == "__main__":
    test_connection()
