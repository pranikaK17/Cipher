import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers.verify import router as verify_router
from routers.ocr import router as ocr_router
from routers.tone import router as tone_router

env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="Viral Claim Radar API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_pna_header(request, call_next):
    if request.method == "OPTIONS":
        from fastapi.responses import Response
        response = Response()
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
        response.headers["Access-Control-Allow-Private-Network"] = "true"
        return response
    
    response = await call_next(request)
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response

app.include_router(verify_router)
app.include_router(ocr_router)
app.include_router(tone_router)


@app.get("/")
def health():
    return {"status": "Cipher simplified backend is live", "version": "3.0"}


from services.cache_service import semantic_cache

@app.get("/stats")
async def stats():
    count = 0
    cache_active = False
    try:
        if semantic_cache.client:
            # Check if collection exists and get count
            res = semantic_cache.client.get_collection(semantic_cache.collection_name)
            count = res.points_count
            cache_active = True
    except Exception as e:
        print(f"[Stats] Error fetching Qdrant stats: {e}")
        cache_active = False

    return {
        "total_claims_verified": count,
        "cache_active": cache_active,
        "system_status": "PROD" if cache_active else "LOCAL_ONLY"
    }
