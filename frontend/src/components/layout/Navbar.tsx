import React, { useState } from 'react';
import { Sparkles, ArrowRight, Menu, X, FileSearch } from 'lucide-react';

interface NavbarProps {
  onOpenDemo?: () => void;
  onNavigateDashboard?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDemo, onNavigateDashboard }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Search Preview', href: '#preview' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Demo', href: '#demo' },
  ];

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6">
      <nav className="max-w-5xl mx-auto glass-pill rounded-full px-5 py-2 flex items-center justify-between transition-all duration-300">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm ring-1 ring-slate-800/80 group-hover:bg-slate-800 transition-colors">
            <FileSearch className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="font-extrabold text-base tracking-tight text-slate-900">
            InvoiceIndex
          </span>
        </a>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={onOpenDemo}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 px-3.5 py-1.5 rounded-full transition-colors"
          >
            Request Demo
          </button>
          <button
            onClick={onNavigateDashboard}
            className="group relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-sm hover:bg-slate-800 hover:shadow transition-all duration-150 active:scale-95"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3 h-3 text-slate-300 group-hover:translate-x-0.5 group-hover:text-white transition-all" />
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 max-w-sm mx-auto glass-card rounded-2xl p-5 shadow-xl border border-slate-200/80 animate-in fade-in slide-in-from-top-2">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-700 hover:text-slate-950 py-2 px-3 rounded-lg hover:bg-slate-100/70 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDemo?.();
                }}
                className="w-full py-2 text-sm font-medium text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
              >
                Request Demo
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateDashboard?.();
                }}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-sm hover:bg-slate-800 flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Get Started Free</span>
                <Sparkles className="w-4 h-4 text-indigo-300" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
