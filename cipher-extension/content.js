// ============================================
// CIPHER — FACT-CHECKING EXTENSION
// ============================================

const BACKEND = 'http://127.0.0.1:8000';

const STANCE_MAP = {
  'Supported': { class: 'cipher-badge-supported', icon: '✨', title: 'Verified!' },
  'Refuted': { class: 'cipher-badge-refuted', icon: '🌸', title: 'Oopsie!' },
  'Uncertain': { class: 'cipher-badge-uncertain', icon: '☁️', title: 'Hmm...' }
};

const SOURCE_ICONS = {
  'academic_papers': '📚',
  'web_search': '🌐',
  'llm': '🤖'
};

// ============================================
// ELEMENT CREATION
// ============================================

function createCipherBadge(stance, sourceType, cached) {
  const badgeEl = document.createElement('div');
  const config = STANCE_MAP[stance] || STANCE_MAP['Uncertain'];
  
  badgeEl.className = `cipher-element cipher-badge ${config.class}`;
  
  let badgeText = `${config.icon} ${stance}`;
  if (cached) badgeText += ' ⚡';
  
  badgeEl.innerHTML = badgeText;
  return badgeEl;
}

function createEvidenceCard(verdict) {
  const cardEl = document.createElement('div');
  cardEl.className = 'cipher-element cipher-card';
  
  const config = STANCE_MAP[verdict.stance] || STANCE_MAP['Uncertain'];
  const sourceIcon = SOURCE_ICONS[verdict.source_type] || '🔍';
  
  // Header with colored dots
  cardEl.innerHTML = `
    <div class="cipher-card-header">
      <div class="cipher-controls">
        <div class="cipher-dot cipher-dot-red"></div>
        <div class="cipher-dot cipher-dot-yellow"></div>
        <div class="cipher-dot cipher-dot-green"></div>
      </div>
      <div class="cipher-card-title">${config.title}</div>
      <button class="cipher-close-btn">×</button>
    </div>
    <div class="cipher-card-content">
      <div class="cipher-verdict-box ${config.class}">
        ${verdict.stance.toUpperCase()} ${Math.round(verdict.confidence * 100)}%
      </div>
      
      <div class="cipher-summary-box">
        <b>Quick Summary:</b><br>
        ${verdict.summary}
      </div>

      <div class="cipher-meter-container">
        <div class="cipher-meter-label">
          <span>Emotional Bias</span>
          <span>${verdict.manipulation_level}</span>
        </div>
        <div class="cipher-meter-track">
          <div class="cipher-meter-fill" style="width: ${verdict.manipulation_score * 100}%; background-color: ${verdict.manipulation_score > 0.6 ? '#FFADAD' : verdict.manipulation_score > 0.3 ? '#FDFFB6' : '#CAFFBF'};"></div>
        </div>
      </div>

      <div class="cipher-sources-header">
        ${sourceIcon} Evidence Sources
      </div>
      <div class="cipher-sources-list">
        ${verdict.sources.length > 0 ? verdict.sources.map(s => `
          <div class="cipher-source-card">
            <b>${s.title || 'Related Source'}</b><br>
            <a href="${s.url || '#'}" class="cipher-link" target="_blank">View Details</a>
          </div>
        `).join('') : '<div class="cipher-source-card">No sources found.</div>'}
      </div>
    </div>
  `;

  // Position at top right
  cardEl.style.position = 'fixed';
  cardEl.style.top = '20px';
  cardEl.style.right = '20px';

  // Interaction: Close
  cardEl.querySelector('.cipher-close-btn').addEventListener('click', () => cardEl.remove());

  // Interaction: Dragging
  const header = cardEl.querySelector('.cipher-card-header');
  let isDragging = false;
  let offsetX, offsetY;

  header.addEventListener('mousedown', (e) => {
    isDragging = true;
    offsetX = e.clientX - cardEl.getBoundingClientRect().left;
    offsetY = e.clientY - cardEl.getBoundingClientRect().top;
    header.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    cardEl.style.left = `${e.clientX - offsetX}px`;
    cardEl.style.top = `${e.clientY - offsetY}px`;
    cardEl.style.right = 'auto'; // Break the right pinning
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    header.style.cursor = 'grab';
  });

  return cardEl;
}

// ============================================
// MAIN LOGIC
// ============================================

document.addEventListener('mouseup', async () => {
  const selected = window.getSelection().toString().trim();
  if (selected.length < 5) return; // Matches the 5-char backend limit we set

  const range = window.getSelection().getRangeAt(0);
  const rect = range.getBoundingClientRect();

  // Create temporary loading badge
  const badge = createCipherBadge('Uncertain', 'llm', false);
  badge.innerHTML = '✨ Thinking...';
  badge.style.position = 'absolute';
  badge.style.top = `${rect.top + window.scrollY - 35}px`;
  badge.style.left = `${rect.left + window.scrollX}px`;
  badge.style.zIndex = '9999999';
  document.body.appendChild(badge);

  try {
    const response = await fetch(`${BACKEND}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: selected })
    });

    if (response.ok) {
      const verdict = await response.json();
      
      // Update badge with result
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
      });

      // Auto-remove after 15s
      setTimeout(() => { if (newBadge.parentNode) newBadge.remove(); }, 15000);
    } else {
      throw new Error('Backend error');
    }
  } catch (err) {
    console.error('[Cipher] Network or API Error:', err);
    badge.innerHTML = '🌸 Error (Check Console)';
    setTimeout(() => { if (badge.parentNode) badge.remove(); }, 5000);
  }
});
