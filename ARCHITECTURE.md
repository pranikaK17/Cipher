# 🏗️ Architecture & Tech Stack Summary

## Current System Design

```
┌─────────────────────────────────────────────────────────────┐
│                    USER'S BROWSER                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────┐   ┌──────────────────────┐   │
│  │  Cipher Extension       │   │   Dashboard          │   │
│  │  (Manifest V3)          │   │   (Next.js 14)       │   │
│  │                         │   │                      │   │
│  │ • Text selection        │   │ • Live stats         │   │
│  │ • Screenshot capture    │   │ • Monitoring         │   │
│  │ • Badge display         │   │ • API integration    │   │
│  └────────────┬────────────┘   └──────────┬───────────┘   │
│               │                            │               │
│               └────────────┬───────────────┘               │
│                            │ Fetch /verify                │
│                            │ POST data                     │
│                            ▼                               │
│          ┌──────────────────────────────┐                 │
│          │  CORS Headers (Allow All)    │                 │
│          └──────────────┬───────────────┘                 │
└──────────────────────────┼──────────────────────────────────┘
                           │ HTTP
                           ▼
     ┌─────────────────────────────────────┐
     │  BACKEND SERVER (FastAPI + Python)  │
     │  Port: 8000                         │
     ├─────────────────────────────────────┤
     │                                     │
     │  POST /verify      ← Verify claims  │
     │  POST /ocr         ← OCR images     │
     │  POST /tone        ← Analyze tone   │
     │  GET  /stats       ← Stats          │
     │                                     │
     ├─────────────────────────────────────┤
     │         LLM Client Service          │
     │ • OpenAI (GPT-4o preferred)         │
     │ • Anthropic (Claude)                │
     │ • Groq (fast fallback)              │
     └────────┬────────────────────────────┘
              │
         ┌────┴─────┬──────────┬──────────┐
         │           │          │          │
         ▼           ▼          ▼          ▼
    ┌─────────┐ ┌───────┐ ┌─────────┐ ┌─────────┐
    │ OpenAI  │ │ Groq  │ │ Qdrant  │ │ Tavily  │
    │ API     │ │ API   │ │ Cache   │ │ Search  │
    │         │ │       │ │         │ │         │
    │ sk-...  │ │ gsk-..│ │ Vector  │ │ tvly-..│
    └─────────┘ └───────┘ └─────────┘ └─────────┘
       (LLMs)    (LLMs)   (Semantic)   (Evidence)
                           Cache
```

---

## Tech Stack Breakdown

### Backend (Python)
```
FastAPI 0.111.0          ← Web framework with built-in validation
├── Uvicorn 0.30.1       ← ASGI server (handles async/concurrency)
├── Pydantic 2.11.3      ← Schema validation & serialization
├── OpenAI 1.35.0        ← GPT-4o client
├── Qdrant 1.9.1         ← Vector database for semantic cache
├── Tavily 0.3.3         ← Web search API
├── Pillow 11.2.1        ← Image processing
├── pytesseract 0.3.13   ← OCR engine
└── python-dotenv 1.0.1  ← Environment config

Python 3.13.5 Runtime
```

**Why FastAPI?**
- ✅ Async/await native
- ✅ Automatic API documentation (Swagger)
- ✅ Built-in JSON schema validation
- ✅ CORS middleware included
- ✅ Fast (near Rust-level performance)

### Frontend (Next.js)
```
Next.js 14.0             ← React meta-framework (SSR + SSG)
├── React 18.2           ← UI library
├── TypeScript 5.3       ← Type safety
├── Tailwind CSS 3.4     ← Utility-first CSS
└── Autoprefixer 10.4    ← CSS vendor prefixes

Node.js 18+ Runtime
```

**Why Next.js?**
- ✅ SSR for faster initial load
- ✅ Built-in File-based routing
- ✅ API routes (could add /api/verify wrapper later)
- ✅ Image optimization
- ✅ Environment variables built-in

### Extension (Chrome Manifest V3)
```
Manifest V3             ← Latest Chrome extension standard
├── content.js          ← Page interaction (text selection)
├── background.js       ← Service worker (runs in background)
├── popup.html/js       ← Popup UI
├── styles.css          ← Styling
├── manifest.json       ← Metadata & permissions
└── icons/              ← App icons (16x16, 48x48, 128x128)

JavaScript (ES6+)
```

**Why Manifest V3?**
- ✅ Firefox + Chrome compatible
- ✅ Service workers instead of persistent background pages
- ✅ Mandatory for Chrome Web Store submission
- ✅ Better security & performance

### Services & APIs
```
OpenAI GPT-4o           ← Primary LLM (fact-checking)
Groq API                ← Fast inference fallback
Tavily Search           ← Web search for evidence gathering
Qdrant Vector DB        ← Semantic similarity caching
```

---

## Data Flow: "Fact-Check This Claim"

### Step 1: User Action (Extension)
```
User highlights text → "The Earth is flat"
                    → content.js catches selection
                    → POST /verify with text
```

### Step 2: Backend Processing
```
POST http://localhost:8000/verify
{
  "text": "The Earth is flat"
}

Backend:
1. Check Qdrant cache for similar claims
   - If found: Return cached result (instant!) ✨
   - If not found: Continue to LLM

2. Generate fact-checking prompt → Send to OpenAI
   
3. Get verification response:
   {
     "stance": "Refuted",
     "confidence": 0.98,
     "summary": "Multiple satellite images and scientific consensus prove...",
     "sources": ["https://nasa.gov/..."],
     "manipulation_score": 0.2
   }

4. Cache in Qdrant for future requests

5. Return to extension
```

### Step 3: Display in Extension
```
Extension receives response → Parse JSON
                           → Highlight text with badge
                           → Show summary in popup
                           → Store stats
```

### Step 4: Dashboard Monitoring
```
Dashboard periodically calls GET /stats
├── total_claims_verified: 42
├── cache_hit_rate: 78%
└── avg_response_time: 0.8s
```

---

## Current Endpoints

### Verify Claims
```
POST /verify
Content-Type: application/json

{
  "text": "Claim to fact-check"
}

Response:
{
  "stance": "Supported" | "Refuted" | "Uncertain",
  "confidence": 0.0-1.0,
  "summary": "Evidence-backed explanation",
  "sources": ["https://..."],
  "source_type": "academic_papers" | "web_search" | "llm",
  "manipulation_score": 0.0-1.0,
  "manipulation_level": "LOW" | "MEDIUM" | "HIGH",
  "cached": true | false
}
```

### OCR (Image Text Extraction)
```
POST /ocr
Content-Type: application/json

{
  "image": "base64_encoded_image",
  "mode": "full_page" (default)
}

Response:
[
  {
    "claim": "extracted text claim",
    "verification": {...}
  }
]
```

### Tone Analysis
```
POST /tone
Content-Type: application/json

{
  "text": "Text to analyze"
}

Response:
{
  "manipulation_score": 0.0-1.0,
  "manipulation_level": "LOW" | "MEDIUM" | "HIGH",
  "flags": ["emotional language", "loaded adjectives"],
  "rewritten": "neutral version of text"
}
```

### Stats
```
GET /stats

Response:
{
  "total_claims_verified": 42,
  "cache_active": true
}
```

### Health Check
```
GET /

Response:
{
  "status": "Cipher simplified backend is live",
  "version": "3.0"
}
```

---

## Why NO Tech Stack Changes?

Your current setup is **optimal** for this use case:

| Requirement | Current Tech | Rating | Notes |
|-------------|--------------|--------|-------|
| **Fast API** | FastAPI | ⭐⭐⭐⭐⭐ | Best async Python framework |
| **Type Safety** | Python + Pydantic + TS | ⭐⭐⭐⭐⭐ | Good validation everywhere |
| **Browser Support** | Manifest V3 + Vanilla JS | ⭐⭐⭐⭐⭐ | Lightweight, no build needed |
| **Frontend UX** | Next.js + Tailwind | ⭐⭐⭐⭐⭐ | CSS in JS, fast builds |
| **Semantic Caching** | Qdrant | ⭐⭐⭐⭐⭐ | Purpose-built for this |
| **Scalability** | FastAPI + async | ⭐⭐⭐⭐ | Can handle 1000s of concurrent |
| **Cost** | All technologies | ⭐⭐⭐⭐⭐ | No expensive licensed software |

**Recommendation**: Keep current stack. It's well-chosen. Focus on: 
1. ✅ Getting services running
2. ✅ Adding more LLM providers
3. ✅ Improving semantic cache logic
4. ✅ Adding user authentication

---

## Deployment Strategy (Future)

```
┌─────────────────┐
│  Code Changes   │
└────────┬────────┘
         │
         ▼
    ┌─────────────────────────────────┐
    │  GitHub (git push)              │
    └────────┬────────────────────────┘
             │
      ┌──────┴──────┬──────────┐
      ▼             ▼          ▼
 ┌───────────┐ ┌───────────┐ ┌──────────────┐
 │ Railway   │ │ Vercel    │ │ Chrome Store │
 │ (Backend) │ │ (Frontend)│ │ (Extension)  │
 │ Auto      │ │ Auto      │ │ Manual       │
 │ Deploy    │ │ Deploy    │ │ Submit       │
 └───────────┘ └───────────┘ └──────────────┘
      5$           $0            ~$5
    per month      per month     one-time

Total: ~$5/month for production
```

---

## Performance Benchmarks (Expected)

| Operation | Speed | Notes |
|-----------|-------|-------|
| Cache hit (same claim) | <10ms | ⚡ Instant |
| New claim verification | 1-3s | ⚡ Good |
| Image OCR | 2-5s | Depends on image size |
| Extension badge display | <50ms | Fast |
| Dashboard page load | <500ms | SSR advantage |

---

## Security Considerations

✅ **Implemented**:
- CORS allows all origins (for MVP, restrict later)
- API keys in .env (not in code)
- HTTPS ready for production

⚠️ **TODO**:
- Rate limiting per IP
- API key authentication for backend
- User authentication for dashboard
- Input sanitization
- Output filtering for sensitive data

---

## Summary

Your project is **architecturally sound**. The issue wasn't the tech choices—it was incomplete setup files. Now that we've:

✅ Created `package.json` for dashboard  
✅ Created `tsconfig.json` & Next.js config  
✅ Created backend `.env` template  
✅ Created browser extension icons  
✅ Verified all routers (verify, OCR, tone)  

You can proceed directly to running the services!
