# 🚀 CIPHER: THE ULTIMATE DEPLOYMENT GUIDE (Step-by-Step)

Follow these exact steps to move your **Viral Claim Radar** from Localhost to the World.

---

## 🛠️ PHASE 1: PREPARATION (GITHUB)
1. **Create a Private Repository** on [GitHub](https://github.com/new). Name it `Cipher`.
2. **Push your code**:
   ```bash
   cd /Users/pranikavedantsmacbook/Cipher
   git init
   git add .
   git commit -m "🚀 Cipher: Professional Hybrid Radar Ready"
   git branch -M main
   git remote add origin https://github.com/your-username/Cipher.git
   git push -u origin main
   ```

---

## 🛰️ PHASE 2: DEPLOY THE BACKEND (RAILWAY)
1. Go to **[Railway.app](https://railway.app)** and log in with GitHub.
2. Click **"+ New Project"** → **"Deploy from GitHub repo"**.
3. Select your `Cipher` repository.
4. **Settings**:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn main:app -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT`
5. **Variables**: Go to the **Variables** tab and add these from your `.env`:
   - `TAVILY_API_KEY`
   - `GROQ_API_KEY`
   - `GEMINI_API_KEY`
   - `CIPHER_LLM_PROVIDER`: `groq`
   - `QDRANT_URL`: [Your Qdrant Cloud Cluster URL]
   - `QDRANT_API_KEY`: [Your Qdrant Cloud API Key]
6. **Deploy**: Wait for it to build. Once it is "Active", copy the **Railway Public URL** (e.g. `https://cipher-backend.up.railway.app`).

---

## 🎨 PHASE 3: DEPLOY THE FRONTEND (VERCEL)
1. Go to **[Vercel.com](https://vercel.com)** and log in with GitHub.
2. Click **"Add New"** → **"Project"**.
3. Import your `Cipher` repository.
4. **Configure Project**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `dashboard`
5. **Environment Variables**:
   - `NEXT_PUBLIC_BACKEND_URL`: [Paste your RAILWAY URL from Phase 2]
6. **Deploy**: Your website will be live at `https://cipher-your-name.vercel.app`.

---

## 🔌 PHASE 4: EXTENSION SETUP & PRODUCTION
1. **Set Production Link**:
   - Open `cipher-extension/content.js`.
   - On **Line 8**, change `http://localhost:8000` to your **Railway Production URL**.
2. **Install Extension**:
   - Open Chrome and go to `chrome://extensions/`.
   - Enable **"Developer mode"** (top right).
   - Click **"Load unpacked"** and select the `cipher-extension/` folder.
3. **Pin & Test**: Pin the **Cipher (C)** icon to your toolbar. Go to any news site and select text to check claims!

---

## 🧪 PHASE 5: HOW TO RUN LOCALLY (TESTING)
If you want to test one last thing locally before committing:

**1. Backend**:
```bash
cd backend && source .venv/bin/activate && uvicorn main:app --reload --port 8000
```
**2. Dashboard**:
```bash
cd dashboard && npm run dev
```
**3. Extension**:
The extension will point to `localhost:8000` by default. Remember to change it back before you deploy!

---

**You are now officially Deployment Ready!** Reach out if an error pops up on Railway or Vercel. 🛰️🚀
