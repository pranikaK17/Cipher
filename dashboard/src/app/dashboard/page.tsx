"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Activity, Shield, Hash, Globe, Search, Play, FileText, CheckCircle2, AlertCircle, Database } from "lucide-react";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

interface Stats {
  total_claims_verified: number;
  cache_active: boolean;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchStats = async () => {
      try {
        const res = await fetch(`${BACKEND}/stats`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setStats(data);
        setError(false);
      } catch {
        setError(true);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 30_000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[var(--c-bg)]">
      <Navbar />
      
      <main className="pt-32 px-6 max-w-6xl mx-auto pb-20">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="logo-box">C</div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">
                Cipher <span className="text-[var(--c-accent)]">Radar</span>
              </h1>
            </div>
            <p className="font-black text-xs uppercase tracking-[0.2em] text-[var(--c-secondary-text)]">
              Real-time Semantic Monitoring Infrastructure
            </p>
          </div>
          
          <div className="og-card bg-[var(--c-surface)] px-6 py-3 flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full ${error ? "bg-red-500" : "bg-green-500 animate-pulse"}`} />
            <span className="font-black text-sm uppercase tracking-widest">{error ? "Offline" : "Operational"}</span>
          </div>
        </header>

        {error && (
          <div className="og-card bg-red-50 p-8 mb-12 flex items-center gap-6 text-red-600">
            <AlertCircle size={32} />
            <div>
              <h3 className="font-black uppercase text-xl">Cloud Unreachable</h3>
              <p className="font-bold text-sm tracking-tight opacity-70">Please verify backend ENV settings and restart your server.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="og-card p-12 group relative overflow-hidden">
            <div className="flex justify-between items-start mb-8">
              <div className="p-4 border-2 border-[var(--c-border)] group-hover:bg-[var(--c-accent)] transition-colors">
                <Hash size={24} />
              </div>
              <div className="text-[10px] uppercase font-black tracking-widest text-[var(--c-secondary-text)]">Telemetry_01</div>
            </div>
            <div className="text-7xl md:text-8xl font-black tracking-tighter mb-4 leading-none">
              {stats ? stats.total_claims_verified.toLocaleString() : "---"}
            </div>
            <p className="font-black text-[var(--c-secondary-text)] uppercase tracking-widest">Total Verified Claims</p>
          </div>

          <div className="og-card p-12 group border-[var(--c-accent)] bg-[var(--c-surface)] relative overflow-hidden">
            <div className="flex justify-between items-start mb-8">
              <div className={`p-4 border-2 border-[var(--c-border)] ${stats?.cache_active ? "bg-[var(--c-accent)]" : "bg-red-500"}`}>
                <Activity size={24} />
              </div>
              <div className="text-[10px] uppercase font-black tracking-widest text-[var(--c-secondary-text)]">Telemetry_02</div>
            </div>
            <div className={`text-7xl md:text-8xl font-black tracking-tighter mb-4 leading-none`}>
              {stats ? (stats.cache_active ? "ACTIVE" : "ERROR") : "---"}
            </div>
            <p className="font-black text-[var(--c-secondary-text)] uppercase tracking-widest">Semantic Cache States</p>
            
            <Database className="absolute bottom-[-20px] right-[-20px] w-48 h-48 opacity-5 -rotate-12" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="og-card p-10 lg:col-span-2">
            <h2 className="text-3xl font-black uppercase mb-10 flex items-center gap-4 tracking-tighter">
              <Play className="fill-current" /> Service Registry
            </h2>
            <div className="space-y-6">
              {[
                { m: "POST", p: "/verify", d: "RAG-powered claim verification pipeline", s: "Core" },
                { m: "POST", p: "/ocr",    d: "Automated vision analysis & fact-check", s: "Advanced" },
                { m: "POST", p: "/tone",   d: "Linguistic manipulation detection", s: "Safety" },
                { m: "GET",  p: "/stats",  d: "Real-time cluster health logs", s: "System" },
                { m: "GET",  p: "/docs",   d: "Interactive protocol documentation", s: "Docs" },
              ].map((route, i) => (
                <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-6 border-2 border-transparent hover:border-[var(--c-border)] hover:bg-[var(--c-bg)] transition-all">
                  <div className="flex items-center gap-6">
                    <div className={`text-[10px] font-black px-4 py-1 border-2 border-black ${route.m === "GET" ? "bg-white" : "bg-[var(--c-accent)]"}`}>{route.m}</div>
                    <div>
                      <div className="font-mono font-black text-xl tracking-tighter italic">{route.p}</div>
                      <div className="text-[10px] font-black tracking-wide text-[var(--c-secondary-text)] uppercase">{route.d}</div>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <span className="text-[10px] font-black bg-black text-white px-3 py-1 uppercase">{route.s}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="og-card bg-[var(--c-accent)] p-10 flex flex-col justify-between">
            <div className="text-black">
              <h2 className="text-2xl font-black uppercase mb-8 flex items-center gap-3 tracking-tighter">
                <Shield /> Neural Ops
              </h2>
              <div className="space-y-6">
                <div className="flex items-center gap-4 group cursor-help">
                  <span className="w-8 h-8 flex items-center justify-center border-2 border-black bg-white group-hover:bg-black group-hover:text-white transition-colors"><Globe size={16} /></span>
                  <span className="font-black text-xs uppercase">Tavily Search Optimized</span>
                </div>
                <div className="flex items-center gap-4 group cursor-help">
                  <span className="w-8 h-8 flex items-center justify-center border-2 border-black bg-white group-hover:bg-black group-hover:text-white transition-colors"><Search size={16} /></span>
                  <span className="font-black text-xs uppercase">Qdrant Vector Mesh</span>
                </div>
                <div className="flex items-center gap-4 group cursor-help">
                  <span className="w-8 h-8 flex items-center justify-center border-2 border-black bg-white group-hover:bg-black group-hover:text-white transition-colors"><FileText size={16} /></span>
                  <span className="font-black text-xs uppercase">Multi-LLM Hybrid Engine</span>
                </div>
              </div>
            </div>
            
            <div className="mt-12 space-y-4">
              <button 
                onClick={() => window.open(`${BACKEND}/docs`, "_blank")}
                className="og-btn bg-white w-full shadow-[4px_4px_0px_black] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_black]"
              >
                Launch Protocol Explorer →
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
