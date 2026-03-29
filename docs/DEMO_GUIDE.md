# 🎥 Cipher Demo Script & Guide

To record your demo video and satisfy the project's final deliverable, follow this step-by-step guide.

## 🛠️ Prep (BEFORE YOU START)
1. Ensure your **Backend** (`uvicorn`) and **Frontend** (`npm run dev`) are running.
2. Ensure you have the **Groq/Gemini** keys correctly set.
3. Open a browser window to a news site (e.g., *BBC*, *The Guardian*, or *Reuters*).
4. Have the **Cipher extension** loaded and visible.

## 🎬 Scene 1: Introduction (30 seconds)
- Open the **Cipher Landing Page** (`http://localhost:3000`).
- Briefly scroll to show the **Retro design** and **Professional UI**.
- Say: *"This is Cipher—a real-time fact-checking copilot built to combat social media misinformation."*

## 🎬 Scene 2: Text Verification (60 seconds)
- Navigate to a news article or social media post.
- **Action**: Highlight a factual statement (e.g., *"Vaccines are safe"*).
- **Show**: The **✅ Supported** badge appearing instantly.
- **Click**: Open the evidence card. 
- **Explain**: Call out the **Supporting Evidence** and the **Source** retrieved from the **Offline RAG Corpus**. 
- Highlight a controversial/false claim to see the **❌ Refuted** badge or **⚠️ Uncertain**.

## 🎬 Scene 3: Image/OCR Radar (45 seconds)
- Navigate to an image containing text or a screenshot of a tweet.
- **Action**: Use the **Cipher Focus Mode** (Camera icon or right-click).
- **Show**: The OCR extracting the claims and the system verifying them via the RAG pipeline.
- **Explain**: *"Cipher uses OCR to extract claims from screenshots and verifies them against a curated knowledge base."*

## 🎬 Scene 4: Dashboard & Performance (30 seconds)
- Navigate to `http://localhost:3000/dashboard`.
- **Show**: The **System Health** and **Verified Claims Counter**.
- **Explain**: *"The dashboard tracks live processing telemetry and our local RAG cache status."*

## 🎬 Conclusion (15 seconds)
- Summarize the tech stack (FastAPI + Next.js + RAG + Gemini/Groq).
- End with: *"Cipher: Your real-time radar for truth on the social feed."*
