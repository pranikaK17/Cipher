# ✅ VCR Backend — Final Deployment Checklist

Use this checklist right before deploying to Railway.

---

## Pre-Deployment (Local Testing)

### Environment Setup
- [ ] Virtual environment created: `ls -d venv/`
- [ ] Dependencies installed: `pip list | grep fastapi`
- [ ] `.env` file exists: `ls -la .env`
- [ ] All required API keys in `.env`:
  - [ ] `GROK_API_KEY` (not template value)
  - [ ] `CONSENSUS_API_KEY` (not template value)
  - [ ] `OPENAI_API_KEY` (not template value)
  - [ ] `TAVILY_API_KEY` (not template value)
  - [ ] `QDRANT_URL` (not template value)
  - [ ] `QDRANT_API_KEY` (not template value)

### Code Quality
- [ ] No syntax errors: `python3 -m py_compile main.py routers/*.py services/*.py`
- [ ] All imports work: `python3 -c "from main import app"`
- [ ] FastAPI app loads: `python3 -c "from main import app; print(app.routes)"`

### Testing
- [ ] Import tests pass: `python3 test_endpoints.py` (first 2 tests)
- [ ] Server starts: `./scripts/run.sh` (let it start, then Ctrl+C)
- [ ] Quick health check: `./scripts/test-quick.sh`

### Endpoint Verification (with server running)
- [ ] `GET /` returns 200: `curl http://localhost:8000/`
- [ ] `GET /stats` returns 200: `curl http://localhost:8000/stats`
- [ ] `POST /verify` responds: `curl -X POST http://localhost:8000/verify -H "Content-Type: application/json" -d '{"text": "hello"}'`
- [ ] `POST /tone` responds: `curl -X POST http://localhost:8000/tone -H "Content-Type: application/json" -d '{"text": "hello"}'`
- [ ] Swagger docs available: `curl http://localhost:8000/docs | grep swagger`

### Dependencies
- [ ] `requirements.txt` updated: `cat requirements.txt | wc -l` (should be 11+ lines)
- [ ] All required packages present:
  - [ ] `fastapi`
  - [ ] `uvicorn`
  - [ ] `openai`
  - [ ] `qdrant-client`
  - [ ] `tavily-python`
  - [ ] `python-dotenv`
  - [ ] `pydantic`

### Deployment Configuration
- [ ] `Procfile` exists: `cat Procfile`
- [ ] Procfile content correct: should be `web: uvicorn main:app --host 0.0.0.0 --port $PORT`
- [ ] `.gitignore` contains `.env`: `grep ".env" .gitignore`
- [ ] `.gitignore` contains `venv/`: `grep "venv/" .gitignore`

### GitHub Preparation
- [ ] Git initialized: `git status` (should show repo)
- [ ] `.env` not staged: `git status | grep -v ".env"`
- [ ] All code committed: `git status` (should say "working tree clean")
- [ ] Commits pushed: `git log -1 --oneline`

### Scripts
- [ ] All scripts executable:
  - [ ] `ls -l scripts/run.sh | grep x`
  - [ ] `ls -l scripts/test-quick.sh | grep x`
  - [ ] `ls -l scripts/verify-deploy.sh | grep x`
  - [ ] `ls -l scripts/full-setup.sh | grep x`
- [ ] `./scripts/verify-deploy.sh` passes all checks

---

## Railway Deployment

### Create Railway Project
- [ ] Railway account created: [railway.app](https://railway.app)
- [ ] GitHub connected to Railway
- [ ] New Project started
- [ ] Repository selected: `Cipher`
- [ ] Deployment started

### Configure Environment Variables
In Railway dashboard → Variables → Raw Editor, paste:

```
GROK_API_KEY=xai-your-key-here
CONSENSUS_API_KEY=your-key-here
OPENAI_API_KEY=sk-your-key-here
TAVILY_API_KEY=tvly-your-key-here
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-key-here
QDRANT_COLLECTION=vcr_claims
```

- [ ] All 7 variables set
- [ ] No template values (e.g., "your-key-here")
- [ ] Variables saved

### Deployment Status
- [ ] Deployment started
- [ ] Build in progress or completed
- [ ] No build errors
- [ ] Service status: "Active" (green)
- [ ] Logs show: "Application startup complete"

### Verify Live Deployment
- [ ] Domain generated: Copy URL from Settings → Networking
- [ ] Health check passes: `curl https://YOUR-RAILROAD-URL/`
- [ ] Stats endpoint: `curl https://YOUR-RAILROAD-URL/stats`
- [ ] Docs available: `curl https://YOUR-RAILROAD-URL/docs | grep swagger`

### Final Verification
- [ ] Live endpoint responds with correct JSON
- [ ] No CORS errors in logs
- [ ] No timeout errors (25s limit)

---

## Post-Deployment

### Share with Person B
- [ ] URL copied: `https://your-railway-url.up.railway.app`
- [ ] URL shared with Person B
- [ ] Person B acknowledged receipt
- [ ] Person B updates extension `BACKEND_URL`
- [ ] JSON contract discussed and agreed (see [API_CONTRACT.md](../API_CONTRACT.md))

### End-to-End Testing
- [ ] Person B highlights text on a website
- [ ] Badge appears within 10 seconds
- [ ] Evidence card opens with correct JSON format
- [ ] Scientific claims show 🎓 icon + DOI links
- [ ] General claims show 🌐 icon + URLs

### Monitor
- [ ] Railway dashboard open and monitored
- [ ] Logs checked for errors
- [ ] Response times reasonable (<30s)
- [ ] Cache hit rate monitoring

---

## Quick Command Reference

```bash
# Setup
./scripts/full-setup.sh

# Development
source venv/bin/activate
./scripts/run.sh               # Start server
./scripts/test-quick.sh        # Quick tests
./scripts/verify-deploy.sh     # Pre-deploy check
python3 test_endpoints.py      # Full test suite

# Git
git add -A
git commit -m "VCR backend ready for deployment"
git push origin main

# Verify
curl http://localhost:8000/
curl https://YOUR-RAILWAY-URL/
```

---

## 🚨 If Something Goes Wrong

| Issue | Solution |
|---|---|
| `ImportError` | Check: `pip install -r requirements.txt` |
| `ModuleNotFoundError` | Activate venv: `source venv/bin/activate` |
| Cannot connect to Qdrant | Check: `QDRANT_URL` and `QDRANT_API_KEY` in .env |
| Grok API fails | Check: `GROK_API_KEY` starts with `xai-` |
| Build fails on Railway | Check: All packages in `requirements.txt` |
| 403/CORS error | Check: All required API keys are valid |

---

## ✅ Ready to Deploy?

Before clicking "Deploy on Railway":

1. [ ] Run: `./scripts/verify-deploy.sh` ← All checks pass?
2. [ ] Run: `python3 test_endpoints.py` ← Tests pass locally?
3. [ ] Run: `git push origin main` ← Code pushed?
4. [ ] Verify: All 7 environment variables set on Railway

**If all checks pass → DEPLOY** 🚀

---

## After Deployment

```
✅ Backend live on Railway
✅ API keys configured
✅ Qdrant connected
✅ Person B can integrate extension
✅ Ready for 24-hour demo
```

**Next:** Person B integrates the extension. Sync together at sync point 3 (H6).

---

**Print this page or bookmark it. You'll need it!**
