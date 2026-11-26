"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  ArrowRight,
  QrCode,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MessageCircle,
  ExternalLink,
  User,
  Lock,
  Mail,
  ShoppingBag,
  Upload,
} from "lucide-react";
import { Order } from "@/lib/types";

interface StockConfigResponse {
  availableStockK: number;
  defaultRatePerK: number;
  isOrdersOpen: boolean;
  upiId: string;
  upiPayeeName: string;
  telegramHandle: string;
  whatsappNumber: string;
  contactEmail: string;
}

export default function OrderPage() {
  // Step state: 0 = Auth required, 1 = Details, 2 = Payment QR, 3 = Confirmation
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Auth Form State (for Step 0)
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Settings from API
  const [config, setConfig] = useState<StockConfigResponse | null>(null);

  // Form states (Step 1)
  const [uid, setUid] = useState("");
  const [ign, setIgn] = useState("");
  const [popAmount, setPopAmount] = useState<string>("10");
  const [ratePerK, setRatePerK] = useState<string>("50");

  // Created order (Step 2)
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [upiRef, setUpiRef] = useState("");
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // QR Code & UPI
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Action states
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check user session on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();
        if (meData.authenticated && meData.user) {
          setCurrentUser(meData.user);
          setStep(1); // User already logged in, proceed directly to Details
        } else {
          setStep(0); // Require account creation/login first
        }
      } catch (err) {
        setStep(0);
      } finally {
        setLoadingUser(false);
      }
    }
    checkAuth();
  }, []);

  // Load stock config on mount
  useEffect(() => {
    async function fetchConfig() {
      try {
        const res = await fetch("/api/stock");
        if (res.ok) {
          const data: StockConfigResponse = await res.json();
          setConfig(data);
          if (data.defaultRatePerK) {
            setRatePerK(String(data.defaultRatePerK));
          }
        }
      } catch (err) {
        console.error("Failed to fetch stock config:", err);
      }
    }
    fetchConfig();
  }, []);

  // Compute total price
  const popNumber = parseFloat(popAmount) || 0;
  const rateNumber = parseFloat(ratePerK) || 0;
  const totalPrice = Math.max(0, Math.round(popNumber * rateNumber * 100) / 100);

  // Generate UPI QR Code whenever createdOrder or config changes
  useEffect(() => {
    if (!config?.upiId || step !== 2 || !createdOrder) return;

    const upiString = `upi://pay?pa=${encodeURIComponent(
      config.upiId
    )}&pn=${encodeURIComponent(
      config.upiPayeeName || "GRINDNATION"
    )}&am=${createdOrder.totalPrice.toFixed(2)}&tn=${encodeURIComponent(
      `Order ${createdOrder.id} UID:${createdOrder.uid}`
    )}&cu=INR`;

    QRCode.toDataURL(upiString, {
      width: 320,
      margin: 1.5,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("Error generating QR code", err));
  }, [step, createdOrder, config]);

  function handleCopyUpi() {
    if (!config?.upiId) return;
    navigator.clipboard.writeText(config.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  }

  // Handle In-Page Authentication (Register or Sign In)
  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const payload =
      authMode === "register"
        ? { email: authEmail, password: authPassword, name: authName }
        : { email: authEmail, password: authPassword };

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

      setCurrentUser(data.user);
      setStep(1); // Advance to Order Details!
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setAuthError(err.message || "Failed to authenticate.");
    } finally {
      setAuthLoading(false);
    }
  }

  // Step 1: Submit Details & Proceed to Payment QR
  async function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!uid.trim()) {
      setErrorMessage("Please enter your in-game Character UID.");
      return;
    }
    if (!ign.trim()) {
      setErrorMessage("Please enter your In-Game Character Name.");
      return;
    }
    if (popNumber <= 0) {
      setErrorMessage("Popularity amount must be greater than 0.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: uid.trim(),
          ign: ign.trim(),
          popAmount: popNumber,
          ratePerK: rateNumber,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          setStep(0); // Require login if session expired
        }
        throw new Error(data.error || "Failed to initialize order.");
      }

      setCreatedOrder(data.order);
      setStep(2); // Advance to Payment QR screen!
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setScreenshotPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  // Step 2: Confirm Payment & Submit Proof (MANDATORY UTR & SCREENSHOT)
  async function handleStep2Submit(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOrder) return;
    setErrorMessage(null);

    if (!upiRef.trim()) {
      setErrorMessage("UPI Reference / UTR Number is MANDATORY. Please enter the 12-digit transaction ID.");
      return;
    }
    if (!screenshotPreview) {
      setErrorMessage("Payment Screenshot is MANDATORY. Please attach your payment screenshot.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`/api/orders/${createdOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upiRef: upiRef.trim(),
          paymentScreenshot: screenshotPreview,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save payment proof. Please try again.");
      }

      setStep(3);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit payment proof.");
    } finally {
      setSubmitting(false);
    }
  }

  // Stepper Header
  const StepperHeader = () => (
    <div className="max-w-xl mx-auto mb-8 font-mono">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[2px] bg-white/10 z-0" />
        <div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-[2px] bg-[#00FF88] transition-all duration-300 z-0"
          style={{
            width: step <= 1 ? "0%" : step === 2 ? "50%" : "100%",
          }}
        />

        {/* Step 1 Indicator */}
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= 1
                ? "bg-[#00FF88] text-black glow-green-sm"
                : "bg-[#131823] text-slate-500 border border-white/10"
            }`}
          >
            {step > 1 ? <Check className="w-4 h-4 stroke-[3]" /> : "1"}
          </div>
          <span
            className={`text-[11px] uppercase tracking-wider ${
              step === 1 ? "text-[#00FF88] font-bold" : "text-slate-400"
            }`}
          >
            Details
          </span>
        </div>

        {/* Step 2 Indicator */}
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= 2
                ? "bg-[#00FF88] text-black glow-green-sm"
                : "bg-[#131823] text-slate-500 border border-white/10"
            }`}
          >
            {step > 2 ? <Check className="w-4 h-4 stroke-[3]" /> : "2"}
          </div>
          <span
            className={`text-[11px] uppercase tracking-wider ${
              step === 2 ? "text-[#00FF88] font-bold" : "text-slate-400"
            }`}
          >
            Scan &amp; Pay
          </span>
        </div>

        {/* Step 3 Indicator */}
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step === 3
                ? "bg-[#00FF88] text-black glow-green-sm"
                : "bg-[#131823] text-slate-500 border border-white/10"
            }`}
          >
            3
          </div>
          <span
            className={`text-[11px] uppercase tracking-wider ${
              step === 3 ? "text-[#00FF88] font-bold" : "text-slate-400"
            }`}
          >
            Done
          </span>
        </div>
      </div>
    </div>
  );

  if (loadingUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center font-mono text-xs text-slate-400">
        Checking account status...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO HOME</span>
        </Link>
        <div className="flex items-center gap-3 font-mono text-xs">
          {currentUser ? (
            <div className="flex items-center gap-2 text-slate-400">
              <span>Account:</span>
              <span className="text-[#00FF88] font-bold">{currentUser.email}</span>
            </div>
          ) : (
            <span className="text-xs font-mono tracking-widest text-[#00FF88] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              POPULARITY ORDER DISPATCH
            </span>
          )}
        </div>
      </div>

      {step > 0 && <StepperHeader />}

      {/* ================= STEP 0: ACCOUNT REQUIRED SCREEN ================= */}
      {step === 0 && (
        <div className="max-w-md mx-auto cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/95 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00FF88]/40" />

          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#00FF88]/10 border border-[#00FF88]/30 flex items-center justify-center text-[#00FF88] mx-auto mb-3 glow-green-sm">
              <User className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-mono tracking-widest text-[#00FF88] uppercase block mb-1">
              Account Required
            </span>
            <h2 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wider">
              {authMode === "register" ? "CREATE ACCOUNT TO ORDER" : "SIGN IN TO ORDER"}
            </h2>
            <p className="text-slate-400 text-xs font-mono mt-1">
              Please enter your email &amp; password. Your account lets you track delivery live.
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 p-1 bg-black/60 rounded-lg mb-6 border border-white/5 font-mono text-xs">
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthError(null);
              }}
              className={`py-2 rounded transition-all font-bold ${
                authMode === "register"
                  ? "bg-[#00FF88] text-black shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError(null);
              }}
              className={`py-2 rounded transition-all font-bold ${
                authMode === "login"
                  ? "bg-[#00FF88] text-black shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
          </div>

          {authError && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "register" && (
              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Name (Optional)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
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
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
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
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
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
              disabled={authLoading}
              className="w-full py-3 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-bold tracking-wider text-xs clip-corner-sm transition-all glow-green flex items-center justify-center gap-2 mt-4"
            >
              {authLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>{authMode === "register" ? "CREATING ACCOUNT..." : "SIGNING IN..."}</span>
                </>
              ) : (
                <span>
                  {authMode === "register"
                    ? "CREATE ACCOUNT & START ORDER"
                    : "SIGN IN & START ORDER"}
                </span>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ================= STEP 1: ORDER DETAILS FORM ================= */}
      {step === 1 && (
        <div className="max-w-xl mx-auto cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/90">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wider mb-1">
                ORDER POPULARITY
              </h2>
              <p className="text-slate-400 text-xs font-mono">
                Enter your in-game Character UID and popularity units.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#00FF88]/10 text-[#00FF88] border border-[#00FF88]/30">
              Step 1 of 2
            </span>
          </div>

          {errorMessage && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleStep1Submit} className="space-y-5">
            {/* In-Game UID & Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  Character UID <span className="text-[#00FF88]">*</span>
                </label>
                <input
                  type="text"
                  value={uid}
                  onChange={(e) => setUid(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 512398241"
                  required
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  In-Game Name <span className="text-[#00FF88]">*</span>
                </label>
                <input
                  type="text"
                  value={ign}
                  onChange={(e) => setIgn(e.target.value)}
                  placeholder="PlayerName"
                  required
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Pop Needed & Rate Per K */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  Pop Needed (K) <span className="text-[#00FF88]">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={popAmount}
                  onChange={(e) => setPopAmount(e.target.value)}
                  placeholder="10"
                  required
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                />
                <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                  10 K = 10,000 Popularity
                </span>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  Rate per K (₹) <span className="text-[#00FF88]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={ratePerK}
                  onChange={(e) => setRatePerK(e.target.value)}
                  placeholder="50"
                  required
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Live Price Calculator Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#00FF88]/10 via-[#00FF88]/05 to-transparent border border-[#00FF88]/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                  Calculated Total
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {popNumber} K × ₹{rateNumber} / K
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-mono font-black text-[#00FF88]">
                  ₹{totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Submit to Step 2 Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-bold tracking-wider text-sm clip-corner transition-all glow-green flex items-center justify-center gap-2 mt-4"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>INITIALIZING ORDER...</span>
                </>
              ) : (
                <>
                  <span>SUBMIT ORDER &amp; PROCEED TO PAYMENT</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ================= STEP 2: PAYMENT & QR SCREEN (NO UTR / SCREENSHOT) ================= */}
      {step === 2 && createdOrder && (
        <div className="max-w-2xl mx-auto cyber-card p-6 sm:p-8 rounded-2xl border border-[#00FF88]/30 bg-[#0F1420]/95 space-y-6">
          <div className="text-center">
            <span className="text-xs font-mono uppercase tracking-widest text-[#00FF88] flex items-center justify-center gap-1.5 mb-1">
              <QrCode className="w-4 h-4" />
              STEP 2: SCAN &amp; PAY VIA UPI
            </span>
            <h2 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider">
              SCAN TO COMPLETE PAYMENT
            </h2>
            <p className="text-slate-400 text-xs font-mono max-w-md mx-auto mt-1">
              Order registered as <span className="text-[#00FF88] font-bold">{createdOrder.id}</span>.
              Scan the QR code below using any UPI app to complete your payment.
            </p>
          </div>

          {/* Order Snapshot Strip */}
          <div className="bg-black/50 border border-white/10 rounded-xl p-4 grid grid-cols-3 gap-2 text-center text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Player UID</span>
              <span className="text-white font-bold">{createdOrder.uid}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Popularity</span>
              <span className="text-[#00FF88] font-bold">{createdOrder.popAmount} K</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Total Amount</span>
              <span className="text-2xl font-black text-[#00FF88] -mt-1 block">
                ₹{createdOrder.totalPrice.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Centered High-Contrast QR Code Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-white/[0.04] to-black/60 border border-white/10 text-center">
            <div className="p-4 bg-white rounded-2xl inline-block shadow-2xl mx-auto my-1">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="UPI QR Code"
                  className="w-56 h-56 sm:w-64 sm:h-64 rounded-lg"
                />
              ) : (
                <div className="w-56 h-56 bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-mono">
                  Loading QR Code...
                </div>
              )}
            </div>

            <div className="mt-3">
              <span className="text-3xl font-mono font-black text-white">
                ₹{createdOrder.totalPrice.toFixed(2)}
              </span>
              <p className="text-slate-400 text-xs font-mono mt-0.5">
                Scan with PhonePe, Google Pay, Paytm, Slice, or CRED
              </p>
            </div>

            {/* UPI ID Copy Bar */}
            {config?.upiId && (
              <div className="mt-4 max-w-sm mx-auto flex items-center justify-between bg-black/60 border border-white/10 px-3.5 py-2.5 rounded-lg font-mono text-xs">
                <div className="text-left truncate">
                  <span className="text-[10px] text-slate-500 block uppercase">UPI ID</span>
                  <span className="text-[#00FF88] font-bold truncate">{config.upiId}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="ml-2 px-3 py-1.5 bg-white/10 hover:bg-[#00FF88] hover:text-black rounded text-[11px] flex items-center gap-1.5 text-slate-300 transition-colors font-bold"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00FF88]" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy UPI
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Mobile Direct UPI Intent */}
            {config?.upiId && (
              <a
                href={`upi://pay?pa=${encodeURIComponent(
                  config.upiId
                )}&pn=${encodeURIComponent(
                  config.upiPayeeName || "GRINDNATION"
                )}&am=${createdOrder.totalPrice.toFixed(2)}&tn=${encodeURIComponent(
                  `Order ${createdOrder.id}`
                )}&cu=INR`}
                className="mt-3.5 inline-flex items-center gap-2 text-xs font-mono text-[#00FF88] hover:underline"
              >
                <span>Tap here to Pay directly in your UPI App</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Error Message if validation fails */}
          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Mandatory Payment Proof Form (UTR & Screenshot Required) */}
          <form onSubmit={handleStep2Submit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>
                  UPI Reference / UTR Number <span className="text-[#00FF88] font-bold">* (Required)</span>
                </span>
                <span className="text-[10px] text-slate-500">12-digit transaction ID</span>
              </label>
              <input
                type="text"
                value={upiRef}
                onChange={(e) => setUpiRef(e.target.value)}
                placeholder="e.g. 12-digit UTR from GPay / PhonePe / Paytm / Slice"
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>
                  Payment Screenshot Proof <span className="text-[#00FF88] font-bold">* (Required)</span>
                </span>
                <span className="text-[10px] text-slate-500">Proof of payment</span>
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                ref={fileInputRef}
                onChange={handleImageChange}
                className="hidden"
              />

              {screenshotPreview ? (
                <div className="relative border border-[#00FF88]/40 rounded-lg p-2.5 bg-black/50 flex items-center gap-3">
                  <img
                    src={screenshotPreview}
                    alt="Payment Proof"
                    className="w-16 h-16 object-cover rounded border border-white/10"
                  />
                  <div className="flex-1 text-xs font-mono text-slate-300">
                    <span className="text-[#00FF88] block font-bold">Screenshot Attached &bull; Ready</span>
                    <span className="text-[10px] text-slate-500">Proof attached to your order</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreenshotPreview(null)}
                    className="text-xs text-red-400 hover:text-red-300 px-2 py-1 font-mono"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 px-4 border border-dashed border-[#00FF88]/40 hover:border-[#00FF88] rounded-lg bg-black/20 flex flex-col items-center justify-center gap-1.5 text-slate-300 hover:text-white transition-all font-mono text-xs"
                >
                  <Upload className="w-5 h-5 text-[#00FF88]" />
                  <span className="text-white font-bold">Upload Payment Screenshot *</span>
                  <span className="text-[10px] text-slate-500">PNG, JPG, WebP up to 5MB</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-5 py-3.5 border border-white/10 hover:border-white/30 text-slate-400 hover:text-white font-mono text-xs rounded transition-colors"
              >
                &larr; Edit Details
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 w-full py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-black tracking-wider text-sm clip-corner transition-all glow-green flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>VERIFYING &amp; SUBMITTING...</span>
                  </>
                ) : (
                  <>
                    <span>SUBMIT PAYMENT PROOF &amp; CONFIRM ORDER</span>
                    <ArrowRight className="w-4 h-4 stroke-[3]" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= STEP 3: ORDER CONFIRMED SCREEN ================= */}
      {step === 3 && createdOrder && (
        <div className="max-w-xl mx-auto cyber-card p-8 rounded-2xl border border-[#00FF88]/40 bg-[#0F1420]/95 text-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/40 flex items-center justify-center text-[#00FF88] mx-auto mb-4 glow-green-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider mb-2">
            ORDER CONFIRMED &amp; QUEUED!
          </h2>
          <p className="text-slate-400 text-xs font-mono max-w-md mx-auto mb-6">
            Your payment is recorded. Our dispatch team is sending popularity to your profile now.
          </p>

          {/* Tracking ID Badge */}
          <div className="inline-block px-6 py-3 rounded-xl bg-black/60 border border-white/10 mb-6 font-mono">
            <span className="text-[10px] text-slate-400 block uppercase tracking-widest">
              Tracking Order Reference
            </span>
            <span className="text-3xl font-black text-[#00FF88]">
              {createdOrder.id}
            </span>
          </div>

          {/* Summary Snapshot */}
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 text-xs font-mono text-left max-w-md mx-auto space-y-2.5 mb-8">
            <div className="flex justify-between">
              <span className="text-slate-400">Player UID:</span>
              <span className="text-white font-bold">{createdOrder.uid}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">In-Game Name:</span>
              <span className="text-white font-bold">{createdOrder.ign}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Popularity Amount:</span>
              <span className="text-[#00FF88] font-bold">{createdOrder.popAmount} K</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Paid:</span>
              <span className="text-white font-bold">₹{createdOrder.totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Status:</span>
              <span className="text-yellow-400 font-bold uppercase">{createdOrder.status}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/track?orderId=${createdOrder.id}`}
              className="w-full sm:w-auto px-6 py-3 bg-[#00FF88] text-black font-mono font-bold text-xs clip-corner-sm hover:bg-[#00FF88]/90 transition-all glow-green-sm"
            >
              TRACK ORDER LIVE
            </Link>

            <Link
              href="/my-orders"
              className="w-full sm:w-auto px-5 py-3 border border-white/10 hover:border-white/30 text-white font-mono text-xs rounded transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>View My Orders</span>
            </Link>

            <a
              href={`https://wa.me/${config?.whatsappNumber}?text=${encodeURIComponent(
                `Hello GrindNation! I just placed order ${createdOrder.id} for UID ${createdOrder.uid} (${createdOrder.popAmount}K). Please verify payment.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-5 py-3 border border-white/10 hover:border-[#00FF88]/40 bg-white/[0.03] text-white hover:text-[#00FF88] font-mono text-xs rounded transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#00FF88]" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
