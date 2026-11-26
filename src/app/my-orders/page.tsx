"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Activity,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  ExternalLink,
  Gamepad2,
  Send,
  Crown,
  Diamond,
  Zap,
} from "lucide-react";
import { Order, OrderStatus, ServiceType } from "@/lib/types";

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();
        if (!meData.authenticated) {
          router.push("/login?redirect=/my-orders");
          return;
        }
        setUser(meData.user);

        const ordersRes = await fetch("/api/auth/orders");
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData.orders || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  function getStatusBadge(status: OrderStatus) {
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

  function getServiceMeta(srvType?: ServiceType) {
    switch (srvType) {
      case "bgmi_id":
        return { label: "BGMI Level 1 ID", icon: Gamepad2, color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" };
      case "twitter_id":
        return { label: "Twitter Fresh ID", icon: Send, color: "text-sky-400 border-sky-500/30 bg-sky-500/10" };
      case "gold_id":
        return { label: "Gold ID Craft", icon: Crown, color: "text-amber-400 border-amber-500/30 bg-amber-500/10" };
      case "bgmi_uc":
        return { label: "BGMI UC Pack", icon: Diamond, color: "text-purple-400 border-purple-500/30 bg-purple-500/10" };
      default:
        return { label: "Popularity", icon: Zap, color: "text-[#00FF88] border-[#00FF88]/30 bg-[#00FF88]/10" };
    }
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center font-mono text-xs text-slate-400">
        Loading your order history...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO HOME</span>
        </Link>
        <div className="text-xs font-mono text-slate-400">
          Account: <span className="text-[#00FF88] font-bold">{user?.email}</span>
        </div>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wider flex items-center gap-3">
          <ShoppingBag className="w-7 h-7 text-[#00FF88]" />
          MY ORDERS ({orders.length})
        </h1>
        <p className="text-slate-400 text-xs font-mono mt-1">
          Track the live delivery progress of all gaming orders linked to your account.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="cyber-card p-12 rounded-2xl text-center border border-white/5 space-y-4">
          <Clock className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-white font-mono font-bold text-base">
            No Orders Placed Yet
          </h3>
          <p className="text-slate-400 text-xs font-mono max-w-sm mx-auto">
            You haven&apos;t placed any gaming orders under this account yet.
          </p>
          <Link
            href="/order"
            className="inline-block px-6 py-3 bg-[#00FF88] text-black font-mono font-bold text-xs clip-corner-sm hover:bg-[#00FF88]/90 transition-all glow-green-sm"
          >
            EXPLORE STORE &bull; ORDER NOW
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = getServiceMeta(order.serviceType);
            const Icon = meta.icon;

            return (
              <div
                key={order.id}
                className="cyber-card p-6 rounded-xl border border-white/10 bg-[#0F1420]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-black text-white">{order.id}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${meta.color}`}>
                      <Icon className="w-3 h-3" />
                      {meta.label}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${getStatusBadge(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="text-slate-400 text-[11px]">
                    Placed: {new Date(order.createdAt).toLocaleDateString()} at{" "}
                    {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>

                  <div className="text-slate-300 pt-1">
                    {order.serviceType === "popularity" || !order.serviceType ? (
                      <>
                        UID: <span className="text-white font-bold">{order.uid}</span> ({order.ign}) &bull;{" "}
                        <span className="text-[#00FF88] font-bold">{order.popAmount} K</span> (@₹{order.ratePerK})
                      </>
                    ) : (
                      <>
                        <span className="text-white font-bold">{order.serviceTitle}</span>
                        {order.deliveryContact && (
                          <span className="text-slate-400 block text-[11px] mt-0.5">
                            Delivery to: {order.deliveryContact}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col sm:items-end justify-between items-center gap-2 font-mono">
                  <span className="text-xl font-black text-white">
                    ₹{order.totalPrice.toFixed(2)}
                  </span>
                  <Link
                    href={`/track?orderId=${order.id}`}
                    className="px-3.5 py-1.5 border border-[#00FF88]/30 hover:border-[#00FF88] text-[#00FF88] hover:bg-[#00FF88]/10 rounded text-xs transition-colors flex items-center gap-1.5"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Live Track</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
