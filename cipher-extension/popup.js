// ============================================
// CIPHER — POPUP LOGIC
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');
  const claimText = document.getElementById('claimText');
  const verdictBox = document.getElementById('verdictBox');
  const verdictIcon = document.getElementById('verdictIcon');
  const verdictText = document.getElementById('verdictText');
  const confidenceValue = document.getElementById('confidenceValue');
  const summaryText = document.getElementById('summaryText');
  const manipulationFill = document.getElementById('manipulationFill');
  const evidencePanel = document.getElementById('evidencePanel');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');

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
        copyBtn.innerText = 'Copied! ✨';
        setTimeout(() => copyBtn.innerText = originalText, 2000);
      }
    });
  }

  // Clear Data
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      claimText.value = '';
      verdictBox.textContent = 'No claim selected';
      verdictBox.className = 'status-box';
      verdictIcon.textContent = '❓';
      verdictText.textContent = 'Cipher';
      confidenceValue.textContent = '—';
      summaryText.textContent = 'Highlight text on a webpage to analyze it.';
      manipulationFill.style.width = '0%';
      evidencePanel.innerHTML = '<div class="info-text">No evidence loaded.</div>';
    });
  }

  // Listen for messages from content script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'UPDATE_VERDICT') {
      const verdict = request.data;
      
      const iconMap = { 'Supported': '✨', 'Refuted': '🌸', 'Uncertain': '☁️' };
      const colorMap = { 'Supported': 'true', 'Refuted': 'false', 'Uncertain': 'uncertain' };

      verdictIcon.textContent = iconMap[verdict.stance] || '❓';
      verdictText.textContent = verdict.stance;
      claimText.value = verdict.claim || '';
      
      verdictBox.textContent = verdict.stance.toUpperCase();
      verdictBox.className = 'status-box ' + colorMap[verdict.stance];

      confidenceValue.textContent = Math.round(verdict.confidence * 100) + '%';
      summaryText.textContent = verdict.summary || 'No summary available.';

      const manipScore = verdict.manipulation_score || 0;
      manipulationFill.style.width = (manipScore * 100) + '%';
      
      if (manipScore > 0.6) {
        manipulationFill.className = 'meter-fill high';
      } else if (manipScore > 0.3) {
        manipulationFill.className = 'meter-fill medium';
      } else {
        manipulationFill.className = 'meter-fill';
      }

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
      const className = isAcademic ? 'academic' : 'web';
      
      html += `
        <div class="evidence-item ${className}">
          <div class="evidence-title">${icon} ${source.title || source.url || 'Source ' + (index + 1)}</div>
          ${source.url ? `<a href="${source.url}" target="_blank" class="evidence-link">Visit Link</a>` : ''}
          ${cached ? '<div class="citation-count">⚡ Cached result</div>' : ''}
        </div>
      `;
    });

    evidencePanel.innerHTML = html;
  }
});
