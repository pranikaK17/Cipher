"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Activity, Database, Server, CheckCircle2, AlertCircle } from "lucide-react";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

interface Stats {
  total_claims_verified: number;
  cache_active: boolean;
}

export default function StatsDashboard() {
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
    <main className="min-h-screen bg-[var(--c-bg)]">
      <Navbar />
      
      <div className="pt-40 px-6 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-16">
           <div>
              <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">System Status</h1>
              <p className="font-black text-xs uppercase tracking-widest text-[var(--c-accent)] flex items-center gap-3">
                 <Activity size={16} className="animate-pulse" /> 
                 Live Telemetry · Active
              </p>
           </div>
           
           <div className={`px-6 py-2 border-[var(--c-border-w)] border-[var(--c-border)] ${error ? 'bg-red-500 text-black shadow-[4px_4px_0px_var(--c-border)]' : 'bg-[var(--c-accent)] text-black shadow-[4px_4px_0px_var(--c-border)]'}`}>
              <span className="text-sm font-black uppercase tracking-widest">{error ? 'OFFLINE' : 'ONLINE'}</span>
           </div>
        </div>

        {error && (
          <div className="og-card bg-red-500/10 p-8 mb-16 flex items-center gap-6 text-red-500">
            <AlertCircle className="shrink-0" size={32} />
            <div>
               <p className="font-black uppercase tracking-tight text-xl">Backend Unreachable</p>
               <p className="font-bold text-sm tracking-tight opacity-80">Verify your Railway deployment and set NEXT_PUBLIC_BACKEND_URL.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="og-card p-12 hover:shadow-[6px_6px_0px_var(--c-border)]">
            <div className="text-6xl font-black mb-4 flex items-baseline gap-3">
              {stats ? stats.total_claims_verified.toLocaleString() : "—"}
              <span className="text-xs uppercase tracking-widest font-black text-[var(--c-secondary-text)]">Checks</span>
            </div>
            <div className="font-black text-sm uppercase tracking-widest flex items-center gap-3">
               <CheckCircle2 size={18} className="text-[var(--c-accent)]" /> Total Claims Verified
            </div>
          </div>
          
          <div className="og-card p-12 hover:shadow-[6px_6px_0px_var(--c-border)] bg-[var(--c-surface)]">
            <div className={`text-6xl font-black mb-4 flex items-center gap-4 ${stats?.cache_active ? "text-[var(--c-accent)]" : "text-[var(--c-secondary-text)]"}`}>
               <Database size={48} />
              {stats ? (stats.cache_active ? "Live" : "No Cache") : "—"}
            </div>
            <div className="font-black text-sm uppercase tracking-widest flex items-center gap-3">
               Memory (Local)
            </div>
          </div>
        </div>

        <div className="og-card p-10 mb-32">
          <div className="flex items-center gap-4 mb-10 pb-6 border-b-2 border-[var(--c-border)] opacity-20">
             <Server />
             <h2 className="text-3xl font-black uppercase tracking-tighter">Endpoints</h2>
          </div>
          
          <div className="space-y-6">
            {[
              ["POST", "/verify", "Fact-check text claim via Groq/Gemini"],
              ["POST", "/ocr",    "AI Image Analysis + Fact check"],
              ["POST", "/tone",   "Manipulation and Emotional analysis"],
              ["GET",  "/stats",  "Real-time processing telemetry"],
              ["GET",  "/docs",   "Interactive OpenAPI Docs"],
            ].map(([method, path, desc]) => (
              <div key={path} className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 border-2 border-transparent hover:border-[var(--c-border)] hover:bg-[var(--c-surface)] transition-all group">
                <div className="flex items-center gap-6">
                  <span className={`px-4 py-1.5 border-2 border-[var(--c-border)] text-[10px] font-black tracking-widest uppercase ${method === "GET" ? "bg-[var(--c-accent)] text-black" : "bg-black text-white"}`}>
                    {method}
                  </span>
                  <span className="font-mono font-black text-lg group-hover:text-[var(--c-accent)] transition-colors tracking-tighter">{path}</span>
                </div>
                <span className="font-bold text-[var(--c-secondary-text)] text-sm tracking-tight">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
