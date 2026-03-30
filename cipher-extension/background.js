const DEFAULT_BACKEND = 'http://127.0.0.1:8000';

function normalizeBackendUrl(url) {
  const value = (url || '').trim().replace(/\/$/, '');
  return value || DEFAULT_BACKEND;
}

function getBackendUrl() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['backendUrl'], (result) => {
      resolve(normalizeBackendUrl(result.backendUrl));
    });
  });
}

function jsonError(status, body) {
  const snippet = typeof body === 'string' ? body.slice(0, 250) : '';
  return `HTTP ${status}${snippet ? `: ${snippet}` : ''}`;
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "verify-image-cipher",
        title: "Verify Image with Cipher",
        contexts: ["image"]
    });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === "verify-image-cipher" && info.srcUrl) {
        // We'll pass the URL to the content script which will fetch and b64 it
        chrome.tabs.sendMessage(tab.id, { action: 'VERIFY_IMAGE_URL', url: info.srcUrl });
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'SET_BACKEND_URL') {
        const backendUrl = normalizeBackendUrl(request.url);
        chrome.storage.sync.set({ backendUrl }, () => {
            if (chrome.runtime.lastError) {
                sendResponse({ success: false, error: chrome.runtime.lastError.message });
                return;
            }
            sendResponse({ success: true, backendUrl });
        });
        return true;
    }

    if (request.action === 'CAPTURE_VISIBLE_TAB') {
        chrome.tabs.captureVisibleTab(null, { format: 'png' }, (dataUrl) => {
            // Remove the 'data:image/png;base64,' part
            const base64 = dataUrl.split(',')[1];
            sendResponse({ success: true, image: base64 });
        });
        return true; 
    }

    if (request.action === 'verify_claim') {
        getBackendUrl()
            .then((backend) => fetch(`${backend}/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: request.text })
            }))
            .then(async (response) => {
                if (!response.ok) {
                    const body = await response.text();
                    throw new Error(jsonError(response.status, body));
                }
                return response.json();
            })
            .then(data => sendResponse({ success: true, verdict: data }))
            .catch(err => {
                console.error('Error verifying claim:', err);
                sendResponse({ success: false, error: err.message });
            });

        return true; 
    }

    if (request.action === 'verify_ocr') {
        getBackendUrl()
            .then((backend) => fetch(`${backend}/ocr`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: request.image })
            }))
            .then(async (response) => {
                if (!response.ok) {
                    const body = await response.text();
                    throw new Error(jsonError(response.status, body));
                }
                return response.json();
            })
            .then(data => sendResponse({ success: true, result: data }))
            .catch(err => {
                console.error('Error in OCR verify:', err);
                sendResponse({ success: false, error: err.message });
            });
        return true;
    }
});
