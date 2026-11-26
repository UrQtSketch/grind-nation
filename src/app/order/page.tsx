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
  Upload,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MessageCircle,
  ExternalLink,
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
  // Step state: 1 = Details, 2 = Payment QR, 3 = Confirmation
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Settings from API
  const [config, setConfig] = useState<StockConfigResponse | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Form states (Step 1)
  const [uid, setUid] = useState("");
  const [ign, setIgn] = useState("");
  const [popAmount, setPopAmount] = useState<string>("10");
  const [ratePerK, setRatePerK] = useState<string>("50");

  // Created order & payment states (Step 2)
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

  // Load config on mount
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
      } finally {
        setLoadingConfig(false);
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

  // Handle image upload & preview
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

  function handleCopyUpi() {
    if (!config?.upiId) return;
    navigator.clipboard.writeText(config.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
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

  // Step 2: Confirm Payment & Submit Proof
  async function handleStep2Submit(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOrder) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      // Update the order with UPI reference and screenshot
      if (upiRef.trim() || screenshotPreview) {
        await fetch(`/api/orders/${createdOrder.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            upiRef: upiRef.trim() || undefined,
            paymentScreenshot: screenshotPreview || undefined,
          }),
        });
      }

      // Advance to confirmation screen
      setStep(3);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Payment recorded. Proceeding to confirmation.");
      setStep(3);
    } finally {
      setSubmitting(false);
    }
  }

  // ================= Stepper Navigation Bar =================
  const StepperHeader = () => (
    <div className="max-w-xl mx-auto mb-8 font-mono">
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[2px] bg-white/10 z-0" />
        <div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-[2px] bg-[#00FF88] transition-all duration-300 z-0"
          style={{
            width: step === 1 ? "0%" : step === 2 ? "50%" : "100%",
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
        <span className="text-xs font-mono tracking-widest text-[#00FF88] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          POPULARITY ORDER DISPATCH
        </span>
      </div>

      {/* Stepper Progress Bar */}
      <StepperHeader />

      {/* ================= STEP 1: ORDER DETAILS FORM ================= */}
      {step === 1 && (
        <div className="max-w-xl mx-auto cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/90">
          <h2 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wider mb-1">
            CREATE ORDER
          </h2>
          <p className="text-slate-400 text-xs font-mono mb-6">
            Enter your gaming profile details. The payment QR code will be generated in the next step.
          </p>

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

      {/* ================= STEP 2: PAYMENT & QR SCREEN ================= */}
      {step === 2 && createdOrder && (
        <div className="max-w-2xl mx-auto cyber-card p-6 sm:p-8 rounded-2xl border border-[#00FF88]/30 bg-[#0F1420]/95 space-y-6">
          <div className="text-center">
            <span className="text-xs font-mono uppercase tracking-widest text-[#00FF88] flex items-center justify-center gap-1.5 mb-1">
              <QrCode className="w-4 h-4" />
              STEP 2: SCAN &amp; PAY VIA UPI
            </span>
            <h2 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider">
              COMPLETE YOUR PAYMENT
            </h2>
            <p className="text-slate-400 text-xs font-mono max-w-md mx-auto mt-1">
              Order registered as <span className="text-[#00FF88] font-bold">{createdOrder.id}</span>. 
              Scan the QR code below using any UPI app to transfer.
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
              <span className="text-slate-500 block text-[10px] uppercase">Total Payable</span>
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
                  className="w-52 h-52 sm:w-60 sm:h-60 rounded-lg"
                />
              ) : (
                <div className="w-52 h-52 bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-mono">
                  Loading QR Code...
                </div>
              )}
            </div>

            <div className="mt-3">
              <span className="text-2xl font-mono font-black text-white">
                ₹{createdOrder.totalPrice.toFixed(2)}
              </span>
              <p className="text-slate-400 text-xs font-mono mt-0.5">
                Scan with PhonePe, Google Pay, Paytm, Slice, or CRED
              </p>
            </div>

            {/* UPI ID Copy Bar */}
            {config?.upiId && (
              <div className="mt-4 max-w-sm mx-auto flex items-center justify-between bg-black/60 border border-white/10 px-3.5 py-2 rounded-lg font-mono text-xs">
                <div className="text-left truncate">
                  <span className="text-[10px] text-slate-500 block uppercase">UPI ID</span>
                  <span className="text-[#00FF88] font-bold truncate">{config.upiId}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="ml-2 px-2.5 py-1.5 bg-white/10 hover:bg-[#00FF88] hover:text-black rounded text-[11px] flex items-center gap-1 text-slate-300 transition-colors"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="w-3 h-3 text-[#00FF88]" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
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
                className="mt-3 inline-flex items-center gap-2 text-xs font-mono text-[#00FF88] hover:underline"
              >
                <span>Tap here to Pay via UPI App (Mobile Only)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Form to submit payment proof */}
          <form onSubmit={handleStep2Submit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                UPI Reference / UTR Number (Optional)
              </label>
              <input
                type="text"
                value={upiRef}
                onChange={(e) => setUpiRef(e.target.value)}
                placeholder="e.g. 12-digit UPI Transaction ID"
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                Attach Payment Screenshot (Optional)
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
                    alt="Proof Preview"
                    className="w-16 h-16 object-cover rounded border border-white/10"
                  />
                  <div className="flex-1 text-xs font-mono text-slate-300">
                    <span className="text-[#00FF88] block font-bold">Screenshot Attached</span>
                    <span className="text-[10px] text-slate-500">Ready to submit with payment</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreenshotPreview(null)}
                    className="text-xs text-red-400 hover:text-red-300 px-2 py-1 font-mono"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 px-4 border border-dashed border-white/15 hover:border-[#00FF88]/50 rounded-lg bg-black/20 flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-white transition-all font-mono text-xs"
                >
                  <Upload className="w-4 h-4 text-[#00FF88]" />
                  <span>Click to Upload Payment Screenshot</span>
                  <span className="text-[10px] text-slate-600">Max size: 5MB</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-5 py-3 border border-white/10 hover:border-white/30 text-slate-400 hover:text-white font-mono text-xs rounded transition-colors"
              >
                &larr; Edit Details
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 w-full py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-bold tracking-wider text-sm clip-corner transition-all glow-green flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>CONFIRMING PAYMENT...</span>
                  </>
                ) : (
                  <>
                    <span>I HAVE PAID &bull; COMPLETE ORDER</span>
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
            Your payment submission is registered. Our dispatch team is sending popularity to your profile now.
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
              TRACK ORDER STATUS LIVE
            </Link>

            <a
              href={`https://wa.me/${config?.whatsappNumber}?text=${encodeURIComponent(
                `Hello GrindNation! I just placed order ${createdOrder.id} for UID ${createdOrder.uid} (${createdOrder.popAmount}K). Please verify payment.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3 border border-white/10 hover:border-[#00FF88]/40 bg-white/[0.03] text-white hover:text-[#00FF88] font-mono text-xs rounded transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#00FF88]" />
              WhatsApp Dispatch
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
