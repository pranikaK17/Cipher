"use client";

// dashboard/src/app/page.tsx
// Displays live claim verification stats from the VCR backend.
// Calls GET /stats every 30s for live count.

import { useEffect, useState } from "react";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

interface Stats {
  total_claims_verified: number;
  cache_active: boolean;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);

  async function fetchStats() {
    try {
      const res = await fetch(`${BACKEND}/stats`);
      const data: Stats = await res.json();
      setStats(data);
      setError(false);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">🛡️ Viral Claim Radar — Dashboard</h1>
        <p className="text-slate-400 mb-8 text-sm">Live backend stats · refreshes every 30s</p>

        {error && (
          <div className="bg-red-950 border border-red-700 rounded-xl p-4 mb-6 text-red-300 text-sm">
            ⚠️ Backend unreachable. Check Railway deployment and NEXT_PUBLIC_BACKEND_URL.
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
            <div className="text-4xl font-bold text-indigo-400 mb-1">
              {stats ? stats.total_claims_verified.toLocaleString() : "—"}
            </div>
            <div className="text-slate-400 text-sm">Total Claims Verified</div>
          </div>
          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
            <div className={`text-4xl font-bold mb-1 ${stats?.cache_active ? "text-green-400" : "text-red-400"}`}>
              {stats ? (stats.cache_active ? "Active" : "Inactive") : "—"}
            </div>
            <div className="text-slate-400 text-sm">Semantic Cache (Qdrant)</div>
          </div>
        </div>

        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
          <h2 className="font-semibold mb-4 text-slate-300">API Endpoints</h2>
          <div className="space-y-2 text-sm font-mono">
            {[
              ["POST", "/verify", "Fact-check a text claim"],
              ["POST", "/ocr",    "Extract text from image and fact-check"],
              ["POST", "/tone",   "Analyse manipulation / emotional language"],
              ["GET",  "/stats",  "Claim count and cache status"],
              ["GET",  "/docs",   "FastAPI auto-generated docs"],
            ].map(([method, path, desc]) => (
              <div key={path} className="flex items-center gap-3">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${method === "GET" ? "bg-green-900 text-green-300" : "bg-indigo-900 text-indigo-300"}`}>
                  {method}
                </span>
                <span className="text-slate-200">{path}</span>
                <span className="text-slate-500">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
