// ============================================
// CIPHER — RETRO FACT-CHECKING EXTENSION
// Content script with hardcoded fake data
// ============================================

const BACKEND = 'http://localhost:8000'; // Update to Railway URL later

// Hardcoded fake verdict for UI development
const FAKE_VERDICT = {
  stance: 'Refuted',
  confidence: 0.91,
  summary: 'Three meta-analyses found no link between vaccines and autism. Multiple large-scale studies confirm vaccine safety.',
  sources: [
    {
      title: 'Vaccines and autism: comprehensive review of 15 years...',
      doi: 'https://doi.org/10.1016/S0140-6736(19)30221-0',
      citations: 412
    },
    {
      title: 'MMR vaccination and autism: no causal association...',
      doi: 'https://doi.org/10.1136/bmj.326.7402.1437',
      citations: 289
    }
  ],
  source_type: 'academic_papers',
  manipulation_score: 0.78,
  manipulation_level: 'HIGH',
  cached: false
};

// ============================================
// RETRO BADGE STYLING
// ============================================

const STANCE_STYLES = {
  'Supported': {
    bgColor: '#00a000',
    textColor: '#ffffff',
    borderColor: '#00ff00',
    icon: '✓'
  },
  'Refuted': {
    bgColor: '#ff0000',
    textColor: '#ffffff',
    borderColor: '#ffff00',
    icon: '✗'
  },
  'Uncertain': {
    bgColor: '#ffff00',
    textColor: '#000000',
    borderColor: '#ffffff',
    icon: '?'
  }
};

const SOURCE_ICONS = {
  'academic_papers': '🎓',
  'web_search': '🌐'
};

// ============================================
// RETRO BADGE CREATION
// ============================================

function createRetroBadge(stance, sourceType, cached) {
  const badgeEl = document.createElement('div');
  badgeEl.className = 'cipher-badge';
  
  const style = STANCE_STYLES[stance] || STANCE_STYLES['Uncertain'];
  const sourceIcon = SOURCE_ICONS[sourceType] || '?';
  
  // Retro badge styling with 3D border effect
  badgeEl.style.cssText = `
    position: fixed;
    background: ${style.bgColor};
    color: ${style.textColor};
    border: 2px solid;
    border-color: ${style.borderColor} #404040 #404040 ${style.borderColor};
    padding: 6px 10px;
    border-radius: 0;
    font-size: 12px;
    font-weight: bold;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    z-index: 10000;
    font-family: 'MS Sans Serif', 'Arial', sans-serif;
    box-shadow: 1px 1px 0 rgba(0,0,0,0.3), inset 1px 1px 0 rgba(255,255,255,0.5);
    user-select: none;
    transition: all 0.2s;
  `;

  let badgeText = `${sourceIcon} ${style.icon}`;
  if (cached) badgeText += ' ⚡';
  
  badgeEl.innerHTML = badgeText;
  
  // Hover effect
  badgeEl.addEventListener('mouseenter', () => {
    badgeEl.style.boxShadow = '2px 2px 0 rgba(0,0,0,0.5), inset 1px 1px 0 rgba(255,255,255,0.5)';
  });
  
  badgeEl.addEventListener('mouseleave', () => {
    badgeEl.style.boxShadow = '1px 1px 0 rgba(0,0,0,0.3), inset 1px 1px 0 rgba(255,255,255,0.5)';
  });
  
  return badgeEl;
}

// ============================================
// RETRO EVIDENCE CARD (FLOATING WINDOW)
// ============================================

function createEvidenceCard(verdict) {
  const cardEl = document.createElement('div');
  cardEl.className = 'cipher-card';
  
  const style = STANCE_STYLES[verdict.stance] || STANCE_STYLES['Uncertain'];
  const sourceIcon = SOURCE_ICONS[verdict.source_type] || '?';
  
  // Retro window frame
  cardEl.style.cssText = `
    position: fixed;
    top: 60px;
    right: 20px;
    width: 420px;
    background: #c0c0c0;
    border: 2px solid;
    border-color: #dfdfdf #808080 #808080 #dfdfdf;
    border-radius: 0;
    z-index: 10001;
    font-family: 'MS Sans Serif', 'Arial', sans-serif;
    font-size: 11px;
    box-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    max-height: 80vh;
    overflow-y: auto;
  `;

  const titleBar = document.createElement('div');
  titleBar.style.cssText = `
    background: linear-gradient(90deg, #000080 0%, #1084d7 100%);
    color: white;
    padding: 2px 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 20px;
    border-bottom: 1px solid #dfdfdf;
    cursor: move;
    user-select: none;
  `;
  titleBar.innerHTML = `
    <div style="font-weight: bold; font-size: 11px;">🔐 Cipher - ${verdict.stance}</div>
    <button class="cipher-close" style="
      background: #c0c0c0;
      border: 2px solid;
      border-color: #dfdfdf #808080 #808080 #dfdfdf;
      width: 16px;
      height: 14px;
      font-size: 10px;
      cursor: pointer;
      padding: 0;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
    ">✕</button>
  `;
  
  const content = document.createElement('div');
  content.style.cssText = `
    padding: 8px;
  `;

  // Verdict section
  const verdictSection = document.createElement('div');
  verdictSection.style.cssText = `
    margin-bottom: 8px;
  `;
  verdictSection.innerHTML = `
    <div style="
      background: ${style.bgColor};
      color: ${style.textColor};
      border: 1px solid #000;
      padding: 8px;
      text-align: center;
      font-weight: bold;
      margin-bottom: 6px;
      font-size: 12px;
    ">${verdict.stance.toUpperCase()} (${Math.round(verdict.confidence * 100)}%)</div>
  `;

  // Summary
  const summarySection = document.createElement('div');
  summarySection.style.cssText = `
    margin-bottom: 8px;
    padding: 6px;
    background: #ffffff;
    border: 1px solid #808080;
    font-size: 10px;
    line-height: 1.4;
  `;
  summarySection.innerHTML = `<strong>📋 Summary:</strong><br>${verdict.summary}`;

  // Manipulation meter
  const manipSection = document.createElement('div');
  manipSection.style.cssText = `
    margin-bottom: 8px;
  `;
  
  const manipColor = verdict.manipulation_score > 0.6 ? '#ff0000' : 
                      verdict.manipulation_score > 0.3 ? '#ffff00' : '#00a000';
  
  manipSection.innerHTML = `
    <div style="font-weight: bold; font-size: 10px; margin-bottom: 2px;">
      Emotional Bias: <span style="color: ${manipColor};">${verdict.manipulation_level}</span>
    </div>
    <div style="width: 100%; height: 10px; border: 1px solid #000; background: #ffffff; overflow: hidden;">
      <div style="height: 100%; width: ${verdict.manipulation_score * 100}%; background: ${manipColor};"></div>
    </div>
  `;

  // Sources section
  const sourcesSection = document.createElement('div');
  sourcesSection.style.cssText = `
    margin-top: 8px;
  `;
  sourcesSection.innerHTML = `
    <div style="font-weight: bold; font-size: 10px; margin-bottom: 4px;">
      ${sourceIcon} Sources (${verdict.sources.length})
    </div>
  `;

  const sourcesList = document.createElement('div');
  sourcesList.style.cssText = `
    border: 1px solid #000;
    background: #dfdfdf;
    max-height: 120px;
    overflow-y: auto;
  `;

  verdict.sources.forEach((source, idx) => {
    const sourceItem = document.createElement('div');
    sourceItem.style.cssText = `
      padding: 4px;
      border-bottom: 1px solid #bfbfbf;
      font-size: 9px;
    `;
    
    let sourceHtml = `<div style="font-weight: bold; color: #0080ff;">${idx + 1}. ${(source.title || source.url || 'Source').substring(0, 50)}...</div>`;
    
    if (verdict.source_type === 'academic_papers') {
      if (source.doi) {
        sourceHtml += `<div style="color: #0080ff; text-decoration: underline; cursor: pointer; margin-top: 2px;" class="cipher-link" data-url="${source.doi}">📄 View Paper (DOI)</div>`;
      }
      if (source.citations !== undefined) {
        sourceHtml += `<div style="font-size: 8px; color: #666; margin-top: 1px;">Cited ${source.citations} times</div>`;
      }
    } else {
      if (source.url) {
        sourceHtml += `<div style="color: #0080ff; text-decoration: underline; cursor: pointer; margin-top: 2px;" class="cipher-link" data-url="${source.url}">🔗 Visit</div>`;
      }
    }
    
    if (verdict.cached && idx === 0) {
      sourceHtml += `<div style="font-size: 8px; color: #00a000; margin-top: 2px;">⚡ Cached result</div>`;
    }
    
    sourceItem.innerHTML = sourceHtml;
    sourcesList.appendChild(sourceItem);
  });

  sourcesSection.appendChild(sourcesList);

  content.appendChild(verdictSection);
  content.appendChild(summarySection);
  content.appendChild(manipSection);
  content.appendChild(sourcesSection);

  cardEl.appendChild(titleBar);
  cardEl.appendChild(content);

  // Close button
  titleBar.querySelector('.cipher-close').addEventListener('click', () => {
    cardEl.remove();
  });

  // Open links
  content.querySelectorAll('.cipher-link').forEach(link => {
    link.addEventListener('click', () => {
      chrome.tabs.create({ url: link.dataset.url });
    });
  });

  // Make draggable
  let isDragging = false;
  let dragX = 0;
  let dragY = 0;

  titleBar.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragX = e.clientX - cardEl.getBoundingClientRect().left;
    dragY = e.clientY - cardEl.getBoundingClientRect().top;
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      cardEl.style.left = (e.clientX - dragX) + 'px';
      cardEl.style.top = (e.clientY - dragY) + 'px';
      cardEl.style.right = 'auto';
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
  });

  return cardEl;
}

// ============================================
// TEXT SELECTION & BADGE INJECTION
// ============================================

document.addEventListener('mouseup', async () => {
  const selected = window.getSelection().toString().trim();
  
  if (!selected || selected.length < 15) return;

  // Position the badge near the selection
  const range = window.getSelection().getRangeAt(0);
  const span = document.createElement('span');
  span.className = 'cipher-selection-marker';
  
  try {
    range.insertNode(span);
  } catch (e) {
    return;
  }

  const rect = span.getBoundingClientRect();
  span.remove();

  // Create badge
  const badge = createRetroBadge('Uncertain', 'web_search', false);
  badge.style.top = (rect.top + window.scrollY - 20) + 'px';
  badge.style.left = (rect.right + 4) + 'px';
  
  document.body.appendChild(badge);

  // Fetch real verdict from backend
  try {
    const response = await fetch(`${BACKEND}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: selected.substring(0, 1000) })
    });

    if (response.ok) {
      const verdict = await response.json();
      verdict.claim = selected;

      // Update badge with real data
      const style = STANCE_STYLES[verdict.stance] || STANCE_STYLES['Uncertain'];
      badge.style.background = style.bgColor;
      badge.style.color = style.textColor;
      badge.style.borderColor = style.borderColor + ' #404040 #404040 ' + style.borderColor;
      badge.innerHTML = `${SOURCE_ICONS[verdict.source_type] || '🌐'} ${style.icon}${verdict.cached ? ' ⚡' : ''}`;

      // Send to popup
      chrome.runtime.sendMessage({
        type: 'UPDATE_VERDICT',
        data: {
          ...verdict,
          claim: selected
        }
      });

      // Show evidence card on click
      badge.addEventListener('click', () => {
        document.querySelectorAll('.cipher-card').forEach(el => el.remove());
        const card = createEvidenceCard(verdict);
        document.body.appendChild(card);
      });
    } else {
      throw new Error('Backend error');
    }
  } catch (err) {
    console.error('[Cipher] Verify error:', err);
    badge.innerHTML = `⚠️ Error`;
    badge.style.background = '#808080';
  }

  // Auto-remove badge after 20 seconds
  setTimeout(() => {
    if (badge.parentNode) badge.remove();
  }, 20000);
});

// Close card on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.cipher-card').forEach(el => el.remove());
  }
});

console.log('🔐 Cipher loaded. Highlight text to fact-check.');
