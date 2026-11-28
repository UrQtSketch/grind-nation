"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Zap,
  ArrowRight,
  Send,
  MessageCircle,
  Mail,
  Activity,
  TrendingUp,
  Sparkles,
  Gamepad2,
  ShoppingBag,
  Flame,
  Check,
} from "lucide-react";

import { StockConfig } from "@/lib/types";
import CustomerReviews from "@/components/CustomerReviews";
import LiveCyberRadar from "@/components/LiveCyberRadar";

interface StockData extends Partial<StockConfig> {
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
          setStockData((prev) => ({
            ...prev,
            ...data,
          }));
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
      accentColor: "#FFB800",
      glowClass: "group-hover:border-amber-400/50 group-hover:shadow-[0_0_30px_rgba(255,184,0,0.2)]",
      badge: "POPULAR &bull; LIVE STOCK",
      badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/30",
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
      ctaHoverClass: "hover:bg-[#FFB800] hover:text-black hover:border-[#FFB800] hover:shadow-[0_0_20px_rgba(255,184,0,0.4)]",
      href: "/order?service=popularity",
    },
    {
      id: "bgmi_id",
      title: "BGMI Level 1 Scrim IDs",
      subtitle: "Fresh Unranked Scrim Smurfs",
      icon: Gamepad2,
      accentColor: "#00F0FF",
      glowClass: "group-hover:border-cyan-400/50 group-hover:shadow-[0_0_30px_rgba(0,240,255,0.25)]",
      badge: `₹${stockData.bgmiIdRate ?? 6} / ID &bull; ANY QUANTITY`,
      badgeColor: "bg-cyan-500/10 text-cyan-300 border-cyan-400/30",
      price: `₹${stockData.bgmiIdRate ?? 6} / ID`,
      priceSub: "Custom quantity (buy 1 to 500+)",
      stock: `${loading ? "---" : (stockData.bgmiLevel1Stock ?? 500)}+ Accounts Ready`,
      desc: `Fresh unranked Level 1 accounts with clean KD and untouched stats. Buy as many as you want at ₹${stockData.bgmiIdRate ?? 6}/ID for competitive tier scrims and smurfing.`,
      features: [
        "Fresh clean stats & 0 games played",
        "Untouched KD ready for scrim verification",
        "Order custom quantity (1 to 500+ accounts)",
        "Fast credential delivery via WhatsApp/Telegram",
      ],
      ctaText: "BUY LEVEL 1 IDS",
      ctaHoverClass: "hover:bg-[#00F0FF] hover:text-black hover:border-[#00F0FF] hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]",
      href: "/order?service=bgmi_id",
    },
    {
      id: "twitter_id",
      title: "Twitter (X) Fresh Accounts",
      subtitle: "Direct BGMI Link Accounts",
      icon: Send,
      accentColor: "#A855F7",
      glowClass: "group-hover:border-purple-400/50 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.25)]",
      badge: `₹${stockData.twitterIdRate ?? 6} / ID &bull; NO PHONE LOCK`,
      badgeColor: "bg-purple-500/10 text-purple-300 border-purple-400/30",
      price: `₹${stockData.twitterIdRate ?? 6} / ID`,
      priceSub: "Custom quantity (buy 1 to 500+)",
      stock: `${loading ? "---" : (stockData.twitterFreshStock ?? 500)}+ Accounts Ready`,
      desc: `Clean, email-verified Twitter/X accounts ready for direct linking to BGMI. Zero phone number locks, no OTP loops, and buy as many as you need at ₹${stockData.twitterIdRate ?? 6}/ID.`,
      features: [
        "Email verified with full access credentials",
        "Zero phone number binding or verification locks",
        "Order custom quantity (1 to 500+ accounts)",
        "Instant link to BGMI / Krafton games",
      ],
      ctaText: "GET TWITTER ACCOUNTS",
      ctaHoverClass: "hover:bg-[#A855F7] hover:text-white hover:border-[#A855F7] hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]",
      href: "/order?service=twitter_id",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 sm:pb-20">
      {/* ================= HERO SECTION ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Column: Hero Text & Action Buttons */}
        <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-6 text-left items-start">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-gradient-to-r from-[#FF007A]/10 via-[#8B5CF6]/10 to-[#00F0FF]/10 border border-[#8B5CF6]/30 text-slate-200 text-[11px] sm:text-xs font-mono font-semibold tracking-wide shadow-[0_0_15px_rgba(139,92,246,0.15)]">
            <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-ping shrink-0" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF007A] -ml-2.5 shrink-0" />
            <span>ALL GAMING SERVICES LIVE &bull; 24/7 INSTANT DISPATCH</span>
          </div>

          {/* Heading */}
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-black tracking-tight text-white uppercase font-mono leading-none">
              ESPORTS ASSETS &amp; POPULARITY <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF007A] via-[#A855F7] to-[#00F0FF]">
                AT SCALE
              </span>
            </h1>
            <p className="text-slate-400 text-xs sm:text-base max-w-xl font-normal leading-relaxed mt-1 sm:mt-2">
              India&apos;s premier competitive gaming store. Instant BGMI Popularity, Fresh Level 1 Scrim Accounts, 
              and clean Twitter link IDs @ ₹6/ID with zero phone lock. Zero ban risk, verified stock, and 24/7 execution.
            </p>
          </div>

          {/* Action Buttons (Full-width thumb targets on mobile) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 w-full sm:w-auto">
            <Link
              href="/order"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 bg-gradient-to-r from-[#FF007A] via-[#8B5CF6] to-[#00F0FF] hover:opacity-95 text-white font-mono font-black tracking-wider text-xs sm:text-sm clip-corner flex items-center justify-center gap-2.5 sm:gap-3 transition-all shadow-[0_0_25px_rgba(139,92,246,0.35)] hover:shadow-[0_0_35px_rgba(0,240,255,0.45)] active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
              <span>EXPLORE ALL SERVICES &bull; ORDER</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </Link>

            <Link
              href="/track"
              className="w-full sm:w-auto px-5 sm:px-6 py-3.5 border border-cyan-500/30 hover:border-cyan-400 bg-white/[0.03] text-white hover:text-[#00F0FF] font-mono text-xs sm:text-sm rounded transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,240,255,0.1)] active:scale-[0.98]"
            >
              <Activity className="w-4 h-4 text-[#00F0FF]" />
              <span>Track Existing Order</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Live Holographic Cyber Radar Animation */}
        <div className="lg:col-span-6 w-full">
          <LiveCyberRadar isOrdersOpen={stockData.isOrdersOpen} />
        </div>
      </div>

      {/* ================= MULTI-SERVICE GAMING CATALOG SHOWCASE GRID (PART 2) ================= */}
      <section className="mt-24 pt-12 border-t border-white/10 relative" id="services">
        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-3/4 h-64 bg-gradient-to-r from-amber-500/08 via-[#8B5CF6]/08 to-[#00F0FF]/08 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-white text-[11px] font-mono font-bold tracking-wider uppercase mb-3">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>FULL GAMING SERVICES &bull; VERIFIED STOCK CATALOG</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-mono font-black text-white tracking-wider uppercase">
            CHOOSE YOUR SERVICE
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm font-mono mt-2 leading-relaxed">
            Select any gaming product below to configure your order. Instant QR payment via UPI, mandatory UTR verification, and prompt dispatch.
          </p>
        </div>

        {/* 3-Item Service Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICES.map((srv) => {
            const Icon = srv.icon;

            return (
              <div
                key={srv.id}
                className={`cyber-card rounded-2xl p-6 sm:p-7 border border-white/10 bg-[#0F1420]/90 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 ${srv.glowClass}`}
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
                    className={`w-full py-3 rounded font-mono font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all border bg-white/[0.04] text-white border-white/10 ${srv.ctaHoverClass}`}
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

      {/* ================= LIVE CUSTOMER REVIEWS & ESPORTS COMMUNITY TICKER ================= */}
      <CustomerReviews />
    </div>
  );
}
