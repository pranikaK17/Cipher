# Cipher — Monorepo

> **"Antivirus for information."**
> Highlight any text on any website — or capture any image/screenshot — and get an AI-powered verdict in under 10 seconds.

---

## What Makes Cipher Different (Your USP)

| Everyone Else | Cipher |
|---|---|
| Single-model checkers | **Configurable LLM provider: OpenAI or Anthropic** |
| No caching | **Qdrant semantic cache** — same claim, different wording = instant |
| Only works on selected text | **Text selection + full-page OCR + image capture** |
| Slow re-verification | **Qdrant semantic cache** — same claim, different wording = instant |
| Number, no story | **Manipulation meter** scores emotional language, not just factual accuracy |

**Core USP in one sentence:**  
> Cipher is a browser extension that fact-checks highlighted text or captured images, and caches results semantically so repeat checks are instant.

---

## Repository Structure

```
cipher/                        ← monorepo root
├── backend/                   ← Python FastAPI (deploys to Railway)
│   ├── main.py                ← /verify, /stats, /tone, /ocr endpoints
│   ├── routers/
│   │   ├── verify.py          ← claim verification logic
│   │   ├── ocr.py             ← NEW: image/screenshot OCR endpoint
│   │   └── tone.py            ← manipulation / tone analysis
│   ├── services/
│   │   ├── cache.py           ← Qdrant semantic cache
│   │   ├── llm_client.py      ← OpenAI / Anthropic JSON client
│   │   └── ocr_service.py     ← NEW: Tesseract + vision OCR pipeline
│   ├── setup_qdrant.py        ← one-time Qdrant collection creation
│   ├── requirements.txt
│   ├── Procfile               ← Railway start command
│   ├── .env.example
│   ├── .gitignore
│   └── .github/
│       └── workflows/
│           └── deploy.yml     ← CI/CD auto-deploy to Railway
│
├── extension/                 ← Chrome Extension Manifest v3
│   ├── manifest.json          ← permissions, commands, host_permissions
│   ├── content.js             ← text selection handler + badge + card
│   ├── popup.html             ← toolbar popup UI
│   ├── popup.js               ← popup logic + stats
│   ├── styles.css             ← injected card/badge styles
│   ├── ocr/
│   │   ├── capture.js         ← NEW: page/region screenshot capture (html2canvas)
│   │   └── ocr_trigger.js     ← NEW: keyboard shortcut + toolbar button handler
│   ├── background.js          ← NEW: service worker for commands + context menu
│   └── icons/
│       ├── icon16.png
│       ├── icon48.png
│       └── icon128.png
│
├── dashboard/                 ← Next.js Professional Frontend (Vercel)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx       ← GSAP-powered Landing Page
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx   ← Live System Stats & Telemetry
│   │   │   └── layout.tsx
│   │   └── components/
│   │       ├── LandingPage.tsx ← Professional GSAP animations
│   │       └── Navbar.tsx      ← Glassmorphic navigation
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── .env.local
│
├── .gitignore                 ← root: ignores .env, node_modules, __pycache__
└── README.md                  ← this file
```

---

## Architecture & Data Flow

```
User Action (3 entry points)
        │
        ├── 1. Text highlight on page
        ├── 2. Ctrl+Shift+O  →  full-page screenshot OCR
        └── 3. Right-click image  →  image OCR
                │
                ▼
        Chrome Extension (content.js / ocr_trigger.js)
                │
                │  POST /verify  (text)
                │  POST /ocr     (base64 image)
                ▼
        FastAPI Backend (Railway)
# 🛰️ Cipher — Viral Claim Radar
### Professional Fact-Checking Copilot for Social Media

**Cipher** is a professional-grade fact-checking tool designed to combat social media misinformation in real-time. It uses a **Hybrid Dynamic Radar** architecture, combining the power of **Groq/Gemini LLMs**, **Tavily AI (Live Search)**, and **Qdrant (Semantic Cache)** to provide instant, evidence-backed verifications for any text or image claim.

---

## 🚀 Key Features

- **Dynamic Hybrid Radar**: Real-time web search combined with semantic caching for high-speed, up-to-date fact checking.
- **Professional Retro UI**: Original design aesthetic (sharp borders, neon green accents) built on **Next.js 14** for high performance.
- **Browser Overlay**: Instantly fact-check claims on Twitter, Instagram, or news sites by simply highlighting text.
- **OCR Screenshot Scan**: Extract and verify claims directly from screenshots or social media posts using multimodal AI.
- **Detailed Analytics**: Comprehensive dashboard showing claim history, confidence scores, and source credibility.

---

## 🏗️ Architecture (Model Explanation)

Cipher uses a **Retrieval-Augmented Generation (RAG)** pipeline optimized for the live web:
1. **Semantic Cache (RAG First)**: Searches **Qdrant Cloud** for a similar claim. If found, returns the verdict in **under 100ms**.
2. **Web Search (Dynamic Fallback)**: If no cache match exists, it performs a live search using **Tavily AI**.
3. **Multimodal Analysis**: Claims are analyzed by **Gemini 1.5 Flash** or **Groq (Llama-3.3-70B)** to provide a stance (Supported, Refuted, or Uncertain).

---

## 🛠️ Setup & Deployment

1. **Backend**:
   - `cd backend && python -m venv .venv && source .venv/bin/activate`
   - `pip install -r requirements.txt`
   - Add your keys (`TAVILY`, `GROQ`, `GEMINI`, `QDRANT`) to `backend/.env`.
   - `uvicorn main:app --reload`

2. **Dashboard**:
   - `cd dashboard && npm install`
   - `npm run dev`

3. **Extension**:
   - Change `BACKEND` URL in `content.js`.
   - Load `cipher-extension/` into Chrome (Developer Mode).

---

## 🛰️ Tech Stack
- **Frontend**: Next.js 14, Tailwind CSS, Lucide Icons, GSAP
- **Backend**: FastAPI, Gunicorn, Uvicorn
- **AI/LLM**: Groq (Llama-3.3-70B), Gemini 1.5 Flash
- **Search**: Tavily AI (Hgh-depth fact search)
- **Database**: Qdrant Cloud (Cloud-native vector database)

---

## 📜 Documentation
- [DEPLOYMENT_READY.md](./DEPLOYMENT_READY.md) — Step-by-step launch guide. 🛰️
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System design and RAG pipeline.
- [MODEL_EXPLANATION.md](./docs/MODEL_EXPLANATION.md) — How the radar thinks.
- [DEMO_GUIDE.md](./docs/DEMO_GUIDE.md) — How to record a winning demo video.

---

## Feature List

### ✅ Core (Shipped)
- Text highlight → fact-check badge (✅ / ❌ / ⚠️)
- Evidence card with a one-sentence summary + confidence
- **Professional Landing Page**: Integrated Next.js + GSAP animations (+ Interactive Hero)
- Manipulation meter (emotional language score)
- Qdrant semantic cache (same claim, different wording = ⚡ cached)
- OpenAI / Anthropic fact-checking (configurable)
- `/stats` endpoint
- `/tone` endpoint (manipulation analysis only)
- Auto-deploy via GitHub Actions → Railway

### 🆕 OCR Feature (New)
- **Keyboard shortcut** `Ctrl+Shift+O` / `Cmd+Shift+O` → captures visible page as screenshot → OCR → fact-checks all claims found
- **Right-click any image** → "Cipher: Fact-check this image" → sends image to `/ocr` → extracts text → runs full verify pipeline
- **Toolbar button** with camera icon → lets user drag-select a region of the screen to capture
- Backend `/ocr` endpoint accepts base64 PNG/JPEG → runs Tesseract (fast) with GPT-4o Vision fallback (handles blurry/styled text)
- Results overlay appears as a card on the page (same Evidence Card UI)

### 🔜 Roadmap
- Phase 2: Chrome Web Store publish, Firefox port
- Phase 3: Multilingual claim detection
- Phase 4: Enterprise API for newsrooms + Slack bot
- Phase 5: Mobile (iOS/Android share sheet integration)

---

## API Contract

### `POST /verify`
```json
Request:  { "text": "Vaccines cause autism." }

Response: {
  "stance": "Refuted",
  "confidence": 0.91,
  "summary": "Three meta-analyses found no link between vaccines and autism.",
  "sources": [
    { "title": "Vaccines and autism: A review...", "doi": "https://doi.org/...", "citations": 412 }
  ],
  "source_type": "academic_papers",
  "manipulation_score": 0.78,
  "manipulation_level": "HIGH",
  "cached": false
}
```

### `POST /ocr`
```json
Request:  { "image": "<base64-encoded PNG/JPEG>", "mode": "full_page" | "region" | "image" }

Response: {
  "extracted_text": "The extracted text from the image...",
  "claims_found": ["Claim 1", "Claim 2"],
  "verdicts": [
    { ...same structure as /verify response... }
  ]
}
```

### `GET /stats`
```json
{ "total_claims_verified": 1042, "cache_active": true }
```

### `POST /tone`
```json
Request:  { "text": "BREAKING: Shocking truth they don't want you to know!" }
Response: { "manipulation_score": 0.94, "manipulation_level": "HIGH", "flags": ["urgency", "conspiracy framing", "caps abuse"] }
```

---

## Environment Variables

```bash
# backend/.env  (never commit this)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=...
CIPHER_LLM_PROVIDER=openai   # openai | anthropic
OPENAI_MODEL=gpt-4o-mini
ANTHROPIC_MODEL=claude-3-5-sonnet-latest
QDRANT_URL=https://...
QDRANT_API_KEY=...
QDRANT_COLLECTION=cipher_claims
```

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/viral-claim-radar
cd viral-claim-radar

# 2. Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # fill in your API keys
python setup_qdrant.py    # create Qdrant collection once
python3 -m uvicorn backend.main:app --reload # runs at localhost:8000

# 3. Extension
# chrome://extensions → Enable Developer Mode → Load Unpacked → select /extension

# 4. Dashboard (optional)
cd dashboard
npm install
cp .env.local.example .env.local
npm run dev               # runs at localhost:3000
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12 + FastAPI |
| LLM provider | OpenAI or Anthropic |
| Vector cache | Qdrant Cloud |
| Embeddings | OpenAI text-embedding-3-small |
| OCR (fast) | Tesseract via pytesseract |
| OCR (accurate) | GPT-4o Vision API |
| Screenshot capture | html2canvas (extension-side) |
| Deployment | Railway (backend) + Vercel (dashboard) |
| Extension | Chrome Manifest v3, Vanilla JS |
| Dashboard | Next.js 14 + Tailwind CSS |
