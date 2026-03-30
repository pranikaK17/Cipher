"use client";

import React from "react";
import { Search, Zap, BarChart3, ChevronRight, Download } from "lucide-react";

export const LandingPage = () => {
  return (
    <div className="pt-32">
      {/* HERO */}
      <section className="py-20 px-6 text-center">
        <div className="inline-block border-[var(--c-border-w)] border-[var(--c-border)] bg-[var(--c-surface)] px-6 py-2 text-xs font-black uppercase tracking-widest mb-10">
          🔍 AI Fact-Checking
        </div>
        
        <h1 className="hero-title-og mb-10">
          Verify Claims<br />
          <span className="text-[var(--c-accent)]">Instantly.</span>
        </h1>
        
        <p className="text-xl font-bold text-[var(--c-secondary-text)] max-w-2xl mx-auto mb-12">
          Cipher is a high-speed browser extension that verifies any highlighted text. 
          Get instant verdicts and verified evidence — one click from the truth.
        </p>
        
        <div className="flex flex-wrap justify-center gap-6">
          <a href="/cipher-extension.zip" download className="og-btn og-btn-primary text-lg px-10 py-5">
            Download Extension Zip
          </a>
          <a href="/dashboard" className="og-btn og-btn-secondary text-lg px-10 py-5">
            System Stats →
          </a>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 bg-[var(--c-surface)] border-y-[var(--c-border-w)] border-[var(--c-border)]">
        <div className="container max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black uppercase mb-4 tracking-tight">How It Works</h2>
          <p className="font-bold text-[var(--c-secondary-text)] mb-16">Three steps to verified information</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "✏️", title: "Highlight", desc: "Select any claim on any webpage you're browsing." },
              { icon: "⚡", title: "Analyze", desc: "Cipher's AI engine gathers evidence in real-time." },
              { icon: "📊", title: "Result", desc: "See the verdict with credible sources instantly." }
            ].map((f, i) => (
              <div key={i} className="og-card p-10 text-left">
                <div className="text-4xl mb-6">{f.icon}</div>
                <h3 className="text-2xl font-black uppercase mb-4 tracking-tighter">{f.title}</h3>
                <p className="font-bold text-[var(--c-secondary-text)] text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOWNLOAD SECTION */}
      <section id="download" className="py-32 px-6">
        <div className="container max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-black uppercase mb-4 tracking-tight text-center">Get Cipher</h2>
          <p className="font-bold text-[var(--c-secondary-text)] mb-16 text-center">Available for desktop browsers</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mb-16">
            {[
              { name: "Chrome", color: "text-blue-500", url: "chrome://extensions" },
              { name: "Edge", color: "text-sky-500", url: "edge://extensions" },
              { name: "Firefox", color: "text-orange-500", url: "about:debugging" }
            ].map((b, i) => (
              <div key={i} className="bg-[var(--c-surface)] border-[var(--c-border-w)] border-[var(--c-border)] p-10 hover:-translate-y-2 transition-transform">
                <h3 className="text-2xl font-black uppercase mb-6 tracking-tighter">{b.name}</h3>
                <div className="space-y-4">
                  {[
                    <a href="/cipher-extension.zip" download className="text-blue-500 underline">Download the ZIP package</a>,
                    `Open ${b.url}`,
                    "Enable Developer Mode",
                    "Click 'Load Unpacked'"
                  ].map((step, si) => (
                    <div key={si} className="flex items-center gap-4 text-xs font-black uppercase">
                      <span className="w-6 h-6 bg-[var(--c-accent)] text-black flex items-center justify-center border-2 border-[var(--c-border)]">{si+1}</span>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          <div className="border-[var(--c-border-w)] border-[var(--c-border)] bg-[var(--c-surface)] p-10 inline-block font-black uppercase tracking-widest text-sm italic">
            💡 Built on Cross-Browser WebExtensions API
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 border-t-[var(--c-border-w)] border-[var(--c-border)] bg-[var(--c-surface)]">
        <div className="container max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="logo-box !w-8 !h-8 !text-base">C</div>
            <span className="logo-text tracking-[.25em] font-black text-lg">CIPHER</span>
          </div>
          <div className="flex gap-10 font-black uppercase text-xs tracking-widest">
            <a href="#" className="hover:text-[var(--c-accent)]">Home</a>
            <a href="#" className="hover:text-[var(--c-accent)]">About</a>
            <a href="#download" className="hover:text-[var(--c-accent)]">Download</a>
          </div>
          <p className="font-bold text-[var(--c-secondary-text)] text-sm tracking-tight text-center">
            Truth in your browser. Powered by Groq/Gemini.
          </p>
        </div>
      </footer>
    </div>
  );
};
