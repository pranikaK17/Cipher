// ============================================
// CIPHER — FACT-CHECKING EXTENSION
// ============================================

// Cross-browser compatibility: Firefox uses `browser`, Chrome uses `chrome`
if (typeof browser !== 'undefined' && typeof chrome === 'undefined') {
  globalThis.chrome = browser;
} else if (typeof browser !== 'undefined') {
  // Firefox also defines `chrome` as a partial alias — prefer `browser` for full API
  chrome.storage = chrome.storage || browser.storage;
  chrome.runtime = chrome.runtime || browser.runtime;
}

const BACKEND = 'http://localhost:8000';
let currentTheme = 'light';

const STANCE_MAP = {
  'Supported': { class: 'cipher-badge-supported', icon: '✨', title: 'Verified!' },
  'Refuted': { class: 'cipher-badge-refuted', icon: '💠', title: 'Caution' },
  'Uncertain': { class: 'cipher-badge-uncertain', icon: '☁️', title: 'Ambiguous' }
};

const SOURCE_ICONS = {
  'academic_papers': '📚',
  'web_search': '🌐',
  'llm': '🔍'
};

// ============================================
// THEME MANAGEMENT
// ============================================

async function initTheme() {
  const data = await chrome.storage.local.get('cipher_theme');
  currentTheme = data.cipher_theme || 'light';
  applyThemeToAll();
}

function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  chrome.storage.local.set({ 'cipher_theme': currentTheme });
  applyThemeToAll();
}

function applyThemeToAll() {
  const elements = document.querySelectorAll('.cipher-element');
  elements.forEach(el => {
    el.classList.remove('cipher-theme-light', 'cipher-theme-dark');
    el.classList.add(`cipher-theme-${currentTheme}`);
  });
}

// ============================================
// ELEMENT CREATION
// ============================================

function createCipherBadge(stance, sourceType, cached) {
  const badgeEl = document.createElement('div');
  const config = STANCE_MAP[stance] || STANCE_MAP['Uncertain'];
  
  badgeEl.className = `cipher-element cipher-badge cipher-theme-${currentTheme} ${config.class}`;
  
  let badgeText = `<span>${config.icon}</span> <span>${stance}</span>`;
  if (cached) badgeText += ' ⚡';
  
  badgeEl.innerHTML = badgeText;
  return badgeEl;
}

function createEvidenceCard(verdict) {
  const cardEl = document.createElement('div');
  cardEl.className = `cipher-element cipher-card cipher-theme-${currentTheme}`;
  
  const config = STANCE_MAP[verdict.stance] || STANCE_MAP['Uncertain'];
  const sourceIcon = SOURCE_ICONS[verdict.source_type] || '🔍';
  
  // Header
  cardEl.innerHTML = `
    <div class="cipher-card-header">
      <div class="cipher-card-title">${config.title}</div>
      <div class="cipher-header-controls">
        <button class="cipher-control-btn theme-toggle-btn">${currentTheme === 'light' ? '🌙' : '☀️'}</button>
        <button class="cipher-control-btn cipher-close-btn">×</button>
      </div>
    </div>
    <div class="cipher-card-content">
      <div class="cipher-verdict-box ${config.class}">
        ${verdict.stance.toUpperCase()} · ${Math.round(verdict.confidence * 100)}% CONFIDENCE
      </div>
      
      <div class="cipher-summary-box">
        ${verdict.summary}
      </div>

      <div class="cipher-meter-container">
        <div class="cipher-meter-track">
          <div class="cipher-meter-fill" style="width: ${verdict.manipulation_score * 100}%; background-color: var(--c-accent);"></div>
        </div>
      </div>

      <div style="font-weight: 950; margin-bottom: 12px; font-size: 13px; text-transform: uppercase;">
        ${sourceIcon} Evidence Sources
      </div>
      <div class="cipher-sources-list">
        ${verdict.sources && verdict.sources.length > 0 ? verdict.sources.map(s => `
          <div class="cipher-source-card">
            <div style="font-weight: 900; margin-bottom: 8px; font-size: 14px;">${s.title || 'Related Source'}</div>
            <a href="${s.url || '#'}" class="cipher-link" target="_blank">View Evidence →</a>
          </div>
        `).join('') : '<div class="cipher-source-card">No verified sources found.</div>'}
      </div>
    </div>
  `;

  // Interaction: Theme Toggle
  cardEl.querySelector('.theme-toggle-btn').addEventListener('click', (e) => {
    toggleTheme();
    e.currentTarget.textContent = currentTheme === 'light' ? '🌙' : '☀️';
  });

  // Interaction: Close
  cardEl.querySelector('.cipher-close-btn').addEventListener('click', () => cardEl.remove());

  // Interaction: Dragging
  const header = cardEl.querySelector('.cipher-card-header');
  let isDragging = false;
  let offsetX, offsetY;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('.cipher-control-btn')) return;
    isDragging = true;
    offsetX = e.clientX - cardEl.getBoundingClientRect().left;
    offsetY = e.clientY - cardEl.getBoundingClientRect().top;
    header.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    cardEl.style.left = `${e.clientX - offsetX}px`;
    cardEl.style.top = `${e.clientY - offsetY}px`;
    cardEl.style.right = 'auto';
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    header.style.cursor = 'grab';
  });

  // Mobile Detection
  const isMobile = window.matchMedia("(pointer: coarse)").matches;

  if (isMobile) {
    cardEl.style.width = 'calc(100vw - 40px)';
    cardEl.style.left = '20px';
    cardEl.style.right = '20px';
    cardEl.style.top = '20px';
    cardEl.style.bottom = 'auto';
  } else {
    cardEl.style.width = '400px';
    cardEl.style.top = '24px';
    cardEl.style.right = '24px';
  }

  cardEl.style.position = 'fixed';
  return cardEl;
}

// ============================================
// MAIN LOGIC
// ============================================

initTheme();

document.addEventListener('mouseup', async () => {
  const selected = window.getSelection().toString().trim();
  if (selected.length < 5) return;

  const range = window.getSelection().getRangeAt(0);
  const rect = range.getBoundingClientRect();

  // Create temporary loading badge
  const badge = createCipherBadge('Uncertain', 'llm', false);
  badge.innerHTML = '<span>🔍</span> <span>Verifying...</span>';
  badge.style.position = 'absolute';
  badge.style.top = `${rect.top + window.scrollY - 52}px`;
  badge.style.left = `${rect.left + window.scrollX}px`;
  badge.style.zIndex = '9999999';
  document.body.appendChild(badge);

  try {
    chrome.runtime.sendMessage({ action: 'verify_claim', text: selected }, (response) => {
      if (response && response.success) {
        const verdict = response.verdict;
        const newBadge = createCipherBadge(verdict.stance, verdict.source_type, verdict.cached);
        newBadge.style.position = 'absolute';
        newBadge.style.top = badge.style.top;
        newBadge.style.left = badge.style.left;
        newBadge.style.zIndex = '9999999';
        badge.replaceWith(newBadge);
        newBadge.addEventListener('click', () => {
          document.querySelectorAll('.cipher-card').forEach(c => c.remove());
          const card = createEvidenceCard(verdict);
          document.body.appendChild(card);
          
          // ALSO UPDATE THE POPUP IF IT IS OPEN
          chrome.runtime.sendMessage({ type: 'UPDATE_VERDICT', data: { ...verdict, claim: selected } });
        });
        setTimeout(() => { if (newBadge.parentNode) newBadge.remove(); }, 30000);
      } else {
        throw new Error(response ? response.error : 'Unknown error');
      }
    });
  } catch (err) {
    console.error('[Cipher] Error:', err);
    badge.innerHTML = `<span>⚠️</span> <span>${err.message || 'Check Failed'}</span>`;
    setTimeout(() => { if (badge.parentNode) badge.remove(); }, 8000);
  }
});
