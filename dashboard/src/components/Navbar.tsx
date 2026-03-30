"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";

export const Navbar = () => {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const saved = localStorage.getItem("cipher_theme") || "light";
    setTheme(saved);
    document.documentElement.classList.toggle("dark", saved === "dark");
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("cipher_theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--c-bg)] border-b-[var(--c-border-w)] border-[var(--c-border)] py-6">
      <div className="container max-w-6xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="logo-box">C</div>
          <span className="logo-text tracking-[.25em] font-black text-xl">CIPHER</span>
        </Link>
        
        <div className="flex items-center gap-8">
          <div className="hidden md:flex gap-8 font-black uppercase text-xs tracking-widest">
            <Link href="/" className="hover:text-[var(--c-accent)] transition-colors">Home</Link>
            <Link href="/dashboard" className="hover:text-[var(--c-accent)] transition-colors">Stats</Link>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="w-10 h-10 border-[var(--c-border-w)] border-[var(--c-border)] flex items-center justify-center hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_var(--c-border)] transition-all bg-[var(--c-bg)]"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <a href="/cipher-extension.zip" download className="og-btn og-btn-primary !px-5 !py-2 !text-[10px] hidden sm:flex">
              Download Zip
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};
