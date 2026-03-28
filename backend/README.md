# 🛡️ VCR Backend — Viral Claim Radar API

FastAPI-based fact-checking backend using **Grok-4**, **Consensus API** (200M papers), and **Qdrant** semantic caching.

**Status:** ✅ Production-ready. Ready for Railway deployment.

---

## 🚀 Quick Start

```bash
# Setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure
cp .env.example .env
# Edit .env with your API keys

# Initialize Qdrant (one time)
python setup_qdrant.py

# Run local server
uvicorn main:app --reload
# → http://127.0.0.1:8000

# Test
python test_endpoints.py  # Runs 7 endpoint tests
# Or: open http://127.0.0.1:8000/docs
```

---

## 📋 Features

- ✅ **POST `/verify`** — Fact-check text claims
  - Classifies scientific vs general claims
  - Returns peer-reviewed papers (Consensus API) or web sources (Tavily)
  - Grok-4 analyzes evidence → verdict (Supported/Refuted/Uncertain)
  - Semantic caching in Qdrant
  
- ✅ **POST `/tone`** — Analyze emotional manipulation
  - Detects urgency, caps, conspiracy framing, etc.
  - Returns flags array + neutral rewrite
  
- ✅ **POST `/ocr`** — Extract text from images + verify each claim
  - Tesseract (fast) + GPT-4o Vision (fallback)
  - Splits into individual claims
  - Runs full verify pipeline on each
  
- ✅ **GET `/stats`** — Backend statistics
  - Total claims verified
  - Cache status
  
- ✅ **GET `/docs`** — Interactive Swagger API docs

---

## 🏗️ Architecture

```
Chrome Extension (content.js)
         ↓
    POST /verify
         ↓
   Classify claim
    ↙      ↘
Scientific  General
  ↓           ↓
Consensus   Tavily
(papers)   (web)
    ↘      ↙
   Grok-4 analysis
    (verdict)
      ↓
  Qdrant cache
     ↓
  Return JSON
     ↓
Extension shows badge + evidence card
```

---

## 📔 API Reference

### POST `/verify`
```bash
curl -X POST http://localhost:8000/verify \
  -H 'Content-Type: application/json' \
  -d '{"text": "Do vaccines cause autism?"}'
```

**Response:**
```json
{
  "stance": "Refuted",
  "confidence": 0.91,
  "summary": "Three meta-analyses found no link between vaccines and autism.",
  "sources": [
    {"title": "...", "doi": "https://doi.org/...", "citations": 412}
  ],
  "source_type": "academic_papers",
  "manipulation_score": 0.12,
  "manipulation_level": "LOW",
  "cached": false
}
```

See [API_CONTRACT.md](../API_CONTRACT.md) for full spec.

### POST `/tone`
```bash
curl -X POST http://localhost:8000/tone \
  -H 'Content-Type: application/json' \
  -d '{"text": "URGENT!!! The TRUTH!!!"}'
```

**Response:**
```json
{
  "manipulation_score": 0.87,
  "manipulation_level": "HIGH",
  "flags": ["urgency", "caps abuse"],
  "rewritten": "Some information needs verification."
}
```

### POST `/ocr`
```bash
# Base64 encode image first
curl -X POST http://localhost:8000/ocr \
  -H 'Content-Type: application/json' \
  -d '{"image": "<base64-png>", "mode": "full_page"}'
```

**Response:**
```json
{
  "extracted_text": "...",
  "claims_found": ["Claim 1", "Claim 2"],
  "verdicts": [
    {...same as /verify response...}
  ]
}
```

### GET `/stats`
```bash
curl http://localhost:8000/stats
```

**Response:**
```json
{
  "total_claims_verified": 42,
  "cache_active": true
}
```

---

## 🔧 Configuration

Copy `.env.example` → `.env` and fill in:

```env
# xAI Grok-4 API
GROK_API_KEY=xai-your-key-here

# Consensus API (200M papers)
CONSENSUS_API_KEY=your-key-here

# OpenAI fallback (GPT-4o if Grok rate-limited)
OPENAI_API_KEY=sk-your-key-here

# Tavily web search
TAVILY_API_KEY=tvly-your-key-here

# Qdrant Cloud semantic cache
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-api-key
QDRANT_COLLECTION=vcr_claims
```

**⚠️ Never commit `.env` to git.** It's in `.gitignore`.

---

## 🚀 Deployment

### Local Testing
```bash
uvicorn main:app --reload
python test_endpoints.py  # Run all tests
```

### Railway Production Deployment

1. **Create Railway project**
   - [railway.app](https://railway.app)
   - New Project → Deploy from GitHub
   - Select `Cipher` repo

2. **Add environment variables**
   - Railway Dashboard → Variables → Raw Editor
   - Paste all 7 env vars from your `.env`

3. **Deploy**
   - Click Deploy
   - Wait for "Build successful" + "Active" status

4. **Get public URL**
   - Settings → Networking → Generate Domain
   - Example: `https://vcr-backend-xyz.up.railway.app`

5. **Test live**
   ```bash
   curl -X POST https://vcr-backend-xyz.up.railway.app/verify \
     -H 'Content-Type: application/json' \
     -d '{"text": "vaccines cause autism"}'
   ```

---

## 📁 Project Structure

```
backend/
├── main.py                    FastAPI app + routers
├── requirements.txt           Python dependencies
├── Procfile                   Railway deployment config
├── setup_qdrant.py           One-time Qdrant initialization
├── test_endpoints.py         Local test suite (7 tests)
├── .env.example              Template for API keys
├── .gitignore                Excludes .env, venv/

├── services/
│   ├── grok_client.py        Grok-4 + GPT-4o fallback
│   ├── consensus_client.py   Papers search (Consensus API)
│   ├── classifier.py         Scientific vs general claim
│   ├── cache.py              Qdrant embedding + search
│   └── ocr_service.py        Tesseract + GPT-4o Vision OCR

├── routers/
│   ├── verify.py             POST /verify endpoint
│   ├── tone.py               POST /tone endpoint
│   └── ocr.py                POST /ocr endpoint

└── .github/workflows/
    └── test.yml              GitHub Actions CI (tests on push)
```

---

## 🧪 Testing

### Run All Tests Locally
```bash
python test_endpoints.py

# Expected:
# ✅ Health Check
# ✅ Stats
# ✅ Verify (Health Claim)
# ✅ Verify (General Claim)
# ✅ Cache Hit
# ✅ Tone Analysis
# ✅ API Docs
```

### Manual Endpoint Tests
```bash
# Health
curl http://localhost:8000/

# Verify claim
curl -X POST http://localhost:8000/verify \
  -H 'Content-Type: application/json' \
  -d '{"text": "Is the sky blue?"}'

# Analyze tone
curl -X POST http://localhost:8000/tone \
  -H 'Content-Type: application/json' \
  -d '{"text": "BREAKING NEWS!!!"}'

# View stats
curl http://localhost:8000/stats

# Interactive docs
open http://localhost:8000/docs
```

---

## 🔄 GitHub Actions CI

Every push to `main` runs:
1. Lint imports (all services)
2. Verify all endpoints registered
3. Check Python syntax

View logs: GitHub repo → Actions tab

---

## ❓ Troubleshooting

| Problem | Solution |
|---|---|
| `ModuleNotFoundError` | `pip install -r requirements.txt` |
| Qdrant "Collection not found" | `python setup_qdrant.py` |
| Grok rate-limited | Auto-fallback to GPT-4o + Tavily activates |
| `Connection refused` | Ensure server running: `uvicorn main:app --reload` |
| CORS error | Middleware enabled in main.py (allow all origins) |
| Railway build fails | Check `requirements.txt` for typos, push again |

See [BACKEND_SETUP.md](../BACKEND_SETUP.md) for detailed troubleshooting.

---

## 📚 Documentation

| Document | Purpose |
|---|---|
| [BACKEND_SETUP.md](../BACKEND_SETUP.md) | Full setup + deployment guide |
| [PERSON_A_QUICK_START.md](../PERSON_A_QUICK_START.md) | Quick reference for Person A |
| [API_CONTRACT.md](../API_CONTRACT.md) | JSON schema (Person A ↔ Person B) |
| [README.md](../README.md) | Full 24-hour plan |

---

## 🔐 Security Notes

- ✅ All API keys in `.env` (never in code)
- ✅ `.env` excluded via `.gitignore`
- ✅ CORS enabled (all origins — safe for hackathon)
- ✅ Input validation with Pydantic
- ✅ Timeout limits on all external API calls (25s)

---

## 📊 Performance

- **Cache hit latency:** <100ms (Qdrant semantic search)
- **Fresh verify latency:** 10–30s (depends on APIs)
- **Qdrant similarity threshold:** 0.88 cosine
- **Max claims per OCR:** 5 (to prevent timeout)

---

## 🎯 Key Features

✨ **Grok-4** with live Twitter/X access  
✨ **Consensus API** with 200M+ papers + DOI links  
✨ **Semantic caching** (Qdrant) for instant repeats  
✨ **Manipulation detection** (Grok sentiment analysis)  
✨ **OCR pipeline** (Tesseract + GPT-4o Vision)  
✨ **Graceful fallback** (Grok → GPT-4o → Tavily)  
✨ **Auto-deploy** (Railway + GitHub)  
✨ **Auto-docs** (FastAPI Swagger UI)  

---

## 👥 Team

- **Person A (You):** Backend lead
  - Owns all `.py` files
  - Deploys to Railway
  - Provides live `/verify` endpoint

- **Person B:** Frontend lead
  - Builds Chrome extension
  - Consumes `/verify` API
  - Shows badge + evidence card

See [API_CONTRACT.md](../API_CONTRACT.md) for the interface.

---

## 📞 Support

**Questions during hackathon?**

1. Check [BACKEND_SETUP.md](../BACKEND_SETUP.md) troubleshooting
2. Check FastAPI logs: `uvicorn main:app --reload` output
3. Check Railway logs: Dashboard → Deployments → Logs
4. Test endpoint manually: see Testing section above

---

## 🚀 Next Steps

1. **Local setup** (H0–H2)
   ```bash
   python -m venv venv && source venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env  # Add your API keys
   python setup_qdrant.py
   uvicorn main:app --reload
   python test_endpoints.py
   ```

2. **Deploy to Railway** (H4–H6)
   - railway.app → New Project → Deploy from GitHub
   - Add env vars → Deploy
   - Share URL with Person B

3. **Sync with Person B** (H6)
   - Person B updates extension `BACKEND` URL
   - Both test together: highlight text → badge appears

4. **Polish + Demo** (H18–H24)
   - Record backup demo video
   - Rehearse live demo 3× together
   - Submit GitHub repo link

---

**Built with ❤️ for the VCR hackathon. Ship it! 🚀**
