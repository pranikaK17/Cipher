# 🛡️ Viral Claim Radar (VCR) — Monorepo

> **"Antivirus for information."**
> Highlight any text on any website — or capture any image/screenshot — and get an AI-powered verdict in under 10 seconds, backed by 200M+ peer-reviewed papers and real-time web data.

---

## What Makes VCR Different (Your USP)

| Everyone Else | VCR |
|---|---|
| GPT-4o + scraped news | **Grok-4 + real-time X/Twitter data** |
| Static fact-check databases | **Consensus API → 200M peer-reviewed papers** |
| Only works on selected text | **Text selection + full-page OCR + image capture** |
| Slow re-verification | **Qdrant semantic cache** — same claim, different wording = instant |
| Single pipeline | **Smart routing**: scientific claims → academia, general claims → live web |
| Number, no story | **Manipulation meter** scores emotional language, not just factual accuracy |

**Core USP in one sentence:**  
> VCR is the only browser extension that routes claims to the *right* evidence source automatically — peer-reviewed science for health claims, real-time social data for news — while caching results semantically so the second check is always instant.

---

## Repository Structure

```
viral-claim-radar/             ← monorepo root
├── backend/                   ← Python FastAPI (deploys to Railway)
│   ├── main.py                ← /verify, /stats, /tone, /ocr endpoints
│   ├── routers/
│   │   ├── verify.py          ← claim verification logic
│   │   ├── ocr.py             ← NEW: image/screenshot OCR endpoint
│   │   └── tone.py            ← manipulation / tone analysis
│   ├── services/
│   │   ├── grok_client.py     ← Grok-4 primary LLM client
│   │   ├── consensus_client.py← Consensus API (200M papers)
│   │   ├── cache.py           ← Qdrant semantic cache
│   │   ├── classifier.py      ← scientific vs general claim router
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
├── dashboard/                 ← Next.js analytics dashboard (optional)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx       ← main dashboard (claims chart, cache stats)
│   │   │   └── layout.tsx
│   │   └── components/
│   │       ├── ClaimsChart.tsx
│   │       ├── StanceBreakdown.tsx
│   │       └── RecentVerifications.tsx
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── .env.local.example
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
                │
                ├── /ocr  →  OCR Service (Tesseract / GPT-4o Vision)
                │             └── extracted text  ──────────────────┐
                │                                                    │
                ├── Claim Classifier                                 │
                │       ├── "scientific"  →  Consensus API ◄────────┘
                │       │                    (200M papers, DOI + citations)
                │       └── "general"    →  Grok-4 live web/X search
                │
                ├── Grok-4  →  Verdict JSON (stance, confidence, manipulation)
                │
                ├── Qdrant Semantic Cache  ←→  check before, store after
                │
                └── Response JSON  →  Extension badge + Evidence Card
```

---

## Feature List

### ✅ Core (Shipped)
- Text highlight → fact-check badge (✅ / ❌ / ⚠️)
- Evidence card with sources (DOI links + citation counts for academic)
- Scientific vs general claim routing
- Manipulation meter (emotional language score)
- Qdrant semantic cache (same claim, different wording = ⚡ cached)
- Grok-4 primary + GPT-4o fallback
- `/stats` endpoint
- `/tone` endpoint (manipulation analysis only)
- Auto-deploy via GitHub Actions → Railway

### 🆕 OCR Feature (New)
- **Keyboard shortcut** `Ctrl+Shift+O` / `Cmd+Shift+O` → captures visible page as screenshot → OCR → fact-checks all claims found
- **Right-click any image** → "VCR: Fact-check this image" → sends image to `/ocr` → extracts text → runs full verify pipeline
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
GROK_API_KEY=xai-...
CONSENSUS_API_KEY=...
OPENAI_API_KEY=sk-...       # fallback LLM + embeddings + vision OCR
TAVILY_API_KEY=tvly-...     # fallback web search
QDRANT_URL=https://...
QDRANT_API_KEY=...
QDRANT_COLLECTION=vcr_claims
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
uvicorn main:app --reload # runs at localhost:8000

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
| Primary LLM | Grok-4 (xAI) — real-time X/Twitter |
| Fallback LLM | GPT-4o (OpenAI) |
| Scientific evidence | Consensus API (200M+ papers) |
| Web search fallback | Tavily Search API |
| Vector cache | Qdrant Cloud |
| Embeddings | OpenAI text-embedding-3-small |
| OCR (fast) | Tesseract via pytesseract |
| OCR (accurate) | GPT-4o Vision API |
| Screenshot capture | html2canvas (extension-side) |
| Deployment | Railway (backend) + Vercel (dashboard) |
| Extension | Chrome Manifest v3, Vanilla JS |
| Dashboard | Next.js 14 + Tailwind CSS |
