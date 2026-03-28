# 🤝 SHARED JSON CONTRACT — Do NOT Change Without Agreement

**This is the interface between Person A (Backend) and Person B (Extension).  
Both people must agree to this structure. Changing it breaks the extension.**

---

## POST `/verify` — Main Fact-Checking Endpoint

### Request
```json
{
  "text": "string (1–800 characters)"
}
```

### Response — EXACT Schema

```json
{
  "stance": "string (one of: 'Supported', 'Refuted', 'Uncertain')",
  "confidence": "number (0.0 to 1.0)",
  "summary": "string (1–2 sentences max)",
  "sources": "array",
  "source_type": "string (one of: 'academic_papers' or 'web_search')",
  "manipulation_score": "number (0.0 to 1.0)",
  "manipulation_level": "string (one of: 'HIGH', 'MEDIUM', 'LOW')",
  "cached": "boolean (true if from Qdrant cache, false if fresh)"
}
```

### Full Example 1: Scientific Claim (Consensus API)
```json
{
  "stance": "Refuted",
  "confidence": 0.91,
  "summary": "Three meta-analyses found no causal link between MMR vaccines and autism.",
  "sources": [
    {
      "title": "Vaccines and Autism: A Systematic Review and Meta-analysis",
      "doi": "https://doi.org/10.1016/j.vaccine.2014.12.096",
      "citations": 412
    },
    {
      "title": "No Link Between MMR Vaccine and Autism",
      "doi": "https://doi.org/10.1001/jama.1998.0350020037028",
      "citations": 2891
    }
  ],
  "source_type": "academic_papers",
  "manipulation_score": 0.12,
  "manipulation_level": "LOW",
  "cached": false
}
```

**What Person B sees:**
- Badge color: **🔴 RED** (Refuted)
- When badge clicked, evidence card shows:
  - "🎓 Vaccines and Autism: A Systematic Review..."
  - "Cited 412 times" 
  - Clickable link to DOI
  - Second paper with 2891 citations

### Full Example 2: General Claim (Tavily Web Search)
```json
{
  "stance": "Supported",
  "confidence": 0.87,
  "summary": "Paris is indeed the capital of France.",
  "sources": [
    {
      "url": "https://www.britannica.com/place/Paris"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Paris"
    }
  ],
  "source_type": "web_search",
  "manipulation_score": 0.0,
  "manipulation_level": "LOW",
  "cached": false
}
```

**What Person B sees:**
- Badge color: **🟢 GREEN** (Supported)
- When badge clicked, evidence card shows:
  - "🌐 britannica.com/place/Paris"
  - "🌐 en.wikipedia.org/wiki/Paris"
  - (No DOI, no citation counts — these are web sources)

### Full Example 3: Opinion / Unverifiable (Uncertain)
```json
{
  "stance": "Uncertain",
  "confidence": 0.31,
  "summary": "This is an opinion rather than a factual claim. No evidence available.",
  "sources": [],
  "source_type": "none",
  "manipulation_score": 0.55,
  "manipulation_level": "MEDIUM",
  "cached": false
}
```

**What Person B sees:**
- Badge color: **🟡 AMBER** (Uncertain)
- Evidence card: Empty sources
- Manipulation meter: Medium (55%)

---

## GET `/stats` — Backend Statistics

### Response
```json
{
  "total_claims_verified": "number (count of cached claims in Qdrant)",
  "cache_active": "boolean (true if Qdrant is reachable)"
}
```

### Example
```json
{
  "total_claims_verified": 42,
  "cache_active": true
}
```

---

## POST `/tone` — Emotional Manipulation Analysis

### Request
```json
{
  "text": "string"
}
```

### Response
```json
{
  "manipulation_score": "number (0.0 to 1.0)",
  "manipulation_level": "string (one of: 'HIGH', 'MEDIUM', 'LOW')",
  "flags": "array of strings (e.g. ['urgency', 'caps abuse', 'conspiracy framing'])",
  "rewritten": "string (neutral factual rewrite)"
}
```

### Example: Outrage-Bait Headline
```json
{
  "manipulation_score": 0.87,
  "manipulation_level": "HIGH",
  "flags": [
    "urgency",
    "caps abuse",
    "exclamation abuse",
    "emotional appeal",
    "us vs them"
  ],
  "rewritten": "The company announced new privacy changes that may affect user data handling."
}
```

---

## 🎨 Person B: How to Use This Contract

### When Building the Badge
```javascript
// Pseudo-code for badge color mapping
if (verdict.stance === 'Supported') {
  badge.color = '#22c55e'; // 🟢 GREEN
  badge.text = '✅ TRUE';
} else if (verdict.stance === 'Refuted') {
  badge.color = '#ef4444'; // 🔴 RED
  badge.text = '❌ FALSE';
} else {
  badge.color = '#eab308'; // 🟡 AMBER
  badge.text = '❓ UNCLEAR';
}

// Source type indicator
const SOURCE_ICON = {
  'academic_papers': '🎓',
  'web_search': '🌐',
  'none': '—'
};
badge.icon = SOURCE_ICON[verdict.source_type];
```

### When Building the Evidence Card
```javascript
// For academic sources (DOI links + citations)
if (verdict.source_type === 'academic_papers') {
  verdict.sources.forEach(source => {
    // REQUIRED: Always show DOI link
    card.addLine(`🎓 <a href="${source.doi}">${source.title}</a>`);
    
    // REQUIRED: Always show citation count
    card.addLine(`    Cited ${source.citations} times`);
  });
}

// For web sources (URLs only)
else if (verdict.source_type === 'web_search') {
  verdict.sources.forEach(source => {
    card.addLine(`🌐 <a href="${source.url}">${source.url}</a>`);
  });
}
```

### When Building the Manipulation Meter
```javascript
// Manipulation meter bar (0–100%)
const manipulationPercent = verdict.manipulation_score * 100; // 0–100
const barColor = 
  verdict.manipulation_level === 'HIGH' ? '#ef4444' :
  verdict.manipulation_level === 'MEDIUM' ? '#f97316' :
  '#22c55e';

// Display label
const label = `Manipulation: ${verdict.manipulation_level}`;
```

---

## ⚙️ Person A: Implementation Requirements

### Must Always Return
```json
{
  "stance": "one of ['Supported', 'Refuted', 'Uncertain']",
  "confidence": 0 to 1,
  "summary": "max 2 sentences",
  "sources": "array (empty if no sources found)",
  "source_type": "academic_papers | web_search | none",
  "manipulation_score": 0 to 1,
  "manipulation_level": "HIGH | MEDIUM | LOW",
  "cached": "boolean"
}
```

### For Scientific Claims (`source_type: 'academic_papers'`)
- Query **Consensus API** for peer-reviewed papers
- Each source **MUST** have:
  - `title` (string)
  - `doi` (full DOI URL: `https://doi.org/...`)
  - `citations` (integer count)
- At least 2–5 sources recommended

### For General Claims (`source_type: 'web_search'`)
- Query **Tavily API** for web results
- Each source **MUST** have:
  - `url` (full URL, e.g. `https://example.com/page`)
- No DOI, no citation count needed
- At least 2–5 sources recommended

### Cache Behavior
- **First request** with claim X → `"cached": false`
- **Second request** with claim X (exact or very similar) → `"cached": true`
- Similarity threshold: 0.88 (cosine distance in Qdrant)

### Manipulation Score Guide
| Score | Level | Example |
|---|---|---|
| 0.0–0.3 | LOW | "The sky is blue." |
| 0.3–0.7 | MEDIUM | "Some people claim the Earth is flat." |
| 0.7–1.0 | HIGH | "URGENT!!! The TRUTH is being HIDDEN!!! Wake up!!!" |

---

## ❌ What Should NOT Change

❌ Do NOT add new fields to `/verify` response without telling the other person  
❌ Do NOT change field names (e.g., `stance` → `conclusion`)  
❌ Do NOT change enum values (e.g., `Refuted` → `False`)  
❌ Do NOT remove required fields  
❌ Do NOT change the `/stats` response format  

---

## ✅ What Can Be Extended (With Agreement)

✅ Add new optional fields at the **front** (before existing fields)  
✅ Add new nested properties inside `sources[i]` as long as `url`/`doi` stay  
✅ Add new endpoints (e.g., `/fact-check-batch`, `/source/analyze`)  

---

## 🔄 If Something Needs to Change

**SYNC POINT**: Stop. Talk to the other person.

Example: "Person A, I need the `sources` array to also include `author` field."

**Do NOT**:
- Push to git without telling the other person
- Test person B's code against an unexpected response format
- Make backend changes that break the extension

**Do**:
- Agree on the change together
- Update this document
- Test together
- Push together

---

## Testing Checklist

Before going to production, verify all scenarios:

| Scenario | Expected `source_type` | Expected `stance` | Notes |
|---|---|---|---|
| Health misinformation (vaccines/autism) | `academic_papers` | `Refuted` | Consensus returned papers |
| True general fact (Paris capital) | `web_search` | `Supported` | Tavily returned URLs |
| Opinion ("Pizza is best food") | `none` | `Uncertain` | No sources, no claims |
| Claim too short ("Hi") | `none` | `Uncertain` | Auto-reject <15 chars |
| Controversial science ("Climate change") | `web_search` or `academic_papers` | `Supported`/`Uncertain` | Fallback ok if Consensus fails |

---

**This contract is legally binding between you two. Print it. Sign it. Keep it on your desk during the hackathon.  
If the extension works with the backend, this contract succeeded. 🤝**
