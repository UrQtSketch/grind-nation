"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Terminal, User, LogOut, ShoppingBag, LogIn } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string; name?: string } | null>(null);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setUser(data.user);
          } else {
            setUser(null);
          }
        }
      } catch {
        setUser(null);
      }
    }
    checkAuth();
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#090C12]/90 border-b border-white/5 font-mono">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-[#FF007A]/20 via-[#8B5CF6]/20 to-[#00F0FF]/20 border border-[#8B5CF6]/40 flex items-center justify-center font-mono font-black text-sm sm:text-base text-white group-hover:scale-105 transition-all glow-spectrum">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF007A] via-[#8B5CF6] to-[#00F0FF]">
              GN
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono font-black tracking-wider text-sm sm:text-lg text-white group-hover:text-[#00F0FF] transition-colors leading-tight">
              GRINDNATION
            </span>
            <span className="text-[9px] sm:text-[10px] uppercase font-mono tracking-widest text-[#00F0FF]/80 font-semibold">
              Esports Store
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-1.5 sm:gap-2.5 text-xs">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-slate-300 hover:text-white transition-colors"
          >
            HOME
          </Link>

          <Link
            href="/#services"
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-slate-300 hover:text-[#00F0FF] transition-colors"
          >
            SERVICES
          </Link>

          <Link
            href="/track"
            className="inline-flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-1.5 text-slate-300 hover:text-[#00F0FF] border border-white/10 hover:border-[#00F0FF]/40 rounded transition-all bg-white/[0.02]"
            title="Track Order Status"
          >
            <Activity className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span className="hidden sm:inline">TRACK ORDER</span>
            <span className="sm:hidden text-[10px] font-bold">TRACK</span>
          </Link>

          {/* User Account / My Orders */}
          {user ? (
            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/my-orders"
                className="inline-flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-1.5 text-slate-300 hover:text-white border border-white/10 hover:border-[#8B5CF6]/40 rounded transition-all bg-white/[0.02]"
                title="View My Orders"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#A855F7]" />
                <span className="hidden md:inline">MY ORDERS</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-red-400 rounded transition-colors"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login?redirect=/order"
              className="inline-flex items-center justify-center p-2 sm:px-3 sm:py-1.5 text-slate-300 hover:text-white border border-white/10 hover:border-white/30 rounded transition-all bg-white/[0.02]"
              title="Customer Sign In"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline ml-1.5">SIGN IN</span>
            </Link>
          )}

          {/* Order Now CTA with High-Chroma Gradient (Single line on all screens) */}
          <Link
            href="/order"
            className="inline-flex items-center justify-center px-2.5 sm:px-4 py-1.5 font-mono font-black text-[11px] sm:text-xs text-white bg-gradient-to-r from-[#FF007A] via-[#8B5CF6] to-[#00F0FF] hover:opacity-95 clip-corner-sm transition-all shadow-[0_0_15px_rgba(139,92,246,0.35)] hover:shadow-[0_0_20px_rgba(0,240,255,0.45)] whitespace-nowrap shrink-0"
          >
            ORDER NOW
          </Link>

          {/* Admin link */}
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
            title="Admin Command Console"
          >
            <Terminal className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden lg:inline">ADMIN</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
