# 🛡️ VCR Backend — Setup & Deployment Guide

## Quick Start (5 minutes)

### Prerequisites
- Python 3.12+
- Git
- API keys from: Grok, Consensus, OpenAI, Tavily
- Qdrant Cloud account

### 1️⃣ Local Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# Mac/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 2️⃣ Configure Environment
Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
# Edit .env with your keys:
#   GROK_API_KEY=xai-...
#   CONSENSUS_API_KEY=...
#   OPENAI_API_KEY=sk-...
#   TAVILY_API_KEY=tvly-...
#   QDRANT_URL=https://...
#   QDRANT_API_KEY=...
```

### 3️⃣ Set Up Qdrant
```bash
# Run ONE time to create Qdrant collection
python setup_qdrant.py

# Expected output:
# ✅ Collection 'vcr_claims' created!
```

### 4️⃣ Start Local Server
```bash
uvicorn main:app --reload

# You'll see:
# Uvicorn running on http://127.0.0.1:8000
# Visit http://127.0.0.1:8000/docs for interactive API docs
```

### 5️⃣ Test Endpoints
```bash
# In a new terminal:
python test_endpoints.py

# Or manually test one endpoint:
curl -X POST http://localhost:8000/verify \
  -H 'Content-Type: application/json' \
  -d '{"text": "Do vaccines cause autism?"}'
```

---

## API Endpoints

### POST `/verify`
Fact-check a text claim with AI.

**Request:**
```json
{
  "text": "Vaccines cause autism"
}
```

**Response:**
```json
{
  "stance": "Refuted",
  "confidence": 0.91,
  "summary": "Three meta-analyses found no link between vaccines and autism.",
  "sources": [
    {
      "title": "Vaccines and autism: A review...",
      "doi": "https://doi.org/10.1016/...",
      "citations": 412
    }
  ],
  "source_type": "academic_papers",
  "manipulation_score": 0.78,
  "manipulation_level": "HIGH",
  "cached": false
}
```

✅ **For scientific claims:** Returns `academic_papers` with DOI links + citation counts  
✅ **For general claims:** Returns `web_search` with web source URLs

---

### POST `/tone`
Analyze emotional manipulation in text.

**Request:**
```json
{
  "text": "URGENT!!! The government is HIDING the TRUTH!!!"
}
```

**Response:**
```json
{
  "manipulation_score": 0.87,
  "manipulation_level": "HIGH",
  "flags": ["urgency", "caps abuse", "conspiracy framing", "exclamation abuse"],
  "rewritten": "The government may not be fully transparent about some policies."
}
```

---

### POST `/ocr`
Extract text from images and verify claims within them.

**Request:**
```json
{
  "image": "<base64-encoded PNG/JPEG>",
  "mode": "full_page"
}
```

**Response:**
```json
{
  "extracted_text": "...",
  "claims_found": ["Claim 1", "Claim 2"],
  "verdicts": [
    { ...same format as /verify response... }
  ]
}
```

---

### GET `/stats`
Get backend statistics.

**Response:**
```json
{
  "total_claims_verified": 42,
  "cache_active": true
}
```

---

### GET `/docs`
Interactive Swagger documentation for all endpoints.

---

## Architecture

```
User highlights text on any webpage
         ↓
Chrome Extension (content.js)
         ↓
POST /verify → Railway Backend
         ↓
[1. Classify: scientific? or general?]
         ↓
Scientific          ├─→ Consensus API (200M papers) → DOI + citations
    ↓               │
Grok-4              └─→ Tavily Web Search → URLs
    ↓
Read evidence → return verdict (Supported/Refuted/Uncertain)
    ↓
Cache in Qdrant (semantic → same claim, different wording = instant hit)
    ↓
Return to Extension
    ↓
Show 🎓 or 🌐 badge + Evidence Card
```

---

## Deployment to Railway

### Step 1: Create Railway Project
1. Go to [railway.app](https://railway.app)
2. Create account / log in
3. New Project → Deploy from GitHub
4. Connect your `vcr-backend` repo

### Step 2: Add Environment Variables
Railway dashboard → Your Service → Variables → Raw Editor

Paste all 7 variables from your `.env`:
```
GROK_API_KEY=xai-...
CONSENSUS_API_KEY=...
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...
QDRANT_URL=https://...
QDRANT_API_KEY=...
QDRANT_COLLECTION=vcr_claims
```

### Step 3: Deploy
Dashboard → Your Service → Deployments

Wait for "Build successful" + "Active" status (3–5 min)

### Step 4: Get Public URL
Settings → Networking → Generate Domain → copy URL

Example: `https://vcr-backend-xyz.up.railway.app`

### Step 5: Test Live
```bash
curl -X POST https://YOUR-RAILWAY-URL.up.railway.app/verify \
  -H 'Content-Type: application/json' \
  -d '{"text": "vaccines cause autism"}'

# Should return clean JSON with source_type='academic_papers' if Consensus works
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `GROK_API_KEY` | xAI Grok-4 API key | `xai-abc123...` |
| `CONSENSUS_API_KEY` | Consensus.app API key (200M papers) | `abc123...` |
| `OPENAI_API_KEY` | OpenAI fallback key (GPT-4o) | `sk-abc123...` |
| `TAVILY_API_KEY` | Tavily web search API | `tvly-abc123...` |
| `QDRANT_URL` | Qdrant Cloud cluster URL | `https://xxx.qdrant.io` |
| `QDRANT_API_KEY` | Qdrant Cloud API key | `abc123...` |
| `QDRANT_COLLECTION` | Collection name | `vcr_claims` |

**⚠️ NEVER commit `.env` to git. Use `.gitignore` to exclude it.**

---

## Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'X'"
**Fix:**
```bash
pip install -r requirements.txt
python -m pip install --upgrade pip
```

### Issue: Qdrant error "Collection not found"
**Fix:**
```bash
python setup_qdrant.py
# Verify QDRANT_URL and QDRANT_API_KEY in .env
```

### Issue: Grok API returns error / rate-limited
**What happens:** Automatically falls back to GPT-4o + Tavily  
**Check:**
1. Railway Logs tab → search for "Grok"
2. Verify `GROK_API_KEY` starts with `xai-`
3. Check [console.x.ai](https://console.x.ai) for rate limits

### Issue: Consensus API returns empty results
**Fix:** 
- Approval can take 24 hours. Use hardcoded demo dataset meanwhile.
- Check [consensus.app](https://consensus.app) dashboard for status

### Issue: Extension doesn't connect to Railway backend
**Fix:**
1. Verify Railway URL is correct
2. Add Railway URL to extension `manifest.json` host_permissions
3. Check for CORS errors in DevTools Console
4. Ensure all Railway env vars are set

---

## Local Testing Commands

```bash
# Test health
curl http://localhost:8000/

# Test verification
curl -X POST http://localhost:8000/verify \
  -H 'Content-Type: application/json' \
  -d '{"text": "Do vaccines cause autism?"}'

# Test tone analysis
curl -X POST http://localhost:8000/tone \
  -H 'Content-Type: application/json' \
  -d '{"text": "URGENT!!! TRUTH!!!"}'

# View stats
curl http://localhost:8000/stats

# View API docs
open http://localhost:8000/docs
```

---

## Key Features ✨

- ✅ **Grok-4** with real-time Twitter/X access
- ✅ **Consensus API** with 200M+ peer-reviewed papers
- ✅ **Qdrant** semantic caching (same claim = instant result)
- ✅ **Manipulation Analysis** (emotional language detection)
- ✅ **OCR** (extract text from images + fact-check each claim)
- ✅ **Auto-docs** (FastAPI Swagger UI at `/docs`)
- ✅ **Fallback chain** (Grok → GPT-4o → Tavily)

---

## 24-Hour Sprint Milestones

| Hour | Task |
|---|---|
| H0–H2 | Setup Python, install deps, get API keys |
| H2–H6 | Build + test `/verify` locally (with hardcoded fake data if APIs delay) |
| H6–H12 | Integrate real APIs, test end-to-end |
| H12–H16 | Deploy to Railway |
| H16–H18 | Connect extension to live backend URL |
| H18–H24 | Demo prep + final polish |

---

## Next: Connect Extension

Once backend is live on Railway:

1. Update `BACKEND_URL` in extension `content.js`:
   ```javascript
   const BACKEND = 'https://YOUR-RAILWAY-URL.up.railway.app';
   ```

2. Update `manifest.json` host_permissions:
   ```json
   "host_permissions": [
     "<all_urls>",
     "https://YOUR-RAILWAY-URL.up.railway.app/*"
   ]
   ```

3. Reload extension in Chrome
4. Test on BBC News, Twitter, Wikipedia

---

## Questions?

📚 Full spec: See parent README.md  
🔗 Grok docs: [console.x.ai/docs](https://console.x.ai/docs)  
🔗 Consensus docs: [consensus.app/api/docs](https://consensus.app/api/docs)  
🔗 Railway docs: [railway.app/docs](https://railway.app/docs)  

**Ship it. 🚀**
