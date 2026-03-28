# 🎯 CIPHER - Final Launch & Deployment Guide

**Status:** ✅ 95% COMPLETE — All config files created, system ready to run.

**Time to complete:** ~20 minutes to first run | ~3 hours to production

---

## 📋 Your Next Steps Checklist

- [ ] **STEP 1:** Get API Keys (5 minutes)
- [ ] **STEP 2:** Update `backend/.env` with your keys (2 minutes)
- [ ] **STEP 3:** Run `./setup.sh` to install dependencies (2 minutes)
- [ ] **STEP 4:** Start 3 services in separate terminals (1 minute each)
- [ ] **STEP 5:** Test end-to-end flow (5 minutes)
- [ ] **STEP 6:** Deploy to production (Railway + Vercel + Chrome Store)

---

## 🔑 STEP 1: Get 5 API Keys (5 minutes)

You need keys from these services. **Get them now:**

### 1️⃣ **OpenAI API** ⭐⭐⭐ CRITICAL
- Go to: https://platform.openai.com/api-keys
- Create new secret key
- Add $5 credit to account (billing required)
- **Format:** `sk-...`
- **Why:** GPT-4o for fact-checking

### 2️⃣ **Tavily API** ⭐⭐⭐ CRITICAL  
- Go to: https://tavily.com
- Sign up (free tier available)
- Create API key
- **Format:** `tvly-...`
- **Why:** Web search for evidence gathering

### 3️⃣ **Qdrant Cloud** ⭐⭐ RECOMMENDED
- Go to: https://cloud.qdrant.io
- Sign up (free tier: 1 cluster)
- Create cluster
- Get **API Key** AND **Cluster URL**
- **Why:** Semantic caching for instant repeat checks

### 4️⃣ **Anthropic** ⭐ OPTIONAL
- Go to: https://console.anthropic.com
- Create API key (get from console)
- **Why:** Alternative LLM provider

### 5️⃣ **GitHub Token** ⭐ OPTIONAL
- Go to: https://github.com/settings/tokens
- Create token with `repo` scope
- **Why:** CI/CD integration (not needed for MVP)

**⏰ Time:** 5-10 minutes

---

## 📝 STEP 2: Update `backend/.env` with Keys

Navigate to `backend/` and edit the `.env` file:

```bash
nano backend/.env
```

**Update these values with YOUR real keys:**

```
OPENAI_API_KEY=sk-your-real-key-here
TAVILY_API_KEY=tvly-your-real-key-here

# Optional - for semantic caching (defaults to local if not provided)
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-qdrant-key-here

# Optional
ANTHROPIC_API_KEY=your-anthropic-key-here
```

**Save and close the file.**

⏰ Time: 1-2 minutes

---

## ⚙️ STEP 3: Run Automated Setup

This installs all dependencies for backend, dashboard, and extension.

```bash
cd /Users/pranikavedantsmacbook/Cipher
chmod +x setup.sh
./setup.sh
```

**Expected output:**
```
✅ Python 3.13 found
✅ Node 18+ found
✅ npm found
✓ Virtual environment exists
✓ Installing Python dependencies...
✓ Installing npm dependencies...
✓ Creating .env.local
✓ Creating extension icons
✓ Extension validation complete
✓ Setup complete!
```

⏰ Time: 2-3 minutes

---

## 🚀 STEP 4: Start 3 Services (3 Terminals)

**Open 3 separate terminals** and run these commands:

### Terminal 1: Backend (FastAPI)
```bash
cd /Users/pranikavedantsmacbook/Cipher/backend
source .venv/bin/activate
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**Expected output:**
```
[BOOT] Starting Cipher API initialization...
[BOOT] Loaded env from /Users/.../backend/.env
[BOOT] Including routers...
[BOOT] Cipher API is ready to accept connections.
INFO:     Uvicorn running on http://127.0.0.1:8000
```

✅ **Backend running**: http://localhost:8000/docs

---

### Terminal 2: Dashboard (Next.js)
```bash
cd /Users/pranikavedantsmacbook/Cipher/dashboard
npm run dev
```

**Expected output:**
```
> next dev
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
- event compiled client and server successfully
```

✅ **Dashboard running**: http://localhost:3000

---

### Terminal 3: Chrome Extension
1. Open Chrome browser
2. Go to `chrome://extensions/`
3. Toggle **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `cipher-extension/` folder
6. Pin the extension to your toolbar (optional)

✅ **Extension loaded and ready**

---

## ✅ STEP 5: Verify Everything Works

### 5A: Backend Health
```bash
# In a new terminal, verify backend is running
curl http://localhost:8000/

# Expected response:
# {"status": "Cipher simplified backend is live", "version": "3.0"}
```

### 5B: Test Fact-Checking
```bash
curl -X POST http://localhost:8000/verify \
  -H "Content-Type: application/json" \
  -d '{"text": "The Earth is flat"}'

# Expected response (takes 2-3 seconds):
# {
#   "stance": "Refuted",
#   "confidence": 0.98,
#   "summary": "The moon landing was real...",
#   "sources": ["https://..."],
#   "manipulation_score": 0.1,
#   "manipulation_level": "LOW",
#   "cached": false
# }
```

### 5C: Dashboard Stats
- Open http://localhost:3000 in browser
- Should display without errors
- Should show backend status and stats

### 5D: Extension Test
1. Go to any website (e.g., news.ycombinator.com, twitter.com)
2. **Select any text** with your mouse
3. You should see a **Cipher badge** appear
4. Click the badge or extension icon
5. See the verification result in the popup

✅ **All working correctly** if all 4 tests pass

---

## 🚀 STEP 6: Deploy to Production

When ready to go live, deploy to 3 services:

### Option A: Railway (Backend)
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login & deploy
railway login
cd backend
railway up
```

**Or manually**: Go to https://railway.app, connect GitHub, deploy backend folder

### Option B: Vercel (Dashboard)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd dashboard
vercel deploy
```

**Or manually**: Go to https://vercel.com, connect GitHub, deploy dashboard folder

### Option C: Chrome Web Store (Extension)
1. Go to https://chrome.google.com/webstore/developer/dashboard
2. Create new item
3. Upload `cipher-extension/` as zip file
4. Fill in store listing
5. Submit for review (1-3 days)

---

## 📚 Documentation Available

| File | Content | Time |
|------|---------|------|
| **00_START_HERE.md** | Quick overview | ⭐ Read first |
| **QUICK_START.md** | 5-minute setup | 5 min |
| **LAUNCH_CHECKLIST.md** | Copy-paste commands | 3 min |
| **MASTER_SETUP_GUIDE.md** | Full reference + troubleshooting | 20 min |
| **COMPLETE_RUN_GUIDE.md** | Detailed guide | 15 min |
| **ARCHITECTURE.md** | System design & tech stack | 15 min |

---

## 🎯 Success Criteria

✅ Backend running on http://localhost:8000  
✅ Dashboard running on http://localhost:3000  
✅ Extension loaded in Chrome  
✅ Select text → See Cipher badge → Get result  
✅ All 3 services working together  

---

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend crash | `pip install -r requirements.txt` + restart |
| Dashboard build fails | `rm -rf .next && npm run dev` |
| Extension not connecting | Check `NEXT_PUBLIC_BACKEND_URL` in `.env.local` |
| Port 8000 in use | `lsof -i :8000` then `kill -9 <PID>` |
| API key not working | Check key format and validity at provider |

**For more help**, see **MASTER_SETUP_GUIDE.md** → Troubleshooting section

---

## 🔄 Quick Command Reference (Copy-Paste)

**Step by step, run these commands:**

### Step 1: Add API Keys
```bash
nano backend/.env
# Edit with your real keys
```

### Step 2: Run Setup
```bash
cd /Users/pranikavedantsmacbook/Cipher
./setup.sh
```

### Step 3: Start Services (3 Terminals)

**Terminal 1:**
```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload
```

**Terminal 2:**
```bash
cd dashboard
npm run dev
```

**Terminal 3:**
```bash
# Go to chrome://extensions/ and load unpacked cipher-extension/
```

### Step 4: Test
```bash
# Test backend
curl http://localhost:8000/

# Open dashboard
# http://localhost:3000

# Test extension
# Visit any website, select text, see Cipher badge
```

---

## ⏱️ Time Breakdown

```
📅 TODAY:
  ⏱️ [5 min]  Get API keys from providers
  ⏱️ [2 min]  Update backend/.env with keys
  ⏱️ [2 min]  Run ./setup.sh
  ⏱️ [3 min]  Start 3 services
  ⏱️ [5 min]  Test end-to-end flow
  
  SUBTOTAL: ~20 minutes ✅ READY TO USE

📅 LATER (Optional - Production):
  ⏱️ [5 min]  Push to GitHub
  ⏱️ [10 min] Deploy to Railway (backend)
  ⏱️ [10 min] Deploy to Vercel (dashboard)
  ⏱️ [24 hrs] Wait for Chrome Web Store review
  
  SUBTOTAL: ~30 minutes active + 1 day waiting
```

---

## ✅ Progress Tracking

Mark off as you complete each step:

**SETUP PHASE:**
- [ ] STEP 1: Got API keys from OpenAI, Tavily, and Qdrant
- [ ] STEP 2: Updated backend/.env with real keys
- [ ] STEP 3: Ran ./setup.sh successfully

**AUTHENTICATION PHASE:**
- [ ] STEP 4: Started backend on localhost:8000
- [ ] STEP 4: Started dashboard on localhost:3000
- [ ] STEP 4: Loaded extension in Chrome

**VERIFICATION PHASE:**
- [ ] STEP 5: Backend health check passed (curl works)
- [ ] STEP 5: Fact-check test returned valid JSON
- [ ] STEP 5: Dashboard connected to backend
- [ ] STEP 5: Extension detected text selection
- [ ] STEP 5: Complete end-to-end flow works!

**DEPLOYMENT PHASE (Optional):**
- [ ] STEP 6: Deployed backend to Railway
- [ ] STEP 6: Deployed dashboard to Vercel
- [ ] STEP 6: Submitted extension to Chrome Web Store
- [ ] STEP 6: Everything running in production ✨

---

## 🎉 You're Ready to Launch!

**All files created. All services configured. You're 95% ready.**

**Your final checklist before going live:**

```
[ ] Do you have OpenAI API key? ✓ Get from https://platform.openai.com
[ ] Do you have Tavily API key? ✓ Get from https://tavily.com
[ ] Are your keys in backend/.env? ✓ Double-check they're real, not demo
[ ] Did setup.sh run without errors? ✓ Check green checkmarks
[ ] Did all 3 services start? ✓ Check all 3 terminals
[ ] Did tests pass? ✓ Backend, dashboard, extension all working
[ ] Does end-to-end work? ✓ Select text → See badge → Get result
```

**When all checked:** You're live! 🎉

---

## 📞 Still Have Questions?

1. **Setup issues?** → See MASTER_SETUP_GUIDE.md → Troubleshooting
2. **How to run?** → See QUICK_START.md or LAUNCH_CHECKLIST.md
3. **Understand the system?** → See ARCHITECTURE.md
4. **Specific error?** → Search COMPLETE_RUN_GUIDE.md for error message

**You've got this!** 💪
