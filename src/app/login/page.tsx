"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Mail,
  User,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Check,
} from "lucide-react";

function AuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/my-orders";

  const [mode, setMode] = useState<"login" | "register" | "forgot">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Forgot password states
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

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

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process request");

      setForgotStep(2);
      if (data.code) {
        setResetCode(data.code);
        setSuccessMsg(`Reset code generated: ${data.code}`);
      } else {
        setSuccessMsg("If an account exists, a verification code has been sent.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to request password reset.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          token: resetCode,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password.");

      setSuccessMsg("Password reset successfully! You can now sign in.");
      setMode("login");
      setPassword("");
      setForgotStep(1);
    } catch (err: any) {
      setError(err.message || "Failed to reset password.");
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-xs font-mono text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* Auth Card */}
        <div className="cyber-card p-8 rounded-2xl border border-white/10 bg-[#0F1420]/95 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00FF88]/40" />

          {/* Heading */}
          <div className="text-center mb-6">
            <span className="text-[11px] font-mono tracking-widest text-[#00FF88] uppercase block mb-1 font-semibold">
              GrindNation Member Access
            </span>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {mode === "register"
                ? "CREATE AN ACCOUNT"
                : mode === "login"
                ? "WELCOME BACK"
                : "RESET PASSWORD"}
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              {mode === "register"
                ? "Sign up with your name, email and password to track orders."
                : mode === "login"
                ? "Sign in to manage and track your previous orders."
                : "Enter your registered email to receive a recovery code."}
            </p>
          </div>

          {/* Toggle Tabs (Only shown in register/login mode) */}
          {mode !== "forgot" ? (
            <div className="grid grid-cols-2 p-1 bg-black/60 rounded-lg mb-6 border border-white/5 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-md transition-all font-bold ${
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
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-md transition-all font-bold ${
                  mode === "login"
                    ? "bg-[#00FF88] text-black shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sign In
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
              <span className="text-[11px] font-mono text-[#00FF88] uppercase font-bold">
                Recovery Step {forgotStep}/2
              </span>
            </div>
          )}

          {/* Alerts */}
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3 rounded-lg bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form: Login / Register */}
          {mode !== "forgot" ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
                    Your Full Name <span className="text-[#00FF88]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Phoenix King"
                      required
                      className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded-lg text-white text-xs font-sans placeholder:text-slate-600 focus:outline-none transition-colors"
                    />
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
                  Email Address <span className="text-[#00FF88]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded-lg text-white text-xs font-sans placeholder:text-slate-600 focus:outline-none transition-colors"
                  />
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider font-mono">
                    Password <span className="text-[#00FF88]">*</span>
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setError(null);
                        setSuccessMsg(null);
                      }}
                      className="text-[11px] font-mono text-[#00FF88] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    minLength={6}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded-lg text-white text-xs font-sans placeholder:text-slate-600 focus:outline-none transition-colors"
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
          ) : (
            /* Forgot Password Flow */
            <div className="space-y-4">
              {forgotStep === 1 ? (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                      Your Registered Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded-lg text-white text-xs font-sans placeholder:text-slate-600 focus:outline-none"
                      />
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold tracking-wider text-xs clip-corner-sm transition-all glow-green flex items-center justify-center gap-2"
                  >
                    {loading ? "GENERATING CODE..." : "REQUEST RECOVERY CODE"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                      6-Digit Recovery Code
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        placeholder="e.g. 849201"
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded-lg text-white text-xs font-mono tracking-widest placeholder:text-slate-600 focus:outline-none"
                      />
                      <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        required
                        minLength={6}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded-lg text-white text-xs font-sans placeholder:text-slate-600 focus:outline-none"
                      />
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold tracking-wider text-xs clip-corner-sm transition-all glow-green flex items-center justify-center gap-2"
                  >
                    {loading ? "RESETTING PASSWORD..." : "SET NEW PASSWORD"}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-white/5 text-[11px] font-sans text-slate-400 text-center">
            Your permanent account ensures your orders are accessible from any device or browser anytime.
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
