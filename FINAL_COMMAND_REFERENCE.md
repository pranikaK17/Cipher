# ⚡ Final Command Reference — Just Copy & Paste

All the commands you need. Copy, paste, run.

---

## 🚀 One-Command Setup

Run this first:
```bash
cd backend && chmod +x scripts/*.sh && ./scripts/full-setup.sh
```

Then follow the prompts. That's it.

---

## 📝 Quick Command Map

| Task | Command |
|---|---|
| **Setup** | `./scripts/full-setup.sh` |
| **Start Server** | `./scripts/run.sh` |
| **Quick Test** | `./scripts/test-quick.sh` |
| **Full Tests** | `python3 test_endpoints.py` |
| **Verify Deploy** | `./scripts/verify-deploy.sh` |
| **Initialize Qdrant** | `python3 setup_qdrant.py` |
| **Push to GitHub** | `git add -A && git commit -m "Ready" && git push` |

---

## 🔧 Individual Commands (If You Need Them)

### Setup Virtual Environment
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Mac/Linux
# or: venv\Scripts\activate  # Windows
```

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Create .env
```bash
cp .env.example .env
# Then edit .env with your API keys
```

### Test Imports
```bash
python3 -c "from main import app; print('✅ OK')"
```

### Start Server
```bash
uvicorn main:app --reload
# or use our script: ./scripts/run.sh
```

### Test Health
```bash
curl http://localhost:8000/
```

### Test /verify
```bash
curl -X POST http://localhost:8000/verify \
  -H 'Content-Type: application/json' \
  -d '{"text": "The sky is blue."}'
```

### Test /tone
```bash
curl -X POST http://localhost:8000/tone \
  -H 'Content-Type: application/json' \
  -d '{"text": "URGENT!!! TRUTH!!!"}'
```

### Test /stats
```bash
curl http://localhost:8000/stats
```

### View API Docs
```bash
open http://localhost:8000/docs
# or: curl http://localhost:8000/docs
```

### Initialize Qdrant
```bash
python3 setup_qdrant.py
```

### Run Full Test Suite
```bash
python3 test_endpoints.py
```

### Pre-Deployment Check
```bash
./scripts/verify-deploy.sh
```

---

## 🐙 Git Commands

```bash
# Stage all changes
git add -A

# Commit
git commit -m "VCR backend ready for deployment"

# Push
git push origin main

# Check status
git status

# View last commit
git log --oneline -1
```

---

## 🚢 Railway Deployment

1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Select `Cipher` repo
4. Wait for build
5. Add variables (Railway Dashboard → Variables)
6. Get URL from: Settings → Networking → Domains

---

## 📊 Testing Sequence

Run in order:

```bash
# 1. Check imports
python3 -c "from main import app; print('✅')"

# 2. Start server (leave running)
./scripts/run.sh

# 3. In new terminal, quick test
./scripts/test-quick.sh

# 4. Full test suite
python3 test_endpoints.py

# 5. Pre-deployment check
./scripts/verify-deploy.sh
```

---

## 🔑 Environment Variables Needed

```bash
# In .env file:
GROK_API_KEY=xai-...
CONSENSUS_API_KEY=...
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...
QDRANT_URL=https://...
QDRANT_API_KEY=...
QDRANT_COLLECTION=vcr_claims
```

---

## 💾 Saving Your Work

```bash
# After making changes
git add -A
git commit -m "Your message"
git push origin main
```

---

## 🎯 Most Common Workflows

### First Time Setup
```bash
cd backend
./scripts/full-setup.sh
python3 setup_qdrant.py
./scripts/run.sh
# In new terminal:
./scripts/test-quick.sh
```

### Daily Development
```bash
cd backend
source venv/bin/activate  # or: venv\Scripts\activate
./scripts/run.sh
```

### Before Deployment
```bash
cd backend
git add -A
git commit -m "Final version"
git push origin main
./scripts/verify-deploy.sh
# Then go to railway.app to deploy
```

### Troubleshooting
```bash
# Reinstall everything
cd backend
rm -rf venv
./scripts/full-setup.sh

# Quick health check
./scripts/test-quick.sh

# Full diagnostics
./scripts/verify-deploy.sh
python3 test_endpoints.py
```

---

## ✅ Checklists

### Before Deploying
```bash
./scripts/verify-deploy.sh    # ← All checks pass?
python3 test_endpoints.py      # ← Tests pass?
git status                     # ← Everything committed?
git log --oneline -1           # ← Latest commit?
```

### When Issues Arise
```bash
git status                     # What changed?
git diff                       # Details
git log -1 -p                  # Last commit details
cat .env | grep GROK           # Check keys are set
curl http://localhost:8000/    # Server running?
```

---

## 📞 If You Get Stuck

1. Run: `./scripts/verify-deploy.sh`
2. Read error message carefully
3. Check: [BACKEND_SETUP.md](BACKEND_SETUP.md#troubleshooting)
4. Try: Reinstalling everything with `./scripts/full-setup.sh`

---

## 🚀 That's It!

Copy any command above, paste it in your terminal, hit Enter. Done.

**Most common:** Just run `./scripts/full-setup.sh` first. That's it.

---

**Print this page. Reference it while you work. You've got this! 🎉**
