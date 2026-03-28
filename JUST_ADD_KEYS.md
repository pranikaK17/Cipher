# 🎯 READY TO GO — Just Add API Keys

Your VCR backend is **fully automated and ready to run**. No code changes needed.

**All you need to do is:**
1. Get 6 API keys
2. Add them to `.env`
3. Run 3 commands
4. Deploy to Railway

---

## ⏱️ Timeline

- **Getting keys:** 30 min
- **Local testing:** 30 min  
- **Deploy to Railway:** 2 hours (mostly waiting)
- **Total:** ~3 hours

---

## 📋 What's Been Automated

✅ Virtual environment setup (`./scripts/full-setup.sh`)  
✅ Dependency installation (automatic)  
✅ Environment configuration (template provided)  
✅ Code import testing (automatic)  
✅ Local server startup (`./scripts/run.sh`)  
✅ Quick tests (`./scripts/test-quick.sh`)  
✅ Comprehensive test suite (`python3 test_endpoints.py`)  
✅ Pre-deployment verification (`./scripts/verify-deploy.sh`)  
✅ GitHub Actions CI/CD (auto-runs on push)  

---

## 🚀 Step-by-Step (Do This Now)

### Step 1: Get Your 6 API Keys (30 min)

| Service | URL | Get | Priority |
|---|---|---|---|
| **Grok-4** | [console.x.ai](https://console.x.ai) | xAI API key | ⭐⭐⭐ TODAY |
| **Qdrant** | [cloud.qdrant.io](https://cloud.qdrant.io) | Cluster URL + API key | ⭐⭐⭐ TODAY |
| **Consensus** | [consensus.app/home/api](https://consensus.app/home/api) | API key | ⭐⭐ (can take 24h) |
| **OpenAI** | [platform.openai.com](https://platform.openai.com) | GPT-4o API key | ⭐⭐ (fallback only) |
| **Tavily** | [tavily.com](https://tavily.com) | Search API key | ⭐⭐ (fallback only) |
| **GitHub** | [github.com/settings/tokens](https://github.com/settings/tokens) | Personal access token | ✅ (optional) |

**What to do while waiting for Consensus approval (24h):**
- Use hardcoded demo data of 10 papers
- Test everything else works
- Swap real API in when approved

### Step 2: Add Keys to .env (5 min)

```bash
cd backend
nano .env  # or: open with your editor
```

Replace these template values with your real keys:

```env
GROK_API_KEY=xai-your-key-here              # ← Replace with your xAI key
CONSENSUS_API_KEY=your-consensus-key-here  # ← Replace
OPENAI_API_KEY=sk-your-fallback-key-here   # ← Replace
TAVILY_API_KEY=tvly-your-key-here          # ← Replace
QDRANT_URL=https://your-cluster.qdrant.io  # ← Replace with Qdrant Cloud URL
QDRANT_API_KEY=your-qdrant-api-key         # ← Replace with Qdrant API key
```

Save and close (`Ctrl+X` → `Y` → `Enter` in nano)

### Step 3: Run Automated Setup (10 min)

```bash
cd backend
chmod +x scripts/*.sh
./scripts/full-setup.sh
```

This will:
- ✅ Create virtual environment
- ✅ Install all Python packages
- ✅ Test all imports
- ✅ Make helper scripts executable

### Step 4: Initialize Qdrant (5 min)

```bash
python3 setup_qdrant.py
```

Expected output:
```
✅ Collection 'vcr_claims' created!
```

### Step 5: Start the Server (Ongoing)

```bash
./scripts/run.sh
```

Expected output:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

Leave this running for testing.

### Step 6: Test Locally (New terminal, 10 min)

```bash
cd backend
./scripts/test-quick.sh
```

Expected output:
```
✅ Server is running
✅ Health check: 200 OK
✅ Stats endpoint: 200 OK
✅ /verify endpoint: 200 OK
✅ Swagger UI: 200 OK
```

Or run comprehensive tests:
```bash
python3 test_endpoints.py
```

### Step 7: Verify Pre-Deployment (5 min)

```bash
./scripts/verify-deploy.sh
```

Expected output:
```
✅ All packages available
✅ All variables configured
✅ All endpoints registered
✅ Procfile exists
VERIFICATION COMPLETE
```

### Step 8: Commit to Git

```bash
git add -A
git commit -m "VCR backend ready for deployment"
git push origin main
```

### Step 9: Deploy to Railway (2 hours)

1. Go to [railway.app](https://railway.app)
2. Create account + link GitHub
3. New Project → Deploy from GitHub
4. Select `Cipher` repository
5. Go to Variables → Raw Editor
6. Paste all 6 API keys
7. Save and deploy
8. Wait for green "Active" status
9. Copy public URL
10. Share URL with Person B

---

## 📚 Available Help Scripts

Run anytime:

```bash
# Comprehensive local tests (7 scenarios)
python3 test_endpoints.py

# Quick health check
./scripts/test-quick.sh

# Pre-deployment verification
./scripts/verify-deploy.sh

# Automated full setup (again if needed)
./scripts/full-setup.sh

# Start development server
./scripts/run.sh
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---|---|
| `command not found: python3` | Install Python 3.12+ from python.org |
| `venv not found` | Run: `./scripts/full-setup.sh` |
| `ImportError: No module` | Run: `pip install -r requirements.txt` |
| `Qdrant error` | Run: `python3 setup_qdrant.py` |
| `CORS error` | Check: Your API keys are valid in `.env` |
| `Server won't start` | Run: `python3 -m uvicorn main:app --reload` |
| `.env not found` | Copy: `cp .env.example .env` |

See [BACKEND_SETUP.md](BACKEND_SETUP.md#troubleshooting) for detailed troubleshooting.

---

## ✅ Your Checklist

```
☐ Get 6 API keys (Grok, Qdrant, Consensus, OpenAI, Tavily, GitHub optional)
☐ Copy: cp backend/.env.example backend/.env
☐ Edit: nano backend/.env (paste your 6 keys)
☐ Run: cd backend && ./scripts/full-setup.sh
☐ Run: python3 setup_qdrant.py
☐ Run: ./scripts/run.sh (start server)
☐ Run: ./scripts/test-quick.sh (new terminal)
☐ Run: ./scripts/verify-deploy.sh
☐ Run: git push origin main
☐ Deploy to Railway (railway.app)
☐ Copy Railway URL
☐ Share with Person B
```

---

## 📦 Files You Haven't Seen Yet

These are all ready to use:

```
backend/
├── scripts/
│   ├── full-setup.sh       ← Run first
│   ├── run.sh              ← Start server
│   ├── test-quick.sh       ← Quick tests
│   └── verify-deploy.sh    ← Pre-deploy check
│
└── .env.example            ← Copy & fill in keys
```

---

## 🤝 After You Deploy

1. Get Railway URL: `https://vcr-backend-xyz.up.railway.app`
2. Share with Person B
3. Person B updates extension `BACKEND_URL` to your URL
4. Together, test end-to-end:
   - Highlight text on a website
   - Badge appears in <10 seconds
   - Evidence card shows with correct JSON format
5. You're done! 🎉

---

## 🚀 You're Ready!

Everything is automated. Just get your API keys and run the scripts.

**Total time: ~3 hours (mostly waiting for deployments)**

**Next:** Read [FINAL_COMMAND_REFERENCE.md](FINAL_COMMAND_REFERENCE.md) for quick commands.

---

**Go get those API keys! 🔑→🚀**
