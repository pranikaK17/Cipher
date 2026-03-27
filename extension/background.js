// background.js — Service Worker (Manifest v3)
// Handles:
//   1. Keyboard command: Ctrl+Shift+O / Cmd+Shift+O → full page OCR
//   2. Context menu: right-click image → "VCR: Fact-check this image"
//   3. Context menu: right-click selection → "VCR: Fact-check selection"

const BACKEND = "https://YOUR-RAILWAY-URL.up.railway.app"; // ← update after deploy

// ── Install: create context menus ────────────────────────────────────
chrome.runtime.onInstalled.addListener(() => {
  // Right-click on an image
  chrome.contextMenus.create({
    id: "vcr-image-ocr",
    title: "🛡️ VCR: Fact-check this image",
    contexts: ["image"]
  });

  // Right-click on selected text
  chrome.contextMenus.create({
    id: "vcr-selection-verify",
    title: "🛡️ VCR: Fact-check selection",
    contexts: ["selection"]
  });
});

// ── Context menu click handler ────────────────────────────────────────
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "vcr-image-ocr") {
    // Fetch image, convert to base64, send to /ocr
    chrome.tabs.sendMessage(tab.id, {
      action: "OCR_IMAGE",
      imageUrl: info.srcUrl
    });
  }

  if (info.menuItemId === "vcr-selection-verify") {
    chrome.tabs.sendMessage(tab.id, {
      action: "VERIFY_SELECTION",
      text: info.selectionText
    });
  }
});

// ── Keyboard command handler ──────────────────────────────────────────
chrome.commands.onCommand.addListener((command) => {
  if (command === "vcr-ocr-page") {
    // Tell content script to capture the visible page
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "OCR_FULL_PAGE" });
      }
    });
  }

  if (command === "vcr-ocr-region") {
    // Tell content script to enter region-select mode
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "OCR_REGION_SELECT" });
      }
    });
  }
});

// ── Message relay: content script → backend ───────────────────────────
// Content scripts can't always reach the backend directly due to CSP.
// They send messages here and the service worker forwards them.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "FETCH_VERIFY") {
    fetch(`${BACKEND}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: msg.text })
    })
      .then(r => r.json())
      .then(data => sendResponse({ ok: true, data }))
      .catch(err => sendResponse({ ok: false, error: err.message }));
    return true; // keep channel open for async response
  }

  if (msg.action === "FETCH_OCR") {
    fetch(`${BACKEND}/ocr`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: msg.image, mode: msg.mode || "full_page" })
    })
      .then(r => r.json())
      .then(data => sendResponse({ ok: true, data }))
      .catch(err => sendResponse({ ok: false, error: err.message }));
    return true;
  }
});
