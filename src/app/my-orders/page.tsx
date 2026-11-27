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
  User,
  Shield,
  KeyRound,
  Check,
  Copy,
  Lock,
  Layers,
  MessageCircle,
} from "lucide-react";
import { Order, OrderStatus, ServiceType, CustomerDashboardMetrics } from "@/lib/types";

export default function MyOrdersPage() {
  const router = useRouter();

  // Data states
  const [orders, setOrders] = useState<Order[]>([]);
  const [metrics, setMetrics] = useState<CustomerDashboardMetrics>({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpentINR: 0,
  });
  const [user, setUser] = useState<{ id: string; email: string; name?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  // Active view tab
  const [activeTab, setActiveTab] = useState<"orders" | "security" | "support">("orders");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState(false);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();
        if (!meData.authenticated || !meData.user) {
          router.push("/login?redirect=/my-orders");
          return;
        }
        setUser(meData.user);

        const ordersRes = await fetch("/api/auth/orders");
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData.orders || []);
          if (ordersData.metrics) {
            setMetrics(ordersData.metrics);
          }
          if (ordersData.user) {
            setUser(ordersData.user);
          }
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  function handleCopyId(id: string) {
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setPwError("New password must be at least 6 characters long.");
      return;
    }

    setPwLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password.");

      setPwSuccess("Password successfully updated!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPwError(err.message || "Failed to update password.");
    } finally {
      setPwLoading(false);
    }
  }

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

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === "all") return true;
    return o.status === statusFilter;
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center font-sans text-xs text-slate-400">
        <span className="w-4 h-4 border-2 border-[#00FF88] border-t-transparent rounded-full animate-spin mr-3" />
        Loading your account dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO STORE</span>
        </Link>
        <span className="text-xs font-mono text-[#00FF88] flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5" />
          AUTHENTICATED SECURE SESSION
        </span>
      </div>

      {/* Profile & KPI Header Card */}
      <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/95 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[#00FF88]/40" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00FF88]/20 to-[#A855F7]/20 border border-[#00FF88]/40 flex items-center justify-center text-[#00FF88] font-black text-xl shadow-lg">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : "GN"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {user?.name || "Member Gamer"}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00FF88]/10 text-[#00FF88] border border-[#00FF88]/30">
                  VERIFIED ACCOUNT
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">{user?.email}</p>
              
              {/* Permanent Customer ID badge */}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[11px] font-mono text-slate-400">Customer ID:</span>
                <button
                  onClick={() => user?.id && handleCopyId(user.id)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 border border-white/10 hover:border-[#00FF88]/40 text-xs font-mono text-[#00FF88] transition-colors"
                  title="Click to copy permanent user ID"
                >
                  <span>{user?.id || "CUST-VERIFIED"}</span>
                  {copiedId ? <Check className="w-3 h-3 text-[#00FF88]" /> : <Copy className="w-3 h-3 text-slate-500" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/order"
              className="px-5 py-2.5 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold text-xs clip-corner-sm flex items-center gap-2 transition-all glow-green-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>NEW ORDER</span>
            </Link>
          </div>
        </div>

        {/* 4 Metric Bento Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[11px] uppercase font-mono text-slate-400 block tracking-wider">
              Total Orders
            </span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">
              {metrics.totalOrders}
            </span>
            <span className="text-[11px] text-slate-400 font-sans">Lifetime placed</span>
          </div>

          <div className="p-4 rounded-xl bg-yellow-500/[0.03] border border-yellow-500/20">
            <span className="text-[11px] uppercase font-mono text-yellow-400 block tracking-wider">
              In-Progress
            </span>
            <span className="text-2xl font-black text-yellow-400 mt-1 block font-mono">
              {metrics.pendingOrders}
            </span>
            <span className="text-[11px] text-yellow-500/70 font-sans">Awaiting fulfillment</span>
          </div>

          <div className="p-4 rounded-xl bg-[#00FF88]/[0.03] border border-[#00FF88]/20">
            <span className="text-[11px] uppercase font-mono text-[#00FF88] block tracking-wider">
              Completed
            </span>
            <span className="text-2xl font-black text-[#00FF88] mt-1 block font-mono">
              {metrics.completedOrders}
            </span>
            <span className="text-[11px] text-[#00FF88]/70 font-sans">Delivered &bull; Verified</span>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[11px] uppercase font-mono text-slate-400 block tracking-wider">
              Total Spent
            </span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">
              ₹{metrics.totalSpentINR.toLocaleString()}
            </span>
            <span className="text-[11px] text-slate-400 font-sans">Completed volume</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-white/10 font-mono text-xs">
        <button
          onClick={() => setActiveTab("orders")}
          className={`pb-3 px-4 font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "orders"
              ? "border-[#00FF88] text-[#00FF88]"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>ORDER HISTORY ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`pb-3 px-4 font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "security"
              ? "border-[#00FF88] text-[#00FF88]"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>ACCOUNT &amp; SECURITY</span>
        </button>

        <button
          onClick={() => setActiveTab("support")}
          className={`pb-3 px-4 font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "support"
              ? "border-[#00FF88] text-[#00FF88]"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>SUPPORT</span>
        </button>
      </div>

      {/* TAB 1: ORDER HISTORY */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          {/* Status Filters */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-slate-400 text-[11px] mr-1">Status:</span>
            {["all", "pending", "processing", "completed", "rejected"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg border capitalize transition-all ${
                  statusFilter === st
                    ? "bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88] font-bold"
                    : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="cyber-card p-12 rounded-2xl text-center border border-white/5 space-y-4">
              <Clock className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-white font-bold text-base font-sans">
                No Orders Matching Current Filter
              </h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto font-sans">
                {orders.length === 0
                  ? "You haven't placed any gaming orders under this permanent account yet."
                  : "No orders found with status: " + statusFilter}
              </p>
              <Link
                href="/order"
                className="inline-block px-6 py-3 bg-[#00FF88] text-black font-mono font-bold text-xs clip-corner-sm hover:bg-[#00FF88]/90 transition-all glow-green-sm"
              >
                BROWSE CATALOG &bull; ORDER NOW
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const meta = getServiceMeta(order.serviceType);
                const Icon = meta.icon;

                return (
                  <div
                    key={order.id}
                    className="cyber-card p-6 rounded-xl border border-white/10 bg-[#0F1420]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-5 transition-all hover:border-[#00FF88]/30"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 font-mono">
                        <span className="text-base font-black text-white">{order.id}</span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border ${meta.color}`}>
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

                      <div className="text-slate-400 text-xs font-mono">
                        Placed: {new Date(order.createdAt).toLocaleDateString()} at{" "}
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>

                      <div className="text-slate-300 text-xs pt-1 font-sans">
                        {order.serviceType === "popularity" || !order.serviceType ? (
                          <div className="font-mono">
                            Character UID: <span className="text-white font-bold">{order.uid}</span> ({order.ign}) &bull;{" "}
                            <span className="text-[#00FF88] font-bold">{order.popAmount} K</span> (@₹{order.ratePerK})
                          </div>
                        ) : (
                          <div>
                            <span className="text-white font-bold">{order.serviceTitle}</span>
                            {order.deliveryContact && (
                              <span className="text-slate-400 block text-xs mt-0.5 font-mono">
                                Delivery channel: {order.deliveryContact}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {order.upiRef && (
                        <div className="text-[11px] font-mono text-[#00FF88]">
                          Payment UTR: {order.upiRef}
                        </div>
                      )}
                    </div>

                    <div className="flex sm:flex-col sm:items-end justify-between items-center gap-3 font-mono">
                      <span className="text-xl font-black text-white">
                        ₹{order.totalPrice.toFixed(2)}
                      </span>
                      <Link
                        href={`/track?orderId=${order.id}`}
                        className="px-4 py-2 border border-[#00FF88]/30 hover:border-[#00FF88] text-[#00FF88] hover:bg-[#00FF88]/10 rounded-lg text-xs transition-colors flex items-center gap-1.5"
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
      )}

      {/* TAB 2: ACCOUNT & SECURITY */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Account Profile Card */}
          <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/90 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#00FF88]" />
              Account Identity
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Your account is permanently registered on our database. You can sign in from any device, tablet or browser to view your complete order history.
            </p>

            <div className="space-y-3 pt-2 text-xs font-mono">
              <div className="p-3 rounded-lg bg-black/40 border border-white/5">
                <span className="text-slate-400 block text-[10px] uppercase">Registered Email</span>
                <span className="text-white font-bold">{user?.email}</span>
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-white/5">
                <span className="text-slate-400 block text-[10px] uppercase">Permanent Customer ID</span>
                <span className="text-[#00FF88] font-bold">{user?.id}</span>
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-white/5">
                <span className="text-slate-400 block text-[10px] uppercase">Authentication Status</span>
                <span className="text-slate-200">Persistent JWT Session (30-day cross-device)</span>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/90 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#00FF88]" />
              Update Password
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Choose a strong password with at least 6 characters.
            </p>

            {pwError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pwError}</span>
              </div>
            )}

            {pwSuccess && (
              <div className="p-3 rounded-lg bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{pwSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 uppercase font-mono text-[11px] mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    placeholder="Enter current password"
                    className="w-full pl-9 pr-3 py-2 bg-black/50 border border-white/10 rounded-lg text-white font-sans focus:outline-none focus:border-[#00FF88]"
                  />
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 uppercase font-mono text-[11px] mb-1">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    className="w-full pl-9 pr-3 py-2 bg-black/50 border border-white/10 rounded-lg text-white font-sans focus:outline-none focus:border-[#00FF88]"
                  />
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 uppercase font-mono text-[11px] mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Re-enter new password"
                    className="w-full pl-9 pr-3 py-2 bg-black/50 border border-white/10 rounded-lg text-white font-sans focus:outline-none focus:border-[#00FF88]"
                  />
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                </div>
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="w-full py-2.5 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold text-xs clip-corner-sm transition-all glow-green-sm flex items-center justify-center gap-1.5"
              >
                {pwLoading ? "UPDATING PASSWORD..." : "SAVE NEW PASSWORD"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: SUPPORT & HELP */}
      {activeTab === "support" && (
        <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420]/90 space-y-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#00FF88]" />
              24/7 Operations Support
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Have questions about your order or need instant slot verification? Our operations dispatch desk is available round-the-clock.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="https://wa.me/918920598379"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-xl border border-white/10 hover:border-emerald-500/50 bg-emerald-500/[0.03] transition-all group flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-white font-bold block text-sm">WhatsApp Priority Desk</span>
                <span className="text-slate-400 text-xs font-mono">+91 8920598379</span>
              </div>
            </a>

            <a
              href="https://t.me/sketchx22"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-xl border border-white/10 hover:border-sky-500/50 bg-sky-500/[0.03] transition-all group flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                <Send className="w-6 h-6" />
              </div>
              <div>
                <span className="text-white font-bold block text-sm">Telegram Direct Channel</span>
                <span className="text-slate-400 text-xs font-mono">@sketchx22</span>
              </div>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
