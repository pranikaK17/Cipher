// popup.js — fetches /stats from backend and updates the popup UI

const BACKEND = "https://YOUR-RAILWAY-URL.up.railway.app"; // ← update after deploy

async function loadStats() {
  const dot        = document.getElementById("dot");
  const statusText = document.getElementById("status-text");
  const totalEl    = document.getElementById("total-claims");
  const cacheEl    = document.getElementById("cache-status");

  try {
    const res  = await fetch(`${BACKEND}/stats`, { signal: AbortSignal.timeout(5000) });
    const data = await res.json();

    dot.style.background = "#22c55e";
    statusText.textContent = "Backend live";
    totalEl.textContent = data.total_claims_verified?.toLocaleString() ?? "0";
    cacheEl.textContent = data.cache_active ? "Active" : "Off";
    cacheEl.style.color = data.cache_active ? "#22c55e" : "#ef4444";
  } catch {
    dot.style.background = "#ef4444";
    statusText.textContent = "Backend unreachable";
    totalEl.textContent = "—";
    cacheEl.textContent = "—";
  }
}

loadStats();
