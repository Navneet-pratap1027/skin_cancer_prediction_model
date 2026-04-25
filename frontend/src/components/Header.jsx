import React from "react";
import { ScanLine } from "lucide-react";

export default function Header() {
  return (
    <header
      className="sticky top-0 z-50 bg-[#F9F8F6]/85 backdrop-blur border-b border-[#E6E2D8]"
      data-testid="site-header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5" data-testid="logo">
          <div className="w-9 h-9 rounded-xl bg-[#4A5D4E] flex items-center justify-center">
            <ScanLine size={18} className="text-[#F9F8F6]" />
          </div>
          <div className="leading-tight">
            <p className="font-heading font-bold text-[#1A2421] text-lg">DermaSight</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#5C6B64]">
              HAM10000 · 7 Class
            </p>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm text-[#5C6B64]">
          <a href="#analysis" className="hover:text-[#1A2421]" data-testid="nav-analyze">
            Analyze
          </a>
          <a href="#classes" className="hover:text-[#1A2421]" data-testid="nav-classes">
            Classes
          </a>
          <a
            href="https://github.com/ChetanGautam090/project_one"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#1A2421]"
            data-testid="nav-source"
          >
            Source
          </a>
        </nav>

        <a href="#analysis" className="btn-primary !py-2 !px-5 text-sm" data-testid="cta-header">
          Start scan
        </a>
      </div>
    </header>
  );
}
