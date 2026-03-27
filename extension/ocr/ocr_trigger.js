// ocr/ocr_trigger.js
// Listens for messages from background.js and drives the OCR capture → verify flow.
// Injected into every page via manifest.json content_scripts.
//
// Supported messages:
//   OCR_FULL_PAGE      → capture visible viewport → /ocr → show multi-claim card
//   OCR_REGION_SELECT  → drag-select a region → /ocr → show multi-claim card
//   OCR_IMAGE          → fetch image by URL → /ocr → show multi-claim card
//   VERIFY_SELECTION   → skip OCR, directly verify selected text

chrome.runtime.onMessage.addListener(async (msg, sender, sendResponse) => {
  switch (msg.action) {
    case "OCR_FULL_PAGE":
      await _handleOCR("full_page");
      break;

    case "OCR_REGION_SELECT":
      await _handleOCR("region");
      break;

    case "OCR_IMAGE":
      await _handleOCR("image", msg.imageUrl);
      break;

    case "VERIFY_SELECTION":
      _showOCRLoading("Verifying selection…");
      const result = await _sendVerify(msg.text);
      _showOCRResults({ verdicts: [{ claim: msg.text, ...result }], mode: "selection" });
      break;
  }
});

// ── Main OCR orchestrator ─────────────────────────────────────────────
async function _handleOCR(mode, imageUrl = null) {
  _showOCRLoading(
    mode === "full_page" ? "📸 Capturing page…" :
    mode === "region"    ? "✂️ Select a region…" :
                           "🖼️ Reading image…"
  );

  try {
    let base64;
    if (mode === "full_page") {
      base64 = await window.VCR_Capture.captureFullPage();
    } else if (mode === "region") {
      _hideOCRLoading();
      base64 = await window.VCR_Capture.captureRegion();
      _showOCRLoading("🔍 Extracting text…");
    } else if (mode === "image") {
      base64 = await window.VCR_Capture.captureImageUrl(imageUrl);
    }

    _showOCRLoading("🧠 Fact-checking claims…");

    const response = await new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { action: "FETCH_OCR", image: base64, mode },
        resolve
      );
    });

    _hideOCRLoading();

    if (response.ok) {
      _showOCRResults(response.data);
    } else {
      _showOCRError("Could not process image. Try selecting text manually.");
    }
  } catch (err) {
    _hideOCRLoading();
    if (err.message === "Cancelled by user") return;
    _showOCRError("OCR failed: " + err.message);
  }
}

async function _sendVerify(text) {
  const response = await new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: "FETCH_VERIFY", text }, resolve);
  });
  return response.ok ? response.data : { stance: "Uncertain", confidence: 0, summary: "Verification failed.", sources: [], source_type: "none", manipulation_score: 0, manipulation_level: "LOW", cached: false };
}

// ── UI helpers ────────────────────────────────────────────────────────
let loadingEl = null;

function _showOCRLoading(message) {
  _hideOCRLoading();
  loadingEl = document.createElement("div");
  loadingEl.id = "vcr-ocr-loading";
  loadingEl.textContent = message;
  Object.assign(loadingEl.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    background: "#0f172a",
    color: "#f1f5f9",
    padding: "12px 20px",
    borderRadius: "12px",
    fontSize: "13px",
    fontFamily: "system-ui, sans-serif",
    zIndex: "2147483647",
    boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
    border: "1px solid #334155"
  });
  document.body.appendChild(loadingEl);
}

function _hideOCRLoading() {
  loadingEl && loadingEl.remove();
  loadingEl = null;
}

// ── Multi-claim results card ──────────────────────────────────────────
function _showOCRResults(data) {
  // Remove any existing OCR results card
  document.getElementById("vcr-ocr-results")?.remove();

  const { verdicts = [], extracted_text = "", claims_found = [] } = data;

  if (verdicts.length === 0) {
    _showOCRError("No verifiable claims found in the captured content.");
    return;
  }

  const STANCE_CONFIG = {
    Supported: { emoji: "✅", color: "#22c55e" },
    Refuted:   { emoji: "❌", color: "#ef4444" },
    Uncertain: { emoji: "⚠️", color: "#f59e0b" }
  };

  const claimsHTML = verdicts.map((v, i) => {
    const cfg = STANCE_CONFIG[v.stance] || STANCE_CONFIG.Uncertain;
    const barPct = Math.round((v.manipulation_score || 0) * 100);
    const barColor = barPct >= 70 ? "#ef4444" : barPct >= 40 ? "#f59e0b" : "#22c55e";
    return `
      <div style="border:1px solid ${cfg.color};border-radius:8px;padding:12px;margin-bottom:10px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
          <span style="font-size:16px">${cfg.emoji}</span>
          <span style="font-size:12px;color:#94a3b8;flex:1">${(v.claim || "").substring(0, 80)}${(v.claim || "").length > 80 ? "…" : ""}</span>
          <span style="font-size:11px;color:${cfg.color};font-weight:700">${v.stance}</span>
        </div>
        <p style="margin:0 0 6px;font-size:12px;color:#cbd5e1">${v.summary || ""}</p>
        <div style="background:#1e293b;border-radius:4px;height:4px">
          <div style="background:${barColor};width:${barPct}%;height:4px;border-radius:4px"></div>
        </div>
        <div style="font-size:10px;color:#64748b;margin-top:4px">Manipulation: ${barPct}% · Confidence: ${Math.round((v.confidence||0)*100)}%${v.cached ? " · ⚡ cached" : ""}</div>
      </div>
    `;
  }).join("");

  const card = document.createElement("div");
  card.id = "vcr-ocr-results";
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <span style="font-weight:700;font-size:14px">🛡️ VCR OCR Results</span>
      <button id="vcr-ocr-close" style="background:none;border:none;cursor:pointer;font-size:16px;color:#94a3b8">✕</button>
    </div>
    <div style="font-size:11px;color:#64748b;margin-bottom:10px">${verdicts.length} claim${verdicts.length !== 1 ? "s" : ""} found and verified</div>
    ${claimsHTML}
  `;

  Object.assign(card.style, {
    position: "fixed",
    top: "24px",
    right: "24px",
    width: "360px",
    maxHeight: "80vh",
    overflowY: "auto",
    background: "#0f172a",
    border: "2px solid #6366f1",
    borderRadius: "14px",
    padding: "16px",
    zIndex: "2147483647",
    boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
    fontFamily: "system-ui, sans-serif",
    color: "#f1f5f9"
  });

  document.body.appendChild(card);
  document.getElementById("vcr-ocr-close").addEventListener("click", () => card.remove());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") card.remove(); }, { once: true });
}

function _showOCRError(message) {
  const el = document.createElement("div");
  el.textContent = "⚠️ " + message;
  Object.assign(el.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    background: "#450a0a",
    color: "#fca5a5",
    padding: "12px 20px",
    borderRadius: "10px",
    fontSize: "13px",
    fontFamily: "system-ui, sans-serif",
    zIndex: "2147483647"
  });
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 5000);
}
