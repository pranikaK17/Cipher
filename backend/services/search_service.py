import os
from typing import List, Dict, Any
from tavily import TavilyClient

class SearchService:
    def __init__(self):
        self.api_key = os.getenv("TAVILY_API_KEY", "").strip()
        self.client = None
        if self.api_key:
            self.client = TavilyClient(api_key=self.api_key)

    def search_for_evidence(self, query: str, limit: int = 4) -> List[Dict[str, Any]]:
        """Perform a real-time web search for evidence."""
        if not self.client:
            print("[Search] Warning: TAVILY_API_KEY not configured. Falling back to LLM knowledge.")
            return []

        try:
            # We use 'search' with search_depth='advanced' for high-quality fact checking
            response = self.client.search(
                query=query, 
                search_depth="advanced", 
                max_results=limit,
                include_raw_content=False
            )
            
            evidence = []
            for r in response.get("results", []):
                evidence.append({
                    "text": r.get("content", ""),
                    "source": r.get("title", "Web Source"),
                    "url": r.get("url", "#")
                })
            return evidence
        except Exception as e:
            print(f"[Search] Tavily Error: {e}")
            return []

# Singleton instance
search_service = SearchService()
