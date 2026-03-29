# 🏗️ Cipher System Architecture

Cipher is built as a **Hybrid-RAG Radar** system. It uses a cascading retrieval architecture to balance speed, trust, and real-time accuracy.

---

## 1. High-Level Concept: "The Information Antivirus"
- **User Layer**: Chrome Extension captures text highlight or Screenshot (OCR).
- **Processing Layer**: FastAPI Backend performs claim extraction and verification.
- **Intelligence Layer**: Multiple LLMs (Groq, Gemini) reason over live evidence.
- **Memory Layer**: Qdrant Cloud Semantic Cache provides instant retrieval for previously checked claims.

---

## 2. The Verification Pipeline (Step-by-Step)

### A. Input Capture
- **Text**: Selection via `window.getSelection()`.
- **Image**: Right-click detection or Region-Capture via `html2canvas`.
- **OCR**: Image passed to `/ocr` → Tesseract extracts text.

### B. Identification & Retrieval
Cipher identifies the factual claim and begins a **Cascade Search**:
1. **Step 1: Semantic Cache (RAG)**: Search Qdrant Cloud. If a claim with > 0.95 semantic similarity exists, use the cached verdict (⚡ **Instant Result**).
2. **Step 2: Live Web Search (Dynamic)**: If no cache hit, trigger **Tavily AI**. This performs a high-depth search across news, govt reports, and social platforms.

### C. Reasoning & Stance
The LLM (Groq/Gemini) analyzes the dynamic context and assigns:
- **✅ Supported**: High-confidence evidence match.
- **❌ Refuted**: Direct contradictory evidence.
- **⚠️ Uncertain**: Conflicting or missing information.
- **Manipulation Score**: 0.0-1.0 score based on emotional framing and fake news patterns.

---

## 3. Data Flow Diagram
```mermaid
graph TD
    A[Browser Extension] -->|Highlights Claim| B[FastAPI Backend]
    B -->|Search| C{Qdrant Cache}
    C -->|Hit| D[Return Instant Result]
    C -->|Miss| E[Tavily Web Search]
    E -->|Evidence| F[Groq/Gemini LLM]
    F -->|Verdict| G[Save to Cache]
    G --> B
    B -->|Display| A
```

---

## 4. Scalability & Deployment
- **API (Backend)**: Railway (Auto-scaling Python worker).
- **Frontend (Dashboard)**: Vercel (Edge-optimized Next.js 14).
- **Database (Qdrant)**: Cloud-native vector database (Persistence across restarts).

---

## 🛰️ Tech Stack
- **AI/LLM**: Groq (Llama-3.3-70B), Gemini 1.5 Flash
- **Search Engine**: Tavily AI (Native dynamic web gathering)
- **Vector DB**: Qdrant Cloud (3072-dim Semantic Cache)
- **Backend**: FastAPI + Gunicorn
- **Frontend**: Next.js 14 + GSAP + Tailwind CSS
