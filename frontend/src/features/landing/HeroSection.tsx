import React, { useState } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  TrendingUp, 
  Layers, 
  MousePointer2,
  Mail,
  Cpu
} from 'lucide-react';

interface HeroSectionProps {
  onOpenDemo: () => void;
  onNavigateDashboard: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenDemo, onNavigateDashboard }) => {
  const [email, setEmail] = useState('');
  const [waitlistSuccess, setWaitlistSuccess] = useState(false);

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setWaitlistSuccess(true);
    setTimeout(() => {
      setWaitlistSuccess(false);
      setEmail('');
    }, 4000);
  };

  return (
    <section className="relative pt-32 pb-24 md:pt-40 md:pb-36 overflow-hidden bg-mesh-glow">
      {/* Background ambient lighting and fine sparkle particles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] bg-gradient-to-tr from-brand-300/35 via-purple-200/30 to-indigo-100/20 blur-3xl rounded-full pointer-events-none -z-10" />
      <div className="absolute top-16 left-8 w-80 h-80 bg-brand-200/25 blur-3xl rounded-full pointer-events-none -z-10" />
      <div className="absolute top-24 right-8 w-80 h-80 bg-purple-300/25 blur-3xl rounded-full pointer-events-none -z-10" />

      {/* Subtle floating ambient particle markers */}
      <div className="absolute top-48 left-[15%] w-1.5 h-1.5 bg-brand-400 rounded-full blur-[0.5px] opacity-70 animate-pulse" />
      <div className="absolute top-36 right-[18%] w-2 h-2 bg-purple-400 rounded-full blur-[0.5px] opacity-60 animate-ping" style={{ animationDuration: '3s' }} />
      <div className="absolute top-72 right-[12%] w-1.5 h-1.5 bg-indigo-400 rounded-full blur-[0.5px] opacity-50" />
      <div className="absolute top-80 left-[10%] w-2 h-2 bg-brand-500 rounded-full blur-[0.5px] opacity-40 animate-pulse" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
        
        {/* Top Badges */}
        <div className="inline-flex items-center gap-2 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-slate-200/80 shadow-sm text-xs font-semibold text-slate-700">
            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold">
              ⚡
            </span>
            <span>AI Invoice Search</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs font-bold shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>AI Pro</span>
          </div>
        </div>

        {/* Hero Title: Crisp, balanced typography */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight max-w-3xl mx-auto leading-[1.18]">
          Take Full Control of Your Invoices <br />
          <span className="bg-gradient-to-r from-brand-700 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Search &amp; Audit Like a Pro
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-sm sm:text-base md:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
          Instantly extract line items, verify taxes, and query every word inside your financial documents with AI precision.
        </p>

        {/* Floating Waitlist / Quick Access input bar */}
        <div className="mt-8 max-w-md mx-auto relative z-20">
          <form 
            onSubmit={handleWaitlistSubmit}
            className="glass-card rounded-2xl p-1.5 flex items-center gap-2 border border-slate-200/90 shadow-xl shadow-brand-500/5 hover:border-brand-300 transition-all"
          >
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 ml-1">
              <Mail className="w-4 h-4" />
            </div>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Write your E-mail address"
              required
              className="flex-1 bg-transparent border-none text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none px-2"
            />

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-brand-700 transition-colors shadow-md shrink-0 active:scale-95"
            >
              {waitlistSuccess ? 'Joined!' : 'Join Waitlist'}
            </button>
          </form>

          {/* Mouse cursor pointer pointing at the button (matches reference photo) */}
          <div className="hidden sm:inline-flex absolute -bottom-6 right-2 items-center gap-1 bg-slate-900 text-white text-[10px] font-semibold py-0.5 px-2 rounded-full shadow-md animate-float-slow">
            <MousePointer2 className="w-2.5 h-2.5 -rotate-45 fill-white" />
            <span>Instant Access</span>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            onClick={onNavigateDashboard}
            className="px-5 py-2.5 rounded-full bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/25 hover:bg-brand-700 transition-all flex items-center gap-1.5"
          >
            <span>Explore Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenDemo}
            className="px-5 py-2.5 rounded-full bg-white text-slate-700 border border-slate-200/90 text-xs font-semibold hover:bg-slate-50 transition-all"
          >
            Request a Demo
          </button>
        </div>

        {/* ============================================================== */}
        {/* RECTANGULAR INTELLIGENCE CONSOLE (Replaces the half-moon shape) */}
        {/* ============================================================== */}
        <div className="relative mt-16 max-w-5xl mx-auto">
          
          {/* Subtle Backlight glow */}
          <div className="absolute inset-x-12 -top-6 h-64 bg-gradient-to-r from-brand-300/40 via-purple-300/30 to-indigo-300/40 blur-3xl rounded-3xl -z-10" />

          {/* Clean Modern Rectangular Showcase Container */}
          <div className="relative rounded-3xl glass-card border border-white/90 shadow-2xl overflow-hidden p-6 sm:p-8 bg-gradient-to-b from-white/95 via-white/90 to-brand-50/40">
            
            {/* Top Bar of the Showcase Rectangle */}
            <div className="flex flex-wrap items-center justify-between pb-6 border-b border-slate-100 gap-4">
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-brand-500/20 font-bold">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">InvoiceLens Live Stream</h3>
                  <p className="text-xs text-slate-400">Amazon Bedrock multi-modal parsing &amp; content index</p>
                </div>
              </div>

              {/* Status pill tags */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Pipeline Active</span>
                </span>
                <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                  Latency: 38ms
                </span>
              </div>
            </div>

            {/* 3-Column Rectangular Dashboard Deck (Left: Feeds, Center: Density Graph, Right: Metrics & Sparkline) */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              
              {/* Column 1: Live Invoice Feeds (like "Stock Currently Prices" in the reference) */}
              <div className="md:col-span-4 bg-white/80 rounded-2xl p-4 border border-slate-200/80 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-900">Recent Extracted Invoices</span>
                    <span className="text-[10px] text-brand-600 font-bold bg-brand-50 px-2 py-0.5 rounded-full">
                      Live
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {/* Item 1 */}
                    <div className="p-2.5 rounded-xl bg-slate-50/80 hover:bg-slate-50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                          AW
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Amazon Web Services</p>
                          <p className="text-[10px] text-slate-400">EC2 &amp; S3 Storage</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-slate-900 block font-mono">$1,842.50</span>
                        <span className="text-[10px] text-emerald-600 font-semibold">+20% VAT</span>
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="p-2.5 rounded-xl bg-slate-50/80 hover:bg-slate-50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                          DL
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Dell Technologies</p>
                          <p className="text-[10px] text-slate-400">Precision 5680 (×2)</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-slate-900 block font-mono">$8,450.00</span>
                        <span className="text-[10px] text-emerald-600 font-semibold">+19% MwSt</span>
                      </div>
                    </div>

                    {/* Item 3 */}
                    <div className="p-2.5 rounded-xl bg-slate-50/80 hover:bg-slate-50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-xs">
                          DD
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Datadog APM</p>
                          <p className="text-[10px] text-slate-400">Continuous Ingest</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-slate-900 block font-mono">$620.00</span>
                        <span className="text-[10px] text-slate-400 font-semibold">Reverse Chg</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>S3 KMS Encrypted</span>
                  <span className="font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                </div>
              </div>

              {/* Column 2: Center Candlestick / AI Parsing Graph (Inspired by center chart) */}
              <div className="md:col-span-5 bg-white/80 rounded-2xl p-4 border border-slate-200/80 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900">Extracted Content Density</span>
                    <span className="text-[10px] font-mono text-slate-400">Tokens/Sec</span>
                  </div>

                  {/* Visual Candlestick / Bar Columns Simulation */}
                  <div className="h-36 flex items-end justify-between gap-2 pt-4 px-2">
                    {[
                      { h: '65%', green: true },
                      { h: '85%', green: true },
                      { h: '45%', green: false },
                      { h: '95%', green: true },
                      { h: '70%', green: true },
                      { h: '55%', green: false },
                      { h: '90%', green: true },
                      { h: '100%', green: true },
                    ].map((bar, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                        {/* Upper wick */}
                        <div className={`w-[1px] h-3 ${bar.green ? 'bg-brand-500' : 'bg-slate-300'}`} />
                        {/* Candlestick body */}
                        <div 
                          className={`w-full rounded-sm transition-all duration-300 ${
                            bar.green 
                              ? 'bg-gradient-to-t from-brand-600 to-brand-400 shadow-sm shadow-brand-500/20' 
                              : 'bg-slate-200'
                          }`}
                          style={{ height: bar.h }}
                        />
                        {/* Lower wick */}
                        <div className={`w-[1px] h-2 ${bar.green ? 'bg-brand-500' : 'bg-slate-300'}`} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 p-2.5 rounded-xl bg-brand-50/70 border border-brand-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-brand-600" />
                    <span className="font-semibold text-brand-900 text-[11px]">Claude 3.5 Sonnet Vision</span>
                  </div>
                  <span className="text-[11px] font-bold text-brand-700">99.8% Match</span>
                </div>
              </div>

              {/* Column 3: Stats & Accuracy Curve (like "Bitcoin Price $98,485.64" in reference) */}
              <div className="md:col-span-3 bg-white/80 rounded-2xl p-4 border border-slate-200/80 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-500">Indexed Value</span>
                    <span className="text-[10px] font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">
                      Last 30 days
                    </span>
                  </div>

                  <div className="mt-1">
                    <div className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                      $98,485.64
                    </div>
                    <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>+3,218.31 (5.61%)</span>
                    </div>
                  </div>

                  {/* Sparkline curve visual with glowing dot */}
                  <div className="relative mt-5 h-20 w-full flex items-end">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                      <defs>
                        <linearGradient id="gradientCurve" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 35 Q 25 32, 45 20 T 80 8 T 100 2"
                        fill="none"
                        stroke="#7c3aed"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="80" cy="8" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                    </svg>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>14,892 Line Items</span>
                  <span className="font-bold text-slate-800">42ms Query</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
