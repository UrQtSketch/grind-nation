import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { ShieldCheck, Send, MessageCircle, Mail, Terminal, Activity } from "lucide-react";

export const metadata: Metadata = {
  title: "GRINDNATION | Premium Popularity Delivery Management",
  description: "Next-gen automated popularity delivery platform. Real-time processing, instant stock availability, and high-volume scalability.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="relative bg-[#090C12] text-slate-100 min-h-screen flex flex-col selection:bg-[#00FF88] selection:text-black">
        {/* Cyberpunk Ambient Glow Orbs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-[18%] -left-[10%] w-[550px] h-[550px] bg-[#00FF88]/10 rounded-full blur-[140px]" />
          <div className="absolute top-[40%] -right-[15%] w-[600px] h-[600px] bg-[#A855F7]/10 rounded-full blur-[160px]" />
          <div className="absolute -bottom-[20%] left-[25%] w-[500px] h-[500px] bg-[#00FF88]/08 rounded-full blur-[150px]" />
          <div className="absolute inset-0 cyber-grid opacity-60" />
        </div>

        {/* Global Header Navigation */}
        <header className="sticky top-0 z-50 backdrop-blur-md bg-[#090C12]/80 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#00FF88]/20 to-[#A855F7]/20 border border-[#00FF88]/40 flex items-center justify-center font-mono font-black text-lg text-[#00FF88] group-hover:scale-105 transition-all glow-green-sm">
                GN
              </div>
              <div className="flex flex-col">
                <span className="font-mono font-black tracking-wider text-lg text-white group-hover:text-[#00FF88] transition-colors">
                  GRINDNATION
                </span>
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#00FF88]/80 -mt-1">
                  Popularity Ops
                </span>
              </div>
            </Link>

            {/* Nav Links */}
            <nav className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/"
                className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-white transition-colors"
              >
                HOME
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-[#00FF88] border border-white/10 hover:border-[#00FF88]/40 rounded transition-all bg-white/[0.02]"
              >
                <Activity className="w-3.5 h-3.5 text-[#00FF88]" />
                TRACK ORDER
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-mono font-bold text-black bg-[#00FF88] hover:bg-[#00FF88]/90 clip-corner-sm transition-all glow-green-sm"
              >
                ORDER NOW
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-mono text-slate-400 hover:text-slate-200 border border-transparent hover:border-white/10 rounded transition-all"
                title="Admin Control"
              >
                <Terminal className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden md:inline">ADMIN</span>
              </Link>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10 flex-grow">
          {children}
        </main>

        {/* Global Esports Footer */}
        <footer className="relative z-10 border-t border-white/5 bg-[#07090E]/90 py-8 text-xs font-mono text-slate-400 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col items-center md:items-start gap-1">
              <div className="flex items-center gap-2 text-white font-bold tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-pulse" />
                GRINDNATION POPULARITY MANAGEMENT
              </div>
              <p className="text-slate-500 text-[11px]">
                High-scale automated delivery infrastructure for gaming communities.
              </p>
            </div>

            {/* Quick Contact Badges */}
            <div className="flex items-center gap-3">
              <a
                href="https://t.me/sketchx22"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/10 hover:border-[#00FF88]/50 bg-white/[0.02] hover:text-[#00FF88] transition-all"
              >
                <Send className="w-3 h-3 text-[#00FF88]" />
                <span>Telegram</span>
              </a>
              <a
                href="https://wa.me/918920598379"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/10 hover:border-[#00FF88]/50 bg-white/[0.02] hover:text-[#00FF88] transition-all"
              >
                <MessageCircle className="w-3 h-3 text-[#00FF88]" />
                <span>WhatsApp</span>
              </a>
              <a
                href="mailto:admin@grindnation.shop"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/10 hover:border-[#00FF88]/50 bg-white/[0.02] hover:text-[#00FF88] transition-all"
              >
                <Mail className="w-3 h-3 text-[#00FF88]" />
                <span>Email</span>
              </a>
            </div>

            <div className="text-slate-500 text-[11px] text-center md:text-right">
              &copy; {new Date().getFullYear()} GRINDNATION. All rights reserved.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
