from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os

from routers.verify import router as verify_router
from routers.ocr import router as ocr_router
from routers.tone import router as tone_router
from services.cache import init_qdrant

load_dotenv()

app = FastAPI(title="Viral Claim Radar API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

# Initialize Qdrant collection on startup
@app.on_event("startup")
async def startup():
    init_qdrant()

# ── Routers ──────────────────────────────────────────────────
app.include_router(verify_router)   # POST /verify
app.include_router(ocr_router)      # POST /ocr
app.include_router(tone_router)     # POST /tone


@app.get("/")
def health():
    return {"status": "VCR backend is live", "version": "3.0"}


@app.get("/stats")
async def stats():
    from services.cache import get_stats
    return get_stats()
