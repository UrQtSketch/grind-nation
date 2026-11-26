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
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#090C12]/85 border-b border-white/5 font-mono">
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
              Esports Store
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-2 sm:gap-3 text-xs">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-slate-300 hover:text-white transition-colors"
          >
            HOME
          </Link>

          <Link
            href="/#services"
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-slate-300 hover:text-[#00FF88] transition-colors"
          >
            SERVICES
          </Link>

          <Link
            href="/track"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-slate-300 hover:text-[#00FF88] border border-white/10 hover:border-[#00FF88]/40 rounded transition-all bg-white/[0.02]"
          >
            <Activity className="w-3.5 h-3.5 text-[#00FF88]" />
            <span className="hidden sm:inline">TRACK ORDER</span>
            <span className="sm:hidden">TRACK</span>
          </Link>

          {/* User Account / My Orders */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/my-orders"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-slate-300 hover:text-white border border-white/10 hover:border-white/30 rounded transition-all bg-white/[0.02]"
                title="View My Orders"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#00FF88]" />
                <span className="hidden md:inline">MY ORDERS</span>
              </Link>
              <button
                onClick={handleLogout}
                className="px-2.5 py-1.5 text-slate-400 hover:text-red-400 rounded transition-colors"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login?redirect=/order"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-slate-300 hover:text-white border border-white/10 hover:border-white/30 rounded transition-all bg-white/[0.02]"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">SIGN IN</span>
            </Link>
          )}

          {/* Order Now CTA */}
          <Link
            href="/order"
            className="inline-flex items-center gap-1 px-4 py-1.5 font-bold text-black bg-[#00FF88] hover:bg-[#00FF88]/90 clip-corner-sm transition-all glow-green-sm"
          >
            ORDER NOW
          </Link>

          {/* Admin link */}
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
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
