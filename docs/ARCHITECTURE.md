# 🏗️ Cipher System Architecture

Cipher is built as a **Hybrid-RAG Radar** system. It uses a cascading retrieval architecture to balance speed, trust, and real-time accuracy.

## 1. High-Level Flow
1. **Input Stage**: Highlighted text or a Screenshot (OCR) is captured by the extension.
2. **Identification Stage**: The LLM (Gemini or Groq) identifies the specific factual claim within the input.
3. **Retrieval Stage (Cascade)**:
    - **Step 1: Semantic Cache (RAG)**: Search Qdrant Cloud for previous verifications (threshold: 0.9 similarity).
    - **Step 2: Live Web Search**: If no cache match, perform a deep web search via **Tavily AI**.
4. **Reasoning Stage**: The LLM analyzes the retrieved context and assigning a stance: **Supported**, **Refuted**, or **Uncertain**.
5. **Output Stage**: A structured JSON response is sent back to the extension and saved to the user's dashboard.

## 2. Component Breakdown

### 🎨 Frontend (Dashboard & Landing Page)
- **Framework**: Next.js 14
- **Design System**: Global Retro Design (Sharp borders, Green accents)
- **Real-time Stats**: Connects to the `/stats` endpoint to monitor processing telemetry.

### 🛰️ Backend (API)
- **Framework**: FastAPI
- **Web Workers**: Gunicorn/Uvicorn (Production-grade workers)
- **Search Integration**: Tavily SDK (Real-time dynamic web scraping)

### 🧩 Browser Extension
- **Mode**: Draggable Overlay (Card) or Inline Badge.
- **Communication**: Asynchronous message passing between content scripts and the backend API.

### 🧠 Semantic Cache (Qdrant)
- **Dimensions**: 3072 (optimized for Gemini models)
- **Distance Metric**: Cosine Similarity.
- **Vector Space**: Encodes the semantic "meaning" of claims rather than just keyword matching.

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

## 4. Scalability & Deployment
- **API**: Railway (Auto-scaling Python worker).
- **Frontend**: Vercel (Edge-optimized Next.js).
- **Database**: Qdrant Cloud (Managed vector database).
