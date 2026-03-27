# ⚡ VCR Quick Setup — From Zero to Demo

## Prerequisites (get these before the hackathon)

- [ ] Grok API key — [console.x.ai](https://console.x.ai) (starts with `xai-`)
- [ ] Consensus API key — [consensus.app/home/api](https://consensus.app/home/api) ⚠️ can take 24h to approve — **do this first**
- [ ] OpenAI API key — [platform.openai.com](https://platform.openai.com) — add $5 credit
- [ ] Tavily API key — [tavily.com](https://tavily.com) — free tier
- [ ] Qdrant Cloud cluster — [cloud.qdrant.io](https://cloud.qdrant.io) — free tier, no card
- [ ] Railway account — [railway.app](https://railway.app)

---

## Step 1 — Clone & configure

```bash
git clone https://github.com/YOUR_USERNAME/viral-claim-radar
cd viral-claim-radar/backend
cp .env.example .env
# Fill in all keys in .env
```

## Step 2 — Backend local run

```bash
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python setup_qdrant.py    # one-time: creates Qdrant collection
uvicorn main:app --reload
# → http://localhost:8000/docs
```

Test it:
```bash
curl -X POST http://localhost:8000/verify \
  -H "Content-Type: application/json" \
  -d '{"text": "Vaccines cause autism."}'
```

Test OCR endpoint:
```bash
# Encode any image to base64 and POST it
base64 -i screenshot.png | xargs -I{} curl -X POST http://localhost:8000/ocr \
  -H "Content-Type: application/json" \
  -d '{"image": "{}", "mode": "full_page"}'
```

## Step 3 — Load the Chrome extension

1. Open `chrome://extensions`
2. Enable **Developer Mode** (top right)
3. Click **Load Unpacked**
4. Select the `extension/` folder
5. Pin the 🛡️ VCR icon to the toolbar

**Keyboard shortcuts (active immediately):**
- `Ctrl+Shift+V` — open popup
- `Ctrl+Shift+O` — scan full page (OCR)
- `Ctrl+Shift+R` — select region (OCR)
- Right-click any image → **VCR: Fact-check this image**

## Step 4 — Deploy backend to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

cd backend
railway init    # link to your Railway project
railway up      # deploy

# Copy the generated URL (e.g. https://vcr-backend-production.up.railway.app)
```

Then update these two files with your Railway URL:
- `extension/background.js` → `const BACKEND = "https://..."`
- `extension/popup.js`      → `const BACKEND = "https://..."`
- `dashboard/.env.local`    → `NEXT_PUBLIC_BACKEND_URL=https://...`

Reload the extension in `chrome://extensions`.

## Step 5 — Add Railway environment variables

In the Railway dashboard → your service → Variables → add all keys from `.env.example`.

## Step 6 — (Optional) Dashboard

```bash
cd dashboard
npm install
cp .env.local.example .env.local  # fill in Railway URL
npm run dev   # → http://localhost:3000
```

---

## 2-Minute Demo Script

1. Open BBC News or Reuters
2. Highlight a health claim (e.g. "Vitamin C prevents colds")  
   → 🎓 badge appears → click → Evidence Card with Consensus DOI links
3. Highlight same claim again  
   → ⚡ cached — instant
4. Press `Ctrl+Shift+O`  
   → Page scanned → multi-claim OCR results card appears
5. Right-click any image with text  
   → "VCR: Fact-check this image" → image OCR results

---

## The One-Liner for Judges

> *"VCR is the only tool that routes your claim to the right evidence source automatically — peer-reviewed science for health claims, real-time social data for news — and works on any text, image, or screenshot on any website."*
