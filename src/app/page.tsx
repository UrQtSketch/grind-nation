"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Zap,
  Shield,
  Layers,
  Clock,
  ArrowRight,
  Send,
  MessageCircle,
  Mail,
  Activity,
  CheckCircle2,
  TrendingUp,
  Sparkles,
} from "lucide-react";

interface StockData {
  availableStockK: number;
  defaultRatePerK: number;
  isOrdersOpen: boolean;
  telegramHandle: string;
  whatsappNumber: string;
  contactEmail: string;
}

export default function HomePage() {
  const [stockData, setStockData] = useState<StockData>({
    availableStockK: 91380,
    defaultRatePerK: 50,
    isOrdersOpen: true,
    telegramHandle: "sketchx22",
    whatsappNumber: "918920598379",
    contactEmail: "admin@grindnation.shop",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStock() {
      try {
        const res = await fetch("/api/stock");
        if (res.ok) {
          const data = await res.json();
          setStockData(data);
        }
      } catch (err) {
        console.error("Failed to load live stock", err);
      } finally {
        setLoading(false);
      }
    }
    loadStock();

    // Auto-refresh live stock every 20 seconds
    const interval = setInterval(loadStock, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Hero Copy + Stock Card + CTA */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-xs font-mono font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] -ml-2.5" />
            LIVE STOCK AVAILABLE • INSTANT DELIVERY
          </div>

          {/* Heading */}
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white uppercase font-mono leading-none">
              DELIVER POPULARITY <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FF88] via-[#00FFCC] to-[#A855F7]">
                AT SCALE
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl font-normal leading-relaxed mt-2">
              Next-generation high-volume popularity distribution infrastructure. 
              Real-time processing, guaranteed account safety, and instant delivery to your in-game profile.
            </p>
          </div>

          {/* Live Stock Display Card */}
          <div className="cyber-card p-6 rounded-xl border border-[#00FF88]/20 bg-[#0F1420]/80 relative overflow-hidden group">
            {/* Corner Deco */}
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00FF88]/60" />
            <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-[#00FF88]/10 rounded-full blur-2xl group-hover:bg-[#00FF88]/20 transition-all" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col">
                <span className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-[#00FF88]" />
                  Verified Reserve Stock
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-mono font-black text-white tracking-tight">
                    {loading ? "---,---" : stockData.availableStockK.toLocaleString()}
                  </span>
                  <span className="text-xl font-mono font-bold text-[#00FF88]">K</span>
                  <span className="text-xs text-slate-400 font-mono">
                    ({loading ? "---" : (stockData.availableStockK * 1000).toLocaleString()} Popularity)
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:items-end">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                  <span className="text-slate-400">Current Rate:</span>
                  <span className="text-[#00FF88] font-bold">
                    ₹{stockData.defaultRatePerK} / K
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <span className={`w-2 h-2 rounded-full ${stockData.isOrdersOpen ? "bg-[#00FF88]" : "bg-red-500"}`} />
                  <span>Orders {stockData.isOrdersOpen ? "ONLINE" : "PAUSED"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/order"
              className="px-8 py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold tracking-wider text-sm clip-corner flex items-center gap-3 transition-all glow-green hover:translate-x-1"
            >
              <span>CREATE ORDER</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </Link>

            <Link
              href="/track"
              className="px-6 py-3.5 border border-white/15 hover:border-[#00FF88]/40 bg-white/[0.03] text-white hover:text-[#00FF88] font-mono text-sm rounded transition-all flex items-center gap-2"
            >
              <Activity className="w-4 h-4 text-[#00FF88]" />
              <span>Track Existing Order</span>
            </Link>
          </div>

          {/* Quick Contact Bar */}
          <div className="mt-2 cyber-card p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
            <div className="text-slate-400 flex items-center gap-2">
              <span className="text-white font-bold">Direct Support:</span>
              <span>Need custom batch or instant slot?</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={`https://t.me/${stockData.telegramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-300 hover:text-[#00FF88] flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5 text-[#00FF88]" />
                @{stockData.telegramHandle}
              </a>
              <span className="text-slate-600">|</span>
              <a
                href={`https://wa.me/${stockData.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-300 hover:text-[#00FF88] flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#00FF88]" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: 2x2 Feature Bento Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: INSTANT */}
          <div className="cyber-card p-5 rounded-xl relative overflow-hidden group">
            <div className="w-2 h-2 absolute top-3 right-3 bg-[#00FF88] rounded-full group-hover:scale-125 transition-transform" />
            <div className="w-10 h-10 rounded-lg bg-[#00FF88]/10 border border-[#00FF88]/20 flex items-center justify-center text-[#00FF88] mb-3">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-mono font-bold text-white tracking-wider mb-1">
              INSTANT
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Real-time order intake and automated queue dispatch within minutes of confirmation.
            </p>
          </div>

          {/* Card 2: SCALABLE */}
          <div className="cyber-card p-5 rounded-xl relative overflow-hidden group">
            <div className="w-2 h-2 absolute top-3 right-3 bg-[#A855F7] rounded-full group-hover:scale-125 transition-transform" />
            <div className="w-10 h-10 rounded-lg bg-[#A855F7]/10 border border-[#A855F7]/20 flex items-center justify-center text-[#A855F7] mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-mono font-bold text-white tracking-wider mb-1">
              SCALABLE
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Handle single 10K orders up to massive 1,000K tournament & leaderboard pushes smoothly.
            </p>
          </div>

          {/* Card 3: SECURE */}
          <div className="cyber-card p-5 rounded-xl relative overflow-hidden group">
            <div className="w-2 h-2 absolute top-3 right-3 bg-[#00FF88] rounded-full group-hover:scale-125 transition-transform" />
            <div className="w-10 h-10 rounded-lg bg-[#00FF88]/10 border border-[#00FF88]/20 flex items-center justify-center text-[#00FF88] mb-3">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-mono font-bold text-white tracking-wider mb-1">
              SECURE
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              No account login required. We only need your public Character UID to send gifts safely.
            </p>
          </div>

          {/* Card 4: RELIABLE */}
          <div className="cyber-card p-5 rounded-xl relative overflow-hidden group">
            <div className="w-2 h-2 absolute top-3 right-3 bg-[#A855F7] rounded-full group-hover:scale-125 transition-transform" />
            <div className="w-10 h-10 rounded-lg bg-[#A855F7]/10 border border-[#A855F7]/20 flex items-center justify-center text-[#A855F7] mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-mono font-bold text-white tracking-wider mb-1">
              RELIABLE
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              99.9% uptime with direct admin verification and real-time live order tracking.
            </p>
          </div>
        </div>
      </div>

      {/* ================= PROMINENT TRUST & PERFORMANCE SHOWCASE SECTION ================= */}
      <section className="mt-24 pt-12 border-t border-white/10 relative">
        {/* Ambient glow behind the cards */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-32 bg-[#00FF88]/05 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-[11px] font-mono font-bold tracking-wider uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Operational Excellence &bull; Proven Delivery Benchmark</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-mono font-black text-white tracking-wider uppercase">
            WHY GAMERS RELY ON GRINDNATION
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm font-mono mt-2">
            Built from the ground up for zero account risk, automated execution queues, and round-the-clock competitive gaming support.
          </p>
        </div>

        {/* 3 Prominent Glowing Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 24/7 Operations */}
          <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-[#00FF88]/40 bg-[#0F1420]/90 relative overflow-hidden group transition-all hover:-translate-y-1">
            {/* Top right corner neon accent */}
            <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-[#00FF88]/40 group-hover:border-[#00FF88] transition-colors" />
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#00FF88]/10 rounded-full blur-2xl group-hover:bg-[#00FF88]/20 transition-all" />

            {/* Badge & Icon */}
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#00FF88]/10 border border-[#00FF88]/30 flex items-center justify-center text-[#00FF88] glow-green-sm">
                <Clock className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#00FF88]/10 border border-[#00FF88]/20 text-[#00FF88] text-[10px] font-mono font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
                Always Online
              </span>
            </div>

            {/* Big Stat */}
            <div className="mb-2">
              <span className="text-3xl sm:text-4xl font-mono font-black text-white tracking-tight block">
                24/7
              </span>
              <span className="text-sm font-mono font-bold text-[#00FF88] uppercase tracking-wider">
                Operations
              </span>
            </div>

            {/* Subheading & Description */}
            <h3 className="text-sm font-mono font-bold text-slate-200 mb-2">
              Round-the-clock delivery execution
            </h3>
            <p className="text-slate-400 text-xs font-mono leading-relaxed mb-4">
              Leaderboard and tournament pushes never sleep. Our dispatch infrastructure processes orders throughout the day and night without downtime.
            </p>

            {/* Feature highlights */}
            <div className="border-t border-white/5 pt-4 space-y-2 text-[11px] font-mono text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88]" />
                <span>Continuous 24/7 automated queue dispatch</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88]" />
                <span>Late-night scrim &amp; title rush delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88]" />
                <span>Direct WhatsApp &amp; Telegram coordination</span>
              </div>
            </div>
          </div>

          {/* Card 2: < 1 min Processing */}
          <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-cyan-400/40 bg-[#0F1420]/90 relative overflow-hidden group transition-all hover:-translate-y-1">
            <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-cyan-400/40 group-hover:border-cyan-400 transition-colors" />
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all" />

            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Zap className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Ultra Fast
              </span>
            </div>

            <div className="mb-2">
              <span className="text-3xl sm:text-4xl font-mono font-black text-white tracking-tight block">
                &lt; 1 MIN
              </span>
              <span className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Processing Speed
              </span>
            </div>

            <h3 className="text-sm font-mono font-bold text-slate-200 mb-2">
              Fast intake and dispatch queues
            </h3>
            <p className="text-slate-400 text-xs font-mono leading-relaxed mb-4">
              Zero wait time. Orders are verified against real-time stock balances and queued for instant character profile delivery in seconds.
            </p>

            <div className="border-t border-white/5 pt-4 space-y-2 text-[11px] font-mono text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Instant automated queue entry</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Live status tracking on /track &amp; My Orders</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Direct in-game gift transfer execution</span>
              </div>
            </div>
          </div>

          {/* Card 3: 100% Satisfaction & Safety */}
          <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-[#A855F7]/40 bg-[#0F1420]/90 relative overflow-hidden group transition-all hover:-translate-y-1">
            <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-[#A855F7]/40 group-hover:border-[#A855F7] transition-colors" />
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#A855F7]/10 rounded-full blur-2xl group-hover:bg-[#A855F7]/20 transition-all" />

            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#A855F7]/10 border border-[#A855F7]/30 flex items-center justify-center text-[#A855F7]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#A855F7]/10 border border-[#A855F7]/20 text-[#A855F7] text-[10px] font-mono font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] animate-pulse" />
                100% Safe
              </span>
            </div>

            <div className="mb-2">
              <span className="text-3xl sm:text-4xl font-mono font-black text-white tracking-tight block">
                100%
              </span>
              <span className="text-sm font-mono font-bold text-[#A855F7] uppercase tracking-wider">
                Satisfaction Guaranteed
              </span>
            </div>

            <h3 className="text-sm font-mono font-bold text-slate-200 mb-2">
              Guaranteed safe in-game transfers
            </h3>
            <p className="text-slate-400 text-xs font-mono leading-relaxed mb-4">
              Your account security is our highest priority. All popularity transfers are made strictly via public Character UID without touching login credentials.
            </p>

            <div className="border-t border-white/5 pt-4 space-y-2 text-[11px] font-mono text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                <span>Zero password or game login required</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                <span>100% safe &amp; ban-free in-game gift delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                <span>Accurate popularity unit count guaranteed</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
