"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, User, ArrowLeft, AlertCircle, Sparkles, CheckCircle2 } from "lucide-react";

function AuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/order";

  const [mode, setMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
    const payload = mode === "register" ? { email, password, name } : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      router.push(redirectUrl);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>RETURN TO SITE</span>
          </Link>
        </div>

        {/* Auth Card */}
        <div className="cyber-card p-8 rounded-2xl border border-white/10 bg-[#0F1420]/95 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00FF88]/40" />

          {/* Heading */}
          <div className="text-center mb-6">
            <span className="text-[10px] font-mono tracking-widest text-[#00FF88] uppercase block mb-1">
              GrindNation Member Access
            </span>
            <h1 className="text-2xl font-mono font-black text-white tracking-wider">
              {mode === "register" ? "CREATE AN ACCOUNT" : "WELCOME BACK"}
            </h1>
            <p className="text-xs font-mono text-slate-400 mt-1">
              {mode === "register"
                ? "Sign up with your email and password to place orders."
                : "Sign in to manage and track your orders."}
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 p-1 bg-black/60 rounded-lg mb-6 border border-white/5 font-mono text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`py-2 rounded transition-all font-bold ${
                mode === "register"
                  ? "bg-[#00FF88] text-black shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`py-2 rounded transition-all font-bold ${
                mode === "login"
                  ? "bg-[#00FF88] text-black shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Name (Optional)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Phoenix"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                  />
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address <span className="text-[#00FF88]">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                Password <span className="text-[#00FF88]">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-bold tracking-wider text-xs clip-corner-sm transition-all glow-green flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>{mode === "register" ? "CREATING ACCOUNT..." : "SIGNING IN..."}</span>
                </>
              ) : (
                <span>{mode === "register" ? "CREATE ACCOUNT & PROCEED" : "SIGN IN & PROCEED"}</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/5 text-[11px] font-mono text-slate-500 text-center">
            Your account stores your orders so you can track delivery anytime.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center font-mono text-xs text-slate-400">
          Loading authentication...
        </div>
      }
    >
      <AuthCard />
    </Suspense>
  );
}
