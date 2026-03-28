// background.js - Cipher Background Service
const BACKEND = 'http://127.0.0.1:8000';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'verify_claim') {
        console.log('[Background] Verifying:', request.text);
        
        fetch(`${BACKEND}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: request.text })
        })
        .then(response => {
            if (!response.ok) throw new Error('Backend error');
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
