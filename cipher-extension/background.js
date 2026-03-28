// background.js - Cipher Background Service
const BACKEND = 'http://localhost:8000';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'verify_claim') {
        console.log('[Background] Verifying:', request.text);
        
        fetch(`${BACKEND}/verify`, {
            method: 'POST',
            mode: 'cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: request.text })
        })
        .then(response => {
            if (!response.ok) throw new Error(`Backend error (${response.status})`);
            return response.json();
        })
        .then(data => sendResponse({ success: true, verdict: data }))
        .catch(err => {
            console.error('[Background] Fetch Error:', err);
            sendResponse({ success: false, error: "Connection to backend failed. Ensure it's running." });
        });

        return true; 
    }
});
