"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Activity,
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldCheck,
  Send,
  MessageCircle,
  Gamepad2,
  Crown,
  Diamond,
  Zap,
} from "lucide-react";
import { OrderStatus, ServiceType } from "@/lib/types";

interface TrackedOrder {
  id: string;
  serviceType?: ServiceType;
  serviceTitle?: string;
  serviceDetails?: string;
  uid: string;
  ign: string;
  popAmount?: number;
  totalPrice?: number;
  deliveryContact?: string;
  status: OrderStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") || "";

  const [query, setQuery] = useState(initialOrderId);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSearch(searchQuery: string) {
    const clean = searchQuery.trim();
    if (!clean) return;

    setLoading(true);
    setErrorMessage(null);
    setSearched(true);

    try {
      const param = clean.toUpperCase().startsWith("GN-")
        ? `orderId=${encodeURIComponent(clean)}`
        : `uid=${encodeURIComponent(clean)}`;

      const res = await fetch(`/api/track?${param}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to query order.");
      }

      setOrders(data.orders || []);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to search.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialOrderId) {
      handleSearch(initialOrderId);
    }
  }, [initialOrderId]);

  function getStatusColor(status: OrderStatus) {
    switch (status) {
      case "completed":
        return "text-[#00FF88] border-[#00FF88]/40 bg-[#00FF88]/10";
      case "processing":
        return "text-cyan-400 border-cyan-500/40 bg-cyan-500/10";
      case "rejected":
        return "text-red-400 border-red-500/40 bg-red-500/10";
      default:
        return "text-yellow-400 border-yellow-500/40 bg-yellow-500/10";
    }
  }

  function getStepIndex(status: OrderStatus) {
    switch (status) {
      case "pending":
        return 1;
      case "processing":
        return 2;
      case "completed":
        return 3;
      case "rejected":
        return 0;
      default:
        return 1;
    }
  }

  function getServiceIcon(type?: ServiceType) {
    switch (type) {
      case "bgmi_id":
        return Gamepad2;
      case "twitter_id":
        return Send;
      case "gold_id":
        return Crown;
      case "bgmi_uc":
        return Diamond;
      default:
        return Zap;
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-4 py-6 sm:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-xs font-mono text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO HOME</span>
        </Link>
        <span className="text-[11px] sm:text-xs font-mono tracking-widest text-[#00FF88] flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          DISPATCH TRACKING SYSTEM
        </span>
      </div>

      <div className="text-center mb-10">
        <h1 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider mb-2">
          TRACK YOUR GAMING ORDER
        </h1>
        <p className="text-slate-400 text-xs font-mono max-w-md mx-auto">
          Enter your Order ID (e.g. GN-39985) or your Character UID to check real-time delivery status.
        </p>

        {/* Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(query);
          }}
          className="mt-6 flex flex-col sm:flex-row max-w-md mx-auto items-stretch sm:items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order ID (GN-...) or Character UID"
              className="w-full pl-10 pr-4 py-3 bg-black/60 border border-white/15 focus:border-[#00FF88] rounded-lg text-white text-xs font-mono focus:outline-none placeholder:text-slate-600 transition-colors"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 bg-[#00FF88] text-black font-mono font-bold text-xs clip-corner-sm hover:bg-[#00FF88]/90 transition-all glow-green-sm"
          >
            {loading ? "SEARCHING..." : "SEARCH"}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono text-center">
          {errorMessage}
        </div>
      )}

      {/* Results */}
      {searched && !loading && orders.length === 0 && (
        <div className="cyber-card p-8 rounded-2xl text-center border border-white/5">
          <AlertCircle className="w-10 h-10 text-yellow-500/80 mx-auto mb-3" />
          <h3 className="text-white font-mono font-bold text-base mb-1">
            No Orders Found
          </h3>
          <p className="text-slate-400 text-xs font-mono max-w-sm mx-auto mb-4">
            We couldn&apos;t find any order matching &quot;{query}&quot;. Please double check your Order ID or UID.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/order"
              className="text-xs font-mono text-[#00FF88] hover:underline"
            >
              Place a new order &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-6">
        {orders.map((order) => {
          const stepIndex = getStepIndex(order.status);
          const Icon = getServiceIcon(order.serviceType);

          return (
            <div
              key={order.id}
              className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/90 space-y-6"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-[#00FF88]" />
                    <span className="text-sm font-mono font-bold text-white">
                      {order.serviceTitle || "BGMI Popularity Delivery"}
                    </span>
                  </div>
                  <div className="text-2xl font-mono font-black text-white">
                    {order.id}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    Placed: {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex sm:flex-col sm:items-end justify-between items-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-mono uppercase font-bold border ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  {order.totalPrice && (
                    <span className="text-base font-mono font-black text-white mt-1">
                      ₹{order.totalPrice.toFixed(2)}
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-slate-400">
                    Updated: {new Date(order.updatedAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Progress Stepper (if not rejected) */}
              {order.status !== "rejected" ? (
                <div className="py-2">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono mb-2">
                    <div className={stepIndex >= 1 ? "text-[#00FF88] font-bold" : "text-slate-600"}>
                      1. Order Intake
                    </div>
                    <div className={stepIndex >= 2 ? "text-[#00FF88] font-bold" : "text-slate-600"}>
                      2. Payment Verified &bull; Dispatching
                    </div>
                    <div className={stepIndex >= 3 ? "text-[#00FF88] font-bold" : "text-slate-600"}>
                      3. Completed &bull; Delivered
                    </div>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden flex">
                    <div
                      className={`h-full bg-[#00FF88] transition-all duration-500 ${
                        stepIndex === 1 ? "w-1/3" : stepIndex === 2 ? "w-2/3" : "w-full"
                      }`}
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-xs font-mono text-red-400">
                  This order was rejected or cancelled. Please contact support below.
                </div>
              )}

              {/* Order Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-black/40 p-4 rounded-xl border border-white/5 text-xs font-mono">
                {order.serviceType === "popularity" || !order.serviceType ? (
                  <>
                    <div>
                      <span className="text-slate-500 block">Character UID:</span>
                      <span className="text-white font-bold">{order.uid}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">In-Game Name:</span>
                      <span className="text-white font-bold">{order.ign}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Popularity Amount:</span>
                      <span className="text-[#00FF88] font-black">{order.popAmount} K</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="sm:col-span-2">
                      <span className="text-slate-500 block">Item Package:</span>
                      <span className="text-white font-bold">{order.serviceTitle}</span>
                      {order.serviceDetails && (
                        <span className="text-slate-400 text-[11px] block mt-0.5">
                          {order.serviceDetails}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500 block">Delivery Contact:</span>
                      <span className="text-[#00FF88] font-bold">
                        {order.deliveryContact || "Dispatched"}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Admin Note if present */}
              {order.adminNote && (
                <div className="p-3 bg-white/[0.02] border border-white/10 rounded-lg text-xs font-mono">
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-1">
                    Admin Dispatch Note:
                  </span>
                  <span className="text-slate-200">{order.adminNote}</span>
                </div>
              )}

              {/* Support CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs font-mono text-slate-400">
                <span>Questions about this order?</span>
                <div className="flex items-center gap-3">
                  <a
                    href={`https://wa.me/918920598379?text=${encodeURIComponent(
                      `Hello, inquiring about my GrindNation order ${order.id}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-300 hover:text-[#00FF88] flex items-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#00FF88]" />
                    WhatsApp
                  </a>
                  <a
                    href="https://t.me/sketchx22"
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-300 hover:text-[#00FF88] flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5 text-[#00FF88]" />
                    Telegram
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-xl mx-auto py-20 text-center font-mono text-xs text-slate-400">
          Loading order tracking system...
        </div>
      }
    >
      <TrackingContent />
    </Suspense>
  );
}
