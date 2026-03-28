print("[BOOT] Starting Cipher API initialization...")
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from backend.routers.verify import router as verify_router
from backend.routers.ocr import router as ocr_router
from backend.routers.tone import router as tone_router

# Load env from the same directory as main.py (the backend folder)
env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path)
print(f"[BOOT] Loaded env from {env_path}")

app = FastAPI(title="Viral Claim Radar API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_pna_header(request, call_next):
    response = await call_next(request)
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response

# ── Routers ──────────────────────────────────────────────────
print("[BOOT] Including routers...")
app.include_router(verify_router)   # POST /verify
app.include_router(ocr_router)      # POST /ocr
app.include_router(tone_router)     # POST /tone
print("[BOOT] Cipher API is ready to accept connections.")


@app.get("/")
def health():
    return {"status": "Cipher simplified backend is live", "version": "3.0"}


@app.get("/stats")
def stats():
    return {"total_claims_verified": 0, "cache_active": False}
