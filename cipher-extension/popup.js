// ============================================
// CIPHER — POPUP LOGIC
// ============================================

// Cross-browser compatibility: Firefox uses `browser`, Chrome uses `chrome`
if (typeof browser !== 'undefined' && typeof chrome === 'undefined') {
  globalThis.chrome = browser;
} else if (typeof browser !== 'undefined') {
  chrome.storage = chrome.storage || browser.storage;
  chrome.runtime = chrome.runtime || browser.runtime;
}

document.addEventListener('DOMContentLoaded', async () => {
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');
  const claimText = document.getElementById('claimText');
  const verdictBox = document.getElementById('verdictBox');
  const summaryText = document.getElementById('summaryText');
  const manipulationFill = document.getElementById('manipulationFill');
  const manipulationLabel = document.getElementById('manipulationLabel');
  const evidencePanel = document.getElementById('evidencePanel');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');
  const themeToggle = document.getElementById('themeToggle');

  // Theme Logic
  let currentTheme = 'light';
  
  async function initTheme() {
    const data = await chrome.storage.local.get('cipher_theme');
    currentTheme = data.cipher_theme || 'light';
    applyTheme();
  }

  function applyTheme() {
    document.body.classList.remove('cipher-theme-light', 'cipher-theme-dark');
    document.body.classList.add(`cipher-theme-${currentTheme}`);
    themeToggle.textContent = currentTheme === 'light' ? '🌙' : '☀️';
  }

  themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    chrome.storage.local.set({ 'cipher_theme': currentTheme });
    applyTheme();
  });

  initTheme();

  // Tab Switching Logic
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });

  // Copy to Clipboard
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (claimText.value) {
        navigator.clipboard.writeText(claimText.value);
        const originalText = copyBtn.innerText;
        copyBtn.innerText = 'COPIED';
        setTimeout(() => copyBtn.innerText = originalText, 2000);
      }
    });
  }

  // Clear Data
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      claimText.value = '';
      verdictBox.textContent = 'NO ACTIVE SESSION';
      verdictBox.className = 'status-box';
      summaryText.textContent = 'Cipher is ready to analyze your highlights.';
      manipulationFill.style.width = '0%';
      manipulationLabel.textContent = '0%';
      evidencePanel.innerHTML = '<div class="info-text">No evidence loaded yet.</div>';
    });
  }

  // Scan Screen
  const scanBtn = document.getElementById('scanBtn');
  if (scanBtn) {
    scanBtn.addEventListener('click', () => {
        const originalText = scanBtn.innerText;
        scanBtn.innerText = 'SCANNING...';
        scanBtn.disabled = true;

        chrome.runtime.sendMessage({ action: 'CAPTURE_VISIBLE_TAB' }, (response) => {
            if (response && response.success) {
                chrome.runtime.sendMessage({ action: 'verify_ocr', image: response.image }, (ocrResp) => {
                    scanBtn.innerText = originalText;
                    scanBtn.disabled = false;
                    
                    if (ocrResp && ocrResp.success && ocrResp.result.verdicts && ocrResp.result.verdicts.length > 0) {
                        const results = ocrResp.result;
                        // Use the status of the first one for the main badge
                        const mainVerdict = results.verdicts[0];
                        if (results.authenticity) {
                            mainVerdict.authenticity = results.authenticity;
                        }
                        
                        // Pass all verdicts to the UI if possible
                        // For now we'll put all of them into the evidence summary
                        if (results.verdicts.length > 1) {
                            mainVerdict.summary = `[${results.verdicts.length} CLAIMS DETECTED]\n\n` + 
                                results.verdicts.map(v => `• ${v.claim}: ${v.stance}`).join('\n') + 
                                '\n\n' + mainVerdict.summary;
                        }
                        
                        chrome.runtime.sendMessage({ type: 'UPDATE_VERDICT', data: mainVerdict });
                        
                        // Switch to evidence tab automatically
                        tabs.forEach(t => t.classList.remove('active'));
                        tabContents.forEach(c => c.classList.remove('active'));
                        const evTab = document.querySelector('[data-tab="evidence"]');
                        if (evTab) evTab.classList.add('active');
                        document.getElementById('evidence').classList.add('active');
                    } else {
                        verdictBox.textContent = '⚠️ NO CLAIMS FOUND';
                        summaryText.textContent = 'Could not find any clear factual claims in this screenshot.';
                    }
                });
            } else {
                scanBtn.innerText = 'ERROR';
                setTimeout(() => { scanBtn.innerText = originalText; scanBtn.disabled = false; }, 2000);
            }
        });
    });
  }

  // Open Website
  const websiteBtn = document.getElementById('openWebsite');
  if (websiteBtn) {
    websiteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: 'http://localhost:3000' });
    });
  }

  // Listen for messages from content script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'UPDATE_VERDICT') {
      const verdict = request.data;
      
      const iconMap = { 'Supported': '✅', 'Refuted': '❌', 'Uncertain': '⚠️' };
      const colorMap = { 'Supported': 'true', 'Refuted': 'false', 'Uncertain': 'uncertain' };

      const icon = iconMap[verdict.stance] || '❓';
      claimText.value = verdict.claim || '';
      
      verdictBox.textContent = `${icon} ${verdict.stance.toUpperCase()} · ${Math.round(verdict.confidence * 100)}% CONFIDENCE`;
      verdictBox.className = 'status-box ' + colorMap[verdict.stance];

      summaryText.textContent = verdict.summary || 'No summary available.';
      if (verdict.authenticity) {
          const authHtml = `
            <div style="background: ${verdict.authenticity.is_authentic ? 'var(--c-success)' : 'var(--c-error)'}; color: var(--c-status-text); padding: 5px; font-weight: 900; font-size: 10px; margin-bottom: 10px; border: 2px solid var(--c-border);">
              AI ANALYSIS: ${verdict.authenticity.is_authentic ? 'AUTHENTIC' : 'AI GENERATED'} (${Math.round(verdict.authenticity.score * 100)}%)
            </div>
          `;
          summaryText.innerHTML = authHtml + summaryText.innerHTML;
      }

      const manipScore = verdict.manipulation_score || 0;
      manipulationFill.style.width = (manipScore * 100) + '%';
      manipulationLabel.textContent = Math.round(manipScore * 100) + '%';
      
      updateEvidence(verdict.sources, verdict.source_type, verdict.cached);
    }
  });

  function updateEvidence(sources, sourceType, cached) {
    if (!sources || sources.length === 0) {
      evidencePanel.innerHTML = '<div class="info-text">No sources found.</div>';
      return;
    }

    let html = '';
    sources.forEach((source, index) => {
      const isAcademic = sourceType === 'academic_papers';
      const icon = isAcademic ? '📚' : '🌐';
      
      html += `
        <div class="evidence-item">
          <div style="font-weight: 800; margin-bottom: 6px; font-size: 13px;">${icon} ${source.title || 'Source ' + (index + 1)}</div>
          ${source.url ? `<a href="${source.url}" target="_blank" class="evidence-link">View Evidence →</a>` : ''}
          ${cached ? '<div style="font-size: 11px; margin-top: 4px; opacity: 0.6;">⚡ Cached result</div>' : ''}
        </div>
      `;
    });

    evidencePanel.innerHTML = html;
  }
});
