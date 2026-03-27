// content.js — Viral Claim Radar
// Handles text-selection fact-checking (the original highlight flow).
// OCR flows are handled by ocr/ocr_trigger.js (also injected).
// All fetch calls go through background.js to avoid CSP issues.

const SOURCE_ICON = { academic_papers: "🎓", web_search: "🌐" };

const STANCE_CONFIG = {
  Supported: { emoji: "✅", color: "#22c55e", label: "Supported" },
  Refuted:   { emoji: "❌", color: "#ef4444", label: "Refuted"   },
  Uncertain: { emoji: "⚠️", color: "#f59e0b", label: "Uncertain" }
};

let badge = null;
let card  = null;

// ── Source rendering ───────────────────────────────────────────────────
function renderSources(sources, sourceType) {
  if (!sources || sources.length === 0) return "<li>No sources available.</li>";

  if (sourceType === "academic_papers") {
    return sources.map(s =>
      `<li>🎓 <a href="${s.doi}" target="_blank" style="color:#818cf8">${(s.title || "").substring(0, 60)}…</a>
       <span style="color:#64748b;font-size:11px"> · ${s.citations} citations</span></li>`
    ).join("");
  }

  return sources.map(s =>
    `<li>🌐 <a href="${s.url}" target="_blank" style="color:#818cf8">${(s.url || "").substring(0, 55)}…</a></li>`
  ).join("");
}

// ── Evidence card ──────────────────────────────────────────────────────
function showCard(verdict, anchorRect) {
  removeCard();

  const cfg     = STANCE_CONFIG[verdict.stance] || STANCE_CONFIG.Uncertain;
  const barPct  = Math.round((verdict.manipulation_score || 0) * 100);
  const barColor = barPct >= 70 ? "#ef4444" : barPct >= 40 ? "#f59e0b" : "#22c55e";
  const sourceIcon = SOURCE_ICON[verdict.source_type] || "🌐";
  const cachedTag  = verdict.cached ? ' <span style="font-size:11px;color:#6366f1">⚡ cached</span>' : "";

  card = document.createElement("div");
  card.id = "vcr-card";
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <span style="font-weight:700;font-size:14px">${cfg.emoji} ${cfg.label}${cachedTag}</span>
      <button id="vcr-close" style="background:none;border:none;cursor:pointer;font-size:16px;color:#94a3b8">✕</button>
    </div>
    <p style="margin:0 0 10px;font-size:13px;color:#e2e8f0">${verdict.summary}</p>
    <div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-bottom:3px">
        <span>Manipulation meter</span><span>${barPct}%</span>
      </div>
      <div style="background:#1e293b;border-radius:4px;height:6px">
        <div style="background:${barColor};width:${barPct}%;height:6px;border-radius:4px;transition:width .4s"></div>
      </div>
    </div>
    <div style="font-size:11px;color:#94a3b8;margin-bottom:6px">
      ${sourceIcon} Sources (${verdict.source_type === "academic_papers" ? "peer-reviewed" : "web"})
    </div>
    <ul style="margin:0;padding-left:16px;font-size:12px;color:#cbd5e1;line-height:1.8">
      ${renderSources(verdict.sources, verdict.source_type)}
    </ul>
    <div style="margin-top:10px;font-size:11px;color:#64748b;text-align:right">
      Confidence: ${Math.round((verdict.confidence || 0) * 100)}%
    </div>
  `;

  Object.assign(card.style, {
    position:   "fixed",
    top:        `${Math.min(anchorRect.bottom + 8, window.innerHeight - 340)}px`,
    left:       `${Math.min(anchorRect.left, window.innerWidth - 360)}px`,
    width:      "340px",
    background: "#0f172a",
    border:     `2px solid ${cfg.color}`,
    borderRadius: "12px",
    padding:    "16px",
    zIndex:     "2147483647",
    boxShadow:  "0 8px 32px rgba(0,0,0,0.5)",
    fontFamily: "system-ui, sans-serif",
    color:      "#f1f5f9"
  });

  document.body.appendChild(card);
  document.getElementById("vcr-close").addEventListener("click", removeCard);
}

// ── Badge ──────────────────────────────────────────────────────────────
function showBadge(stance, rect) {
  removeBadge();
  const cfg = STANCE_CONFIG[stance] || STANCE_CONFIG.Uncertain;

  badge = document.createElement("div");
  badge.id = "vcr-badge";
  badge.textContent = `${cfg.emoji} VCR`;
  Object.assign(badge.style, {
    position:   "fixed",
    top:        `${rect.top - 36}px`,
    left:       `${rect.left}px`,
    background: cfg.color,
    color:      "#fff",
    padding:    "4px 10px",
    borderRadius: "20px",
    fontSize:   "12px",
    fontWeight: "700",
    cursor:     "pointer",
    zIndex:     "2147483647",
    boxShadow:  "0 2px 8px rgba(0,0,0,0.3)",
    fontFamily: "system-ui, sans-serif"
  });
  document.body.appendChild(badge);
  return badge;
}

function removeBadge() { badge && badge.remove(); badge = null; }
function removeCard()  { card  && card.remove();  card  = null; }

// ── Main selection handler ─────────────────────────────────────────────
document.addEventListener("mouseup", async (e) => {
  const sel  = window.getSelection();
  const text = sel ? sel.toString().trim() : "";

  if (!text || text.length < 15) { removeBadge(); return; }

  const range = sel.getRangeAt(0);
  const rect  = range.getBoundingClientRect();

  const loadingBadge = showBadge("Uncertain", rect);
  loadingBadge.textContent = "⏳ Checking…";

  try {
    // Route through background service worker to avoid CSP
    const response = await new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { action: "FETCH_VERIFY", text: text.substring(0, 800) },
        resolve
      );
    });

    removeBadge();

    if (response && response.ok) {
      const verdict = response.data;
      const b = showBadge(verdict.stance, rect);
      b.addEventListener("click", () => showCard(verdict, rect));
    } else {
      const b = showBadge("Uncertain", rect);
      b.textContent = "⚠️ Check failed";
    }
  } catch (err) {
    removeBadge();
    const b = showBadge("Uncertain", rect);
    b.textContent = "⚠️ Check failed";
    console.error("[VCR] verify error:", err);
  }
});

// Close on Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { removeCard(); removeBadge(); }
});
