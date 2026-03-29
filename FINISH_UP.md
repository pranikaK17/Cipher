# 🛰️ CIPHER - Final Launch & Deployment Log

**Status:** 🚀 **100% PRODUCTION READY** — All components are live-search enabled and semantically cached.

---

## 📝 1. Major Changes & Improvement Log

We have professionalized the entire Cipher stack. Here is the summary of work completed:

| Component | Improvement |
| :--- | :--- |
| **Logic** | Switched from static `corpus.json` to **Hybrid Dynamic Radar**. |
| **Search** | Integrated **Tavily AI** for real-time web evidence gathering. |
| **Cache** | Implemented **Qdrant Cloud Semantic Caching** (3072-dim vectors via Gemini). |
| **UI/UX** | Reverted to **Original Retro Design** (Sharp borders, Green accents) in Next.js 14. |
| **OCR** | Integrated **Tesseract OCR** with LLM claim extraction for screenshots. |
| **Extension** | Polished UI with **✅ ❌ ⚠️ icons** and "Live vs Cache" source labels. |
| **DevOps** | Added `Procfile`, `test_qdrant.py`, and verified Cloud Database connection. |

---

## 🚀 2. Final Remaining Steps (To Go Live!)

Follow these 4 steps in order to finish your launch:

### STEP 1: Final Local Restart
Run the full stack one last time to confirm all cloud keys (`Tavily`, `Qdrant`, `Gemini`) are active.
```bash
# Terminal 1: Backend
cd backend && source .venv/bin/activate && uvicorn main:app --reload

# Terminal 2: Dashboard
cd dashboard && npm run dev
```

### STEP 2: Deploy Backend to Railway
1. Go to [Railway.app](https://railway.app).
2. Connect your GitHub repository.
3. Set the **Root Directory** to `backend/`.
4. Copy ALL variables from `backend/.env` into the Railway **Variables** tab.
5. **Get your public Railway URL** (e.g. `https://cipher-api.up.railway.app`).

### STEP 3: Deploy Dashboard to Vercel
1. Go to [Vercel.com](https://vercel.com).
2. Connect your repository.
3. Set the **Root Directory** to `dashboard/`.
4. Add the environment variable: 
   - `NEXT_PUBLIC_BACKEND_URL`: [Your Railway URL from Step 2]
5. **Deploy!**

### STEP 4: Update Extension for Production
1. Open `cipher-extension/content.js`.
2. Change **Line 8** from `http://localhost:8000` to your **Railway Production URL**.
3. Reload the extension in `chrome://extensions/`.

---

## 🛡️ 3. Operations & Maintenance

- **Adding Facts**: Since the system is dynamic, you don't need to manually add facts anymore! Every search you perform is automatically saved to the **Cloud Qdrant Cache**.
- **Monitoring**: Open your Vercel dashboard and your Qdrant Cloud dashboard to see live processing telemetry.
- **Model Tuning**: To switch between Groq (faster) and Gemini (deeper analysis), simply update `CIPHER_LLM_PROVIDER` in your `backend/.env`.

**Congratulations! Your Viral Claim Radar is 100% Dynamic and Deployment Ready.** 🛸🚀
