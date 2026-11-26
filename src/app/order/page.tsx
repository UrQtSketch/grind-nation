"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  Send,
  MessageCircle,
  Mail,
  QrCode,
  Copy,
  Check,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { ContactMethod } from "@/lib/types";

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
  const router = useRouter();

  // Settings from API
  const [config, setConfig] = useState<StockConfigResponse | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Form states
  const [contactMethod, setContactMethod] = useState<ContactMethod>("telegram");
  const [contactValue, setContactValue] = useState("");
  const [uid, setUid] = useState("");
  const [ign, setIgn] = useState("");
  const [popAmount, setPopAmount] = useState<string>("10");
  const [ratePerK, setRatePerK] = useState<string>("50");
  const [startTime, setStartTime] = useState("Immediate");
  const [upiRef, setUpiRef] = useState("");

  // Payment proof image
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Dynamic QR Code
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<any | null>(null);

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

  // Generate UPI QR Code whenever amount, UPI ID or payee name changes
  useEffect(() => {
    if (!config?.upiId) return;

    const upiString = `upi://pay?pa=${encodeURIComponent(
      config.upiId
    )}&pn=${encodeURIComponent(
      config.upiPayeeName || "GRINDNATION"
    )}&am=${totalPrice.toFixed(2)}&tn=${encodeURIComponent(
      `Pop Order UID:${uid || "Pending"}`
    )}&cu=INR`;

    QRCode.toDataURL(upiString, {
      width: 280,
      margin: 1.5,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("Error generating QR code", err));
  }, [totalPrice, config?.upiId, config?.upiPayeeName, uid]);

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

  // Handle Form Submit
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!uid.trim()) {
      setErrorMessage("Please enter your in-game UID.");
      return;
    }
    if (!ign.trim()) {
      setErrorMessage("Please enter your in-game Character Name.");
      return;
    }
    if (!contactValue.trim()) {
      setErrorMessage(`Please enter your ${contactMethod} contact.`);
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
          contactMethod,
          contactValue: contactValue.trim(),
          startTime: startTime.trim(),
          upiRef: upiRef.trim() || undefined,
          paymentScreenshot: screenshotPreview || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit order.");
      }

      setCreatedOrder(data.order);
      // Trigger celebratory confetti
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  // ================= Render Success Screen =================
  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="cyber-card p-8 rounded-2xl border border-[#00FF88]/40 bg-[#0F1420]/95 text-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/40 flex items-center justify-center text-[#00FF88] mx-auto mb-4 glow-green-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider mb-2">
            ORDER SUBMITTED!
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
            Your order has been safely registered in the delivery dispatch queue. Our team will verify and start delivering shortly.
          </p>

          {/* Order ID Badge */}
          <div className="inline-block px-5 py-3 rounded-xl bg-black/50 border border-white/10 mb-6 font-mono">
            <span className="text-xs text-slate-400 block uppercase tracking-widest">
              Tracking Order ID
            </span>
            <span className="text-2xl font-black text-[#00FF88]">
              {createdOrder.id}
            </span>
          </div>

          {/* Order Snapshot */}
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 text-xs font-mono text-left max-w-md mx-auto space-y-2 mb-8">
            <div className="flex justify-between">
              <span className="text-slate-400">Player UID:</span>
              <span className="text-white font-bold">{createdOrder.uid}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">In-Game Name:</span>
              <span className="text-white">{createdOrder.ign}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Popularity:</span>
              <span className="text-[#00FF88] font-bold">{createdOrder.popAmount} K</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Price:</span>
              <span className="text-white font-bold">₹{createdOrder.totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Status:</span>
              <span className="text-yellow-400 font-bold uppercase">{createdOrder.status}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/track?orderId=${createdOrder.id}`}
              className="w-full sm:w-auto px-6 py-3 bg-[#00FF88] text-black font-mono font-bold text-xs clip-corner-sm hover:bg-[#00FF88]/90 transition-all glow-green-sm"
            >
              TRACK ORDER LIVE
            </Link>

            <a
              href={`https://wa.me/${config?.whatsappNumber}?text=${encodeURIComponent(
                `Hello GrindNation! I just placed order ${createdOrder.id} for UID ${createdOrder.uid} (${createdOrder.popAmount}K). Please confirm delivery.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3 border border-white/10 hover:border-[#00FF88]/40 bg-white/[0.03] text-white hover:text-[#00FF88] font-mono text-xs rounded transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#00FF88]" />
              Notify Admin on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ================= Render Intake Form =================
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form (7 cols) */}
        <div className="lg:col-span-7 cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/80">
          <h2 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wider mb-1">
            CREATE ORDER
          </h2>
          <p className="text-slate-400 text-xs font-mono mb-6">
            Enter your gaming profile details and required popularity amount.
          </p>

          {errorMessage && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Contact Method Selector */}
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-2">
                Preferred Contact Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setContactMethod("telegram")}
                  className={`py-2 px-3 rounded text-xs font-mono flex items-center justify-center gap-1.5 border transition-all ${
                    contactMethod === "telegram"
                      ? "bg-[#00FF88]/15 border-[#00FF88] text-[#00FF88]"
                      : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  <Send className="w-3 h-3" />
                  Telegram
                </button>
                <button
                  type="button"
                  onClick={() => setContactMethod("whatsapp")}
                  className={`py-2 px-3 rounded text-xs font-mono flex items-center justify-center gap-1.5 border transition-all ${
                    contactMethod === "whatsapp"
                      ? "bg-[#00FF88]/15 border-[#00FF88] text-[#00FF88]"
                      : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  <MessageCircle className="w-3 h-3" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setContactMethod("email")}
                  className={`py-2 px-3 rounded text-xs font-mono flex items-center justify-center gap-1.5 border transition-all ${
                    contactMethod === "email"
                      ? "bg-[#00FF88]/15 border-[#00FF88] text-[#00FF88]"
                      : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  <Mail className="w-3 h-3" />
                  Email
                </button>
              </div>
            </div>

            {/* Contact Value Input */}
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                {contactMethod === "telegram"
                  ? "Telegram Username"
                  : contactMethod === "whatsapp"
                  ? "WhatsApp Phone Number"
                  : "Email Address"}{" "}
                <span className="text-[#00FF88]">*</span>
              </label>
              <input
                type={contactMethod === "email" ? "email" : "text"}
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder={
                  contactMethod === "telegram"
                    ? "Username (without @)"
                    : contactMethod === "whatsapp"
                    ? "e.g. 9876543210"
                    : "your@email.com"
                }
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
              />
            </div>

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

            {/* Start Time */}
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                Target Start Time <span className="text-[#00FF88]">*</span>
              </label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="e.g. Immediate or 8:00 PM IST"
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 focus:border-[#00FF88] rounded text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none transition-colors"
              />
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

            {/* UPI Reference / Proof */}
            <div className="border-t border-white/5 pt-5 space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                  UPI Reference / UTR (Optional)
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
                  Payment Proof Screenshot (Optional)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  className="hidden"
                />

                {screenshotPreview ? (
                  <div className="relative border border-[#00FF88]/40 rounded-lg p-2 bg-black/50 flex items-center gap-3">
                    <img
                      src={screenshotPreview}
                      alt="Proof Preview"
                      className="w-16 h-16 object-cover rounded border border-white/10"
                    />
                    <div className="flex-1 text-xs font-mono text-slate-300">
                      <span className="text-[#00FF88] block font-bold">Screenshot Attached</span>
                      <span className="text-[10px] text-slate-500">Ready to upload with order</span>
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
                    className="w-full py-4 px-4 border border-dashed border-white/15 hover:border-[#00FF88]/50 rounded-lg bg-black/20 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-white transition-all font-mono text-xs"
                  >
                    <Upload className="w-4 h-4 text-[#00FF88]" />
                    <span>Upload Payment Screenshot (JPG, PNG, WebP)</span>
                    <span className="text-[10px] text-slate-600">Max size: 5MB</span>
                  </button>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-bold tracking-wider text-sm clip-corner transition-all glow-green flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>TRANSMITTING ORDER...</span>
                </>
              ) : (
                <span>SUBMIT ORDER (₹{totalPrice.toFixed(2)})</span>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Instant UPI QR Code & Instructions (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* UPI Scan & Pay Card */}
          <div className="cyber-card p-6 rounded-2xl border border-[#00FF88]/30 bg-[#0F1420]/90 text-center relative overflow-hidden">
            <span className="text-xs font-mono uppercase tracking-widest text-[#00FF88] flex items-center justify-center gap-1.5 mb-3">
              <QrCode className="w-4 h-4" />
              Instant Scan &amp; Pay via UPI
            </span>

            {/* QR Code Container */}
            <div className="p-3 bg-white rounded-xl inline-block shadow-2xl mx-auto my-2">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="UPI QR Code"
                  className="w-44 h-44 sm:w-48 sm:h-48 rounded"
                />
              ) : (
                <div className="w-44 h-44 bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-mono">
                  Loading QR...
                </div>
              )}
            </div>

            <p className="text-white font-mono font-black text-lg mt-2">
              ₹{totalPrice.toFixed(2)}
            </p>
            <p className="text-slate-400 text-[11px] font-mono">
              Scan with PhonePe, Google Pay, Paytm, or CRED
            </p>

            {/* Copy UPI ID */}
            {config?.upiId && (
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between bg-black/40 px-3 py-2 rounded font-mono text-xs">
                <span className="text-slate-300 truncate">{config.upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="ml-2 px-2 py-1 bg-white/10 hover:bg-[#00FF88] hover:text-black rounded text-[11px] flex items-center gap-1 text-slate-300 transition-colors"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="w-3 h-3 text-[#00FF88]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Quick Steps Card */}
          <div className="cyber-card p-5 rounded-xl text-xs font-mono space-y-3">
            <span className="text-white font-bold tracking-wider block uppercase">
              How Order Processing Works:
            </span>
            <div className="flex items-start gap-2 text-slate-400">
              <span className="w-5 h-5 rounded-full bg-[#00FF88]/20 text-[#00FF88] flex items-center justify-center text-[10px] shrink-0 font-bold">
                1
              </span>
              <span>Fill in your Character UID and in-game name.</span>
            </div>
            <div className="flex items-start gap-2 text-slate-400">
              <span className="w-5 h-5 rounded-full bg-[#00FF88]/20 text-[#00FF88] flex items-center justify-center text-[10px] shrink-0 font-bold">
                2
              </span>
              <span>Scan QR code to transfer payment and attach the screenshot/ref ID.</span>
            </div>
            <div className="flex items-start gap-2 text-slate-400">
              <span className="w-5 h-5 rounded-full bg-[#00FF88]/20 text-[#00FF88] flex items-center justify-center text-[10px] shrink-0 font-bold">
                3
              </span>
              <span>Admin verifies payment proof and sends popularity gifts to your profile.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
