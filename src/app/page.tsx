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
  Gamepad2,
  Crown,
  Diamond,
  ShoppingBag,
  Flame,
  Check,
} from "lucide-react";

interface StockData {
  availableStockK: number;
  defaultRatePerK: number;
  isOrdersOpen: boolean;
  bgmiLevel1Stock: number;
  twitterFreshStock: number;
  telegramHandle: string;
  whatsappNumber: string;
  contactEmail: string;
}

export default function HomePage() {
  const [stockData, setStockData] = useState<StockData>({
    availableStockK: 91380,
    defaultRatePerK: 50,
    isOrdersOpen: true,
    bgmiLevel1Stock: 48,
    twitterFreshStock: 120,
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
          setStockData({
            availableStockK: data.availableStockK ?? 91380,
            defaultRatePerK: data.defaultRatePerK ?? 50,
            isOrdersOpen: data.isOrdersOpen ?? true,
            bgmiLevel1Stock: data.bgmiLevel1Stock ?? 48,
            twitterFreshStock: data.twitterFreshStock ?? 120,
            telegramHandle: data.telegramHandle || "sketchx22",
            whatsappNumber: data.whatsappNumber || "918920598379",
            contactEmail: data.contactEmail || "admin@grindnation.shop",
          });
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

  const SERVICES = [
    {
      id: "popularity",
      title: "BGMI Popularity Delivery",
      subtitle: "Instant In-Game Profile Gifts",
      icon: Zap,
      accentColor: "#00FF88",
      glowClass: "group-hover:border-[#00FF88]/50 group-hover:shadow-[0_0_25px_rgba(0,255,136,0.15)]",
      badge: "POPULAR &bull; LIVE STOCK",
      badgeColor: "bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]/30",
      price: `₹${stockData.defaultRatePerK} / 1K`,
      priceSub: "Scalable up to 1,000K+",
      stock: `${loading ? "---" : stockData.availableStockK.toLocaleString()}K Units Ready`,
      desc: "Supercharge your in-game profile rank. Delivered via verified public Character UID gift transfers without touching your login credentials.",
      features: [
        "Instant queue intake (< 1 min)",
        "Zero password/login required",
        "100% ban-safe public gift transfer",
        "Direct tracking on /track & My Orders",
      ],
      ctaText: "ORDER POPULARITY",
      href: "/order?service=popularity",
    },
    {
      id: "bgmi_id",
      title: "BGMI Level 1 Scrim IDs",
      subtitle: "Fresh Unranked Scrim Smurfs",
      icon: Gamepad2,
      accentColor: "#06B6D4",
      glowClass: "group-hover:border-cyan-400/50 group-hover:shadow-[0_0_25px_rgba(6,182,212,0.15)]",
      badge: "ESPORTS READY &bull; FRESH",
      badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
      price: "From ₹49",
      priceSub: "Singles, 3x, 5x & 10x Team Packs",
      stock: `${loading ? "---" : stockData.bgmiLevel1Stock}+ Accounts Ready`,
      desc: "Fresh unranked Level 1 accounts with clean KD and untouched stats. Ready immediately for competitive tier scrims, tournaments, and smurfing.",
      features: [
        "Fresh clean stats & 0 games played",
        "Untouched KD ready for scrim verification",
        "Fast credential delivery via WhatsApp/Telegram",
        "Bulk team packs starting at ₹349 for 10x",
      ],
      ctaText: "BUY LEVEL 1 IDS",
      href: "/order?service=bgmi_id",
    },
    {
      id: "twitter_id",
      title: "Twitter (X) Fresh Accounts",
      subtitle: "Direct BGMI Link Accounts",
      icon: Send,
      accentColor: "#38BDF8",
      glowClass: "group-hover:border-sky-400/50 group-hover:shadow-[0_0_25px_rgba(56,189,248,0.15)]",
      badge: "NO PHONE LOCK &bull; VERIFIED",
      badgeColor: "bg-sky-500/10 text-sky-400 border-sky-500/30",
      price: "From ₹35",
      priceSub: "1x, 3x, 5x & 10x Reseller Packs",
      stock: `${loading ? "---" : stockData.twitterFreshStock}+ Accounts Ready`,
      desc: "Clean, email-verified Twitter/X accounts ready for direct linking to BGMI. Zero phone number locks, no OTP loops, and instant credential dispatch.",
      features: [
        "Email verified with full access credentials",
        "Zero phone number binding or verification locks",
        "Instant link to BGMI / Krafton games",
        "Wholesale reseller packs starting at ₹299 for 10x",
      ],
      ctaText: "GET TWITTER ACCOUNTS",
      href: "/order?service=twitter_id",
    },
    {
      id: "gold_id",
      title: "BGMI Gold ID Making",
      subtitle: "Prestige Tier + Stylized Names",
      icon: Crown,
      accentColor: "#F59E0B",
      glowClass: "group-hover:border-amber-400/50 group-hover:shadow-[0_0_25px_rgba(245,158,11,0.15)]",
      badge: "CUSTOM CRAFTED &bull; PRESTIGE",
      badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/30",
      price: "From ₹199",
      priceSub: "Custom, Combo & Clan Packs",
      stock: "Custom Order (30m Crafting)",
      desc: "Make your presence felt with a custom crafted Gold Tier account featuring stylized fonts, custom symbols, and optional popularity starter bundles.",
      features: [
        "Custom stylized IGN with Japanese/aesthetic symbols",
        "Gold tier account setup completed",
        "Optional 10K Popularity combo bundle (₹449)",
        "Clan squad matching batch available (3 IDs)",
      ],
      ctaText: "CRAFT GOLD ID",
      href: "/order?service=gold_id",
    },
    {
      id: "bgmi_uc",
      title: "BGMI UC Packs & Top-Up",
      subtitle: "Direct Character UID Recharge",
      icon: Diamond,
      accentColor: "#A855F7",
      glowClass: "group-hover:border-purple-500/50 group-hover:shadow-[0_0_25px_rgba(168,85,247,0.15)]",
      badge: "DIRECT UID &bull; BONUS UC",
      badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/30",
      price: "From ₹75",
      priceSub: "60 UC up to 3,850 UC Whales",
      stock: "Direct UID Top-Up Available",
      desc: "Official Unknown Cash (UC) top-up delivered directly to your Character UID. Get your Royal Pass, elite crate spins, and premium weapon upgrades safely.",
      features: [
        "Direct UID top-up (no game login needed)",
        "Royal Pass 385 UC pack available @ ₹380",
        "High-value whale packs with maximum bonus UC",
        "100% verified & ban-safe top-up pathway",
      ],
      ctaText: "TOP-UP UC NOW",
      href: "/order?service=bgmi_uc",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
      {/* ================= HERO SECTION ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Hero Copy + Stock Card + CTA */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-xs font-mono font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] -ml-2.5" />
            ALL GAMING SERVICES LIVE &bull; 24/7 INSTANT DISPATCH
          </div>

          {/* Heading */}
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white uppercase font-mono leading-none">
              ESPORTS ASSETS &amp; POPULARITY <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FF88] via-cyan-400 to-[#A855F7]">
                AT SCALE
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl font-normal leading-relaxed mt-2">
              India&apos;s premier competitive gaming store. Instant BGMI Popularity, Fresh Level 1 Scrim Accounts, 
              clean Twitter link IDs, custom Gold IDs, and direct UID UC top-up. Zero ban risk, verified stock, and 24/7 execution.
            </p>
          </div>

          {/* Live Multi-Asset Stock Display Card */}
          <div className="cyber-card p-6 rounded-xl border border-[#00FF88]/20 bg-[#0F1420]/90 relative overflow-hidden group">
            {/* Corner Deco */}
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00FF88]/60" />
            <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-[#00FF88]/10 rounded-full blur-2xl group-hover:bg-[#00FF88]/20 transition-all" />

            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
              <span className="text-xs uppercase font-mono tracking-widest text-slate-300 flex items-center gap-2 font-bold">
                <Activity className="w-4 h-4 text-[#00FF88]" />
                LIVE INVENTORY &amp; PRICING RADAR
              </span>
              <div className="flex items-center gap-1.5 text-[11px] font-mono">
                <span className={`w-2 h-2 rounded-full ${stockData.isOrdersOpen ? "bg-[#00FF88] animate-pulse" : "bg-red-500"}`} />
                <span className={stockData.isOrdersOpen ? "text-[#00FF88] font-bold" : "text-red-400 font-bold"}>
                  {stockData.isOrdersOpen ? "ONLINE (DISPATCHING)" : "PAUSED"}
                </span>
              </div>
            </div>

            {/* 3 Real-time Inventory counters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Popularity Reserve</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-mono font-black text-white">
                    {loading ? "---" : stockData.availableStockK.toLocaleString()}
                  </span>
                  <span className="text-sm font-mono font-bold text-[#00FF88]">K</span>
                </div>
                <span className="text-[10px] font-mono text-[#00FF88]">₹{stockData.defaultRatePerK} / 1K</span>
              </div>

              <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Level 1 IDs</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-mono font-black text-white">
                    {loading ? "---" : stockData.bgmiLevel1Stock}+
                  </span>
                  <span className="text-sm font-mono font-bold text-cyan-400">Ready</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400">From ₹49 / ID</span>
              </div>

              <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Twitter Accounts</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-mono font-black text-white">
                    {loading ? "---" : stockData.twitterFreshStock}+
                  </span>
                  <span className="text-sm font-mono font-bold text-sky-400">Ready</span>
                </div>
                <span className="text-[10px] font-mono text-sky-400">From ₹35 / Acc</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/order"
              className="px-8 py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold tracking-wider text-sm clip-corner flex items-center gap-3 transition-all glow-green hover:translate-x-1"
            >
              <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
              <span>EXPLORE ALL SERVICES &bull; ORDER</span>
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
              Real-time order intake and automated queue dispatch within minutes of payment verification.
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
              Handle single 10K orders up to massive 1,000K tournament &amp; leaderboard pushes smoothly.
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
              Zero login risk. Popularity and UC top-ups are processed strictly via public Character UID.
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
              99.9% uptime with direct admin verification, customer accounts, and real-time live order tracking.
            </p>
          </div>
        </div>
      </div>

      {/* ================= MULTI-SERVICE GAMING CATALOG SHOWCASE GRID (PART 2) ================= */}
      <section className="mt-24 pt-12 border-t border-white/10 relative" id="services">
        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-3/4 h-64 bg-[#00FF88]/05 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-[11px] font-mono font-bold tracking-wider uppercase mb-3">
            <Flame className="w-3.5 h-3.5" />
            <span>FULL GAMING SERVICES &bull; VERIFIED STOCK CATALOG</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-mono font-black text-white tracking-wider uppercase">
            CHOOSE YOUR SERVICE
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm font-mono mt-2 leading-relaxed">
            Select any gaming product below to configure your order. Instant QR payment via UPI, mandatory UTR verification, and prompt dispatch.
          </p>
        </div>

        {/* 5-Item Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((srv, idx) => {
            const Icon = srv.icon;
            const isFeatured = idx === 0;

            return (
              <div
                key={srv.id}
                className={`cyber-card rounded-2xl p-6 sm:p-7 border border-white/10 bg-[#0F1420]/90 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 ${srv.glowClass} ${
                  isFeatured ? "md:col-span-2 lg:col-span-1 border-[#00FF88]/30 bg-gradient-to-b from-[#0F1420] to-[#0A0D14]" : ""
                }`}
              >
                {/* Top Corner Neon Accent */}
                <div
                  className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 opacity-50 group-hover:opacity-100 transition-opacity"
                  style={{ borderColor: srv.accentColor }}
                />

                {/* Top Header */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center border"
                      style={{
                        backgroundColor: `${srv.accentColor}15`,
                        borderColor: `${srv.accentColor}30`,
                        color: srv.accentColor,
                      }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${srv.badgeColor}`}
                      dangerouslySetInnerHTML={{ __html: srv.badge }}
                    />
                  </div>

                  <div className="mb-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                      {srv.subtitle}
                    </span>
                    <h3 className="text-xl font-mono font-black text-white tracking-wide group-hover:text-white transition-colors">
                      {srv.title}
                    </h3>
                  </div>

                  <p className="text-slate-400 text-xs font-mono leading-relaxed mb-5">
                    {srv.desc}
                  </p>

                  {/* Feature Checklist */}
                  <div className="space-y-2 border-t border-white/5 pt-4 mb-6">
                    {srv.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                        <Check className="w-3.5 h-3.5 shrink-0" style={{ color: srv.accentColor }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Pricing & CTA */}
                <div className="border-t border-white/10 pt-4 mt-auto">
                  <div className="flex items-baseline justify-between mb-4">
                    <div>
                      <span className="text-2xl font-mono font-black text-white block">
                        {srv.price}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {srv.priceSub}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">Stock Status</span>
                      <span className="text-xs font-mono font-bold" style={{ color: srv.accentColor }}>
                        {srv.stock}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={srv.href}
                    className="w-full py-3 rounded font-mono font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all border group-hover:brightness-110"
                    style={{
                      backgroundColor: isFeatured ? "#00FF88" : "rgba(255,255,255,0.05)",
                      color: isFeatured ? "#000000" : "#FFFFFF",
                      borderColor: isFeatured ? "#00FF88" : "rgba(255,255,255,0.15)",
                    }}
                  >
                    <span>{srv.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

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
            Built from the ground up for zero account risk, customer verified dashboards, and round-the-clock competitive gaming support.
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
