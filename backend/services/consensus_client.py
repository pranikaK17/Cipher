# services/consensus_client.py
import os
import requests

CONSENSUS_API_KEY = os.getenv("CONSENSUS_API_KEY", "")
CONSENSUS_BASE = "https://api.consensus.app/v1"


def search_papers(query: str, limit: int = 5) -> list[dict]:
    """Search Consensus API for peer-reviewed papers matching the query."""
    try:
        r = requests.get(
            f"{CONSENSUS_BASE}/search",
            params={"query": query, "limit": limit},
            headers={"Authorization": f"Bearer {CONSENSUS_API_KEY}"},
            timeout=10
        )
        r.raise_for_status()
        return r.json().get("papers", [])
    except Exception as e:
        print(f"[Consensus] Search failed: {e}")
        return []
