// ocr/capture.js
// Handles three capture modes:
//   1. captureFullPage()  — screenshots the entire visible viewport
//   2. captureRegion()    — lets user drag-select a region, crops the screenshot
//   3. captureImageUrl()  — fetches a remote image URL and converts to base64
//
// All return a base64-encoded PNG string ready to POST to /ocr.
//
// Depends on html2canvas (loaded via manifest.json web_accessible_resources).

// ── Full page capture ─────────────────────────────────────────────────
async function captureFullPage() {
  return new Promise((resolve, reject) => {
    // Use Chrome's built-in tab capture API via the background service worker
    chrome.runtime.sendMessage({ action: "CAPTURE_TAB" }, (response) => {
      if (response && response.dataUrl) {
        // Strip the data:image/png;base64, prefix
        resolve(response.dataUrl.split(",")[1]);
      } else {
        reject(new Error("Tab capture failed"));
      }
    });
  });
}

// ── Region select capture ─────────────────────────────────────────────
function captureRegion() {
  return new Promise((resolve, reject) => {
    // Overlay a semi-transparent drag-select layer over the page
    const overlay = document.createElement("div");
    overlay.id = "vcr-region-overlay";
    Object.assign(overlay.style, {
      position: "fixed",
      top: 0, left: 0,
      width: "100vw",
      height: "100vh",
      background: "rgba(0,0,0,0.35)",
      zIndex: "2147483646",
      cursor: "crosshair"
    });

    const hint = document.createElement("div");
    hint.textContent = "🛡️ VCR: Drag to select region. Press Esc to cancel.";
    Object.assign(hint.style, {
      position: "fixed",
      top: "12px",
      left: "50%",
      transform: "translateX(-50%)",
      background: "#0f172a",
      color: "#f1f5f9",
      padding: "8px 16px",
      borderRadius: "8px",
      fontSize: "13px",
      fontFamily: "system-ui, sans-serif",
      zIndex: "2147483647"
    });

    document.body.appendChild(overlay);
    document.body.appendChild(hint);

    let startX, startY, selBox;

    function cancel() {
      overlay.remove();
      hint.remove();
      selBox && selBox.remove();
      reject(new Error("Cancelled by user"));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cancel();
    }, { once: true });

    overlay.addEventListener("mousedown", (e) => {
      startX = e.clientX;
      startY = e.clientY;

      selBox = document.createElement("div");
      Object.assign(selBox.style, {
        position: "fixed",
        border: "2px dashed #6366f1",
        background: "rgba(99,102,241,0.1)",
        zIndex: "2147483647",
        pointerEvents: "none"
      });
      document.body.appendChild(selBox);

      function onMove(e) {
        const x = Math.min(e.clientX, startX);
        const y = Math.min(e.clientY, startY);
        const w = Math.abs(e.clientX - startX);
        const h = Math.abs(e.clientY - startY);
        Object.assign(selBox.style, {
          left: x + "px", top: y + "px",
          width: w + "px", height: h + "px"
        });
      }

      async function onUp(e) {
        overlay.removeEventListener("mousemove", onMove);
        const rect = {
          x: Math.min(e.clientX, startX),
          y: Math.min(e.clientY, startY),
          w: Math.abs(e.clientX - startX),
          h: Math.abs(e.clientY - startY)
        };

        overlay.remove();
        hint.remove();
        selBox.remove();

        if (rect.w < 20 || rect.h < 20) {
          reject(new Error("Selection too small"));
          return;
        }

        try {
          // Capture full tab, then crop to selection
          const fullB64 = await captureFullPage();
          const cropped = await cropBase64Image(fullB64, rect);
          resolve(cropped);
        } catch (err) {
          reject(err);
        }
      }

      overlay.addEventListener("mousemove", onMove);
      overlay.addEventListener("mouseup", onUp, { once: true });
    });
  });
}

// ── Image URL capture ─────────────────────────────────────────────────
async function captureImageUrl(url) {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// ── Crop helper ───────────────────────────────────────────────────────
function cropBase64Image(base64, { x, y, w, h }) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
      resolve(canvas.toDataURL("image/png").split(",")[1]);
    };
    img.src = "data:image/png;base64," + base64;
  });
}

// Export for use in ocr_trigger.js
window.VCR_Capture = { captureFullPage, captureRegion, captureImageUrl };
