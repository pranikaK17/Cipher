print("[BOOT] Starting Cipher API initialization...")
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from backend.routers.verify import router as verify_router

# Load env from the backend folder
env_path = os.path.join(os.path.dirname(__file__), "backend", ".env")
load_dotenv(dotenv_path=env_path)
print(f"[BOOT] Loaded env from {env_path}")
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
print("[BOOT] Cipher API is ready to accept connections.")


@app.get("/")
def health():
    return {"status": "Cipher simplified backend is live", "version": "3.0"}
