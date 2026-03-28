// background.js - Cipher Background Service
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

    if (request.action === 'verify_claim') {
        console.log('[Background] Verifying:', request.text);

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
                console.error('[Background] Error:', err);
                sendResponse({ success: false, error: err.message });
            });

        return true; // Keep message channel open for async response
    }
});
