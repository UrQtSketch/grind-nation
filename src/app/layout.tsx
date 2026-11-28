import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Send, MessageCircle, Mail } from "lucide-react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "GRINDNATION | Premium Esports & Gaming Assets Store",
  description: "Next-gen automated BGMI popularity, fresh level 1 scrim IDs, and verified Twitter link accounts @ 6rs/id.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans relative bg-[#090C12] text-slate-100 min-h-screen flex flex-col selection:bg-[#00F0FF] selection:text-black antialiased`}>
        {/* Cyberpunk Multi-Chroma Ambient Glow Orbs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-[18%] -left-[10%] w-[550px] h-[550px] bg-gradient-to-br from-[#00F0FF]/12 via-[#8B5CF6]/08 to-transparent rounded-full blur-[140px]" />
          <div className="absolute top-[35%] -right-[15%] w-[600px] h-[600px] bg-gradient-to-bl from-[#8B5CF6]/15 via-[#FF3366]/08 to-transparent rounded-full blur-[160px]" />
          <div className="absolute -bottom-[20%] left-[20%] w-[520px] h-[520px] bg-gradient-to-tr from-[#FFB800]/08 via-[#00F0FF]/08 to-transparent rounded-full blur-[150px]" />
          <div className="absolute inset-0 cyber-grid opacity-50" />
        </div>

        {/* Global Header Navigation */}
        <Navbar />

        {/* Main Content */}
        <main className="relative z-10 flex-grow">
          {children}
        </main>

        {/* Global Esports Footer */}
        <footer className="relative z-10 border-t border-white/5 bg-[#07090E]/95 py-8 sm:py-10 text-xs text-slate-400 mt-8 sm:mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col items-center md:items-start gap-1.5">
              <div className="flex items-center gap-2 text-white font-bold tracking-wider text-sm font-sans">
                <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
                GRINDNATION ESPORTS &amp; GAMING STORE
              </div>
              <p className="text-slate-500 text-xs font-sans">
                High-scale automated delivery infrastructure for competitive gaming communities.
              </p>
            </div>

            {/* Quick Contact Badges */}
            <div className="flex items-center gap-3 font-mono">
              <a
                href="https://t.me/sketchx22"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 hover:border-[#00F0FF]/50 bg-white/[0.02] hover:text-[#00F0FF] transition-all"
              >
                <Send className="w-3 h-3 text-[#00F0FF]" />
                <span>Telegram</span>
              </a>
              <a
                href="https://wa.me/918920598379"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 hover:border-emerald-500/50 bg-white/[0.02] hover:text-emerald-400 transition-all"
              >
                <MessageCircle className="w-3 h-3 text-emerald-400" />
                <span>WhatsApp</span>
              </a>
              <a
                href="mailto:admin@grindnation.shop"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 hover:border-[#A855F7]/50 bg-white/[0.02] hover:text-[#A855F7] transition-all"
              >
                <Mail className="w-3 h-3 text-[#A855F7]" />
                <span>Email</span>
              </a>
            </div>

            <div className="text-slate-500 text-xs text-center md:text-right font-sans">
              &copy; {new Date().getFullYear()} GRINDNATION. All rights reserved.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
