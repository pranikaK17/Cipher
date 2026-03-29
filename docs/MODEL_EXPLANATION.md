# 🧠 Cipher Model Explanation (Dynamic Web Search)

Cipher uses a **Real-Time Dynamic Evidence Gathering** architecture to verify claims. Unlike static systems, Cipher searches the live web for every check.

## 1. The Core Components
- **LLM Engine**: Powered by **Groq** (Llama-3.3-70B) or **Gemini 1.5 Flash**. This component handles reasoning, stance classification, and human-friendly summarization.
- **Dynamic Search Engine**: Powered by **Tavily AI**. This component performs high-depth web searches to gather the most recent evidence across news, reports, and social platforms.

## 2. The Verification Pipeline (Step-by-Step)
1. **Claim Extraction**: When text is selected or an image is scanned via OCR, the system identifies specific factual claims.
2. **Dynamic Evidence Search**: The system performs a live search on the web using the **Tavily API** to gather context.
3. **Context Augmentation**: The top search results (summaries and URLs) are injected into the LLM prompt as real-time context.
4. **Stance Reasoning**: The LLM compares your claim against the live web evidence to assign a **Stance** (Supported, Refuted, or Uncertain).
5. **Output Generation**: The final verdict includes a confidence score, a summary derived from the search results, and a manipulation meter score.

## 3. Why This Dynamic Architecture?
- **Zero Hallucination**: By grounding the AI in live web search results, we ensure the system is aware of breaking news and recent corrections.
- **Dynamic Range**: It works for "any claim, anywhere" because it isn't limited by a hardcoded knowledge base.
- **Transparancy**: Users receive direct links to the live sources gathered by the search engine.

## 4. Required API Keys
To make this work "everywhere," you need:
1. `TAVILY_API_KEY`: Get from https://tavily.com (Free tier available).
2. `GROQ_API_KEY` or `GEMINI_API_KEY`.
