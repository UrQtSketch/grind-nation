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

      {/* Trust & Metrics Strip */}
      <div className="mt-16 cyber-card rounded-xl p-6 border border-white/5 grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
        <div className="flex flex-col items-center justify-center gap-1 pt-4 md:pt-0">
          <div className="flex items-center gap-2 text-2xl font-mono font-black text-white">
            <Clock className="w-5 h-5 text-[#00FF88]" />
            24/7 Operations
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Round-the-clock delivery execution
          </span>
        </div>

        <div className="flex flex-col items-center justify-center gap-1 pt-4 md:pt-0">
          <div className="flex items-center gap-2 text-2xl font-mono font-black text-white">
            <Zap className="w-5 h-5 text-[#00FF88]" />
            &lt; 1 min Processing
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Fast intake and dispatch queues
          </span>
        </div>

        <div className="flex flex-col items-center justify-center gap-1 pt-4 md:pt-0">
          <div className="flex items-center gap-2 text-2xl font-mono font-black text-white">
            <CheckCircle2 className="w-5 h-5 text-[#00FF88]" />
            100% Satisfaction
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Guaranteed safe in-game transfers
          </span>
        </div>
      </div>
    </div>
  );
}
