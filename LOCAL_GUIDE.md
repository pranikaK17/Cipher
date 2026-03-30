# 🚀 Cipher — Local Development & Testing Guide
---

## 🛠️ 1. Backend Setup (FastAPI + Qdrant + Tavily)

The backend is the engine of Cipher. It handles **Semantic Caching (Qdrant)**, **Real-time Web Search (Tavily)**, and **LLM Analysis (Groq/Gemini)**.

1.  **Navigate to Backend**:
    ```bash
    cd backend
    ```
2.  **Environment Configuration**:
    Ensure your `.env` contains:
    ```bash
    QDRANT_URL=your_qdrant_url
    QDRANT_API_KEY=your_qdrant_api_key
    TAVILY_API_KEY=your_tavily_api_key
    GROQ_API_KEY=your_groq_api_key
    GEMINI_API_KEY=your_gemini_api_key
    CIPHER_LLM_PROVIDER=groq   # Options: groq, gemini
    ```
3.  **Install Dependencies**:
    ```bash
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    ```
4.  **Seed the Database** (Initializes the "Hall of Ridiculous" and "Indian" Context):
    ```bash
    python3 scripts/seed_data.py
    ```
5.  **Run the Server**:
    ```bash
    uvicorn main:app --reload --port 8000
    ```
    *Backend is now at: http://localhost:8000*

---

## 💻 2. Frontend Setup (Next.js Dashboard)

The frontend provides the analytics and live statistics.

1.  **Navigate to Dashboard**:
    ```bash
    cd dashboard
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Run Locally**:
    ```bash
    npm run dev
    ```
    *Frontend is now at: http://localhost:3000*

---

## 🧩 3. Browser Extension Setup

To test the **In-situ Verification** (clicking on claims in your browser):

1.  **Load the Extension**:
    *   Open Chrome and go to `chrome://extensions`.
    *   Enable **Developer Mode** (top right).
    *   Click **Load unpacked** and select the `cipher-extension` folder.
2.  **Connect to Local Backend**:
    *   Open `cipher-extension/content.js`.
    *   Ensure the `BACKEND` variable points to your local server:
        ```javascript
        const BACKEND = 'http://localhost:8000';
        ```
3.  **Test it Out**:
    *   Go to any news site or Twitter.
    *   Select a chunk of text, **Right-click**, and select **Verify with Cipher**.

---

## 🧪 4. How to Test & Verify

###  Test for a "Cache Miss" (Real-time RAG)
Test a fresh claim that isn't in the seeded database:
*   **Query**: "What is the latest stance of NASA on [New Current/Random Event]?"
*   **Result**: The backend will log `[Verify] Cache Miss... Searching web...`. It will call **Tavily**, find evidence, analyze with **LLM**, and then **SAVE** the new result to your cache automatically.

---

## 🚨 Troubleshooting

*   **Qdrant Error**: Ensure your `.env` has the correct `QDRANT_URL`. If you get a "Nodename not known" error, check your internet or DNS (try pining the host).
*   **CORS Issues**: The backend is configured to allow all origins (`*`) by default for local testing.
*   **Stats Page**: Visit `http://localhost:8000/stats` to verify the backend is live.
