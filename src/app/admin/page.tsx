"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Terminal,
  LogOut,
  Layers,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Copy,
  Check,
  ExternalLink,
  Eye,
  Trash2,
  RefreshCw,
  Save,
  Download,
  Settings,
  X,
  MessageCircle,
  Send,
} from "lucide-react";
import { Order, OrderStatus, StockConfig, DashboardStats } from "@/lib/types";

export default function AdminDashboardPage() {
  const router = useRouter();

  // Auth & loading states
  const [authChecking, setAuthChecking] = useState(true);
  const [loadingData, setLoadingData] = useState(true);

  // Data states
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stockConfig, setStockConfig] = useState<StockConfig | null>(null);

  // Stock edit states
  const [editingStockK, setEditingStockK] = useState("");
  const [editingRate, setEditingRate] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSuccessMsg, setConfigSuccessMsg] = useState<string | null>(null);

  // Settings drawer / modal
  const [showSettings, setShowSettings] = useState(false);
  const [upiIdInput, setUpiIdInput] = useState("");
  const [upiPayeeInput, setUpiPayeeInput] = useState("");
  const [telegramInput, setTelegramInput] = useState("");
  const [whatsappInput, setWhatsappInput] = useState("");

  // Orders table filter & search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // Screenshot Preview Modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Check auth on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/me");
        const data = await res.json();
        if (!data.authenticated) {
          router.push("/admin/login");
          return;
        }
        setAuthChecking(false);
        loadAllData();
      } catch {
        router.push("/admin/login");
      }
    }
    checkAuth();
  }, [router]);

  async function loadAllData() {
    setLoadingData(true);
    try {
      const [statsRes, ordersRes, stockRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/orders"),
        fetch("/api/stock"),
      ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s.stats);
      }
      if (ordersRes.ok) {
        const o = await ordersRes.json();
        setOrders(o.orders || []);
      }
      if (stockRes.ok) {
        const cfg = await stockRes.json();
        setStockConfig(cfg);
        setEditingStockK(String(cfg.availableStockK));
        setEditingRate(String(cfg.defaultRatePerK));
        setUpiIdInput(cfg.upiId || "");
        setUpiPayeeInput(cfg.upiPayeeName || "");
        setTelegramInput(cfg.telegramHandle || "");
        setWhatsappInput(cfg.whatsappNumber || "");
      }
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoadingData(false);
    }
  }

  // Handle Stock & Rate Quick Update
  async function handleQuickStockUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSuccessMsg(null);

    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          availableStockK: parseFloat(editingStockK) || 0,
          defaultRatePerK: parseFloat(editingRate) || 0,
        }),
      });

      if (!res.ok) throw new Error("Failed to update stock");

      const data = await res.json();
      setStockConfig(data.stock);
      setConfigSuccessMsg("Stock & Rate successfully updated!");
      setTimeout(() => setConfigSuccessMsg(null), 3000);
      loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingConfig(false);
    }
  }

  // Toggle Orders Open / Pause
  async function handleToggleOrdersOpen() {
    if (!stockConfig) return;
    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isOrdersOpen: !stockConfig.isOrdersOpen,
        }),
      });
      if (res.ok) {
        setStockConfig((prev: any) => ({ ...prev, isOrdersOpen: !prev.isOrdersOpen }));
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Save Full Settings (UPI & Contacts)
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upiId: upiIdInput.trim(),
          upiPayeeName: upiPayeeInput.trim(),
          telegramHandle: telegramInput.trim(),
          whatsappNumber: whatsappInput.trim(),
        }),
      });

      if (res.ok) {
        setShowSettings(false);
        loadAllData();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Update single order status
  async function handleUpdateStatus(orderId: string, newStatus: OrderStatus) {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        // refresh stats
        const statsRes = await fetch("/api/admin/stats");
        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats(s.stats);
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Update order note
  async function handleUpdateNote(orderId: string, note: string) {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNote: note }),
      });
    } catch (err) {
      console.error(err);
    }
  }

  // Delete Order
  async function handleDeleteOrder(orderId: string) {
    if (!confirm(`Are you sure you want to delete order ${orderId}?`)) return;

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Copy UID helper
  function handleCopyUid(uid: string) {
    navigator.clipboard.writeText(uid);
    setCopiedUid(uid);
    setTimeout(() => setCopiedUid(null), 1500);
  }

  // Export orders to CSV
  function handleExportCsv() {
    if (orders.length === 0) return;

    const headers = [
      "Order ID",
      "Player UID",
      "In Game Name",
      "Pop Amount (K)",
      "Rate Per K (INR)",
      "Total Price (INR)",
      "Contact Method",
      "Contact Value",
      "Start Time",
      "UPI Reference",
      "Status",
      "Created At",
    ];

    const rows = orders.map((o) => [
      o.id,
      o.uid,
      `"${o.ign.replace(/"/g, '""')}"`,
      o.popAmount,
      o.ratePerK,
      o.totalPrice,
      o.contactMethod || "Direct",
      `"${o.contactValue || "N/A"}"`,
      `"${o.startTime || "Immediate"}"`,
      `"${o.upiRef || ""}"`,
      o.status,
      o.createdAt,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `grindnation_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Logout
  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  // Filter & search orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      statusFilter === "all" ? true : o.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.uid.toLowerCase().includes(q) ||
      o.ign.toLowerCase().includes(q) ||
      (o.contactValue && o.contactValue.toLowerCase().includes(q)) ||
      (o.upiRef && o.upiRef.toLowerCase().includes(q));

    return matchesStatus && matchesSearch;
  });

  if (authChecking) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center font-mono text-xs text-slate-400">
        Verifying admin authorization...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00FF88]/10 border border-[#00FF88]/40 flex items-center justify-center text-[#00FF88] glow-green-sm">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wider">
              ADMIN COMMAND CONSOLE
            </h1>
            <span className="text-xs font-mono text-slate-400">
              Live Stock &amp; Order Dispatch Management
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <button
            onClick={() => setShowSettings(true)}
            className="px-3 py-2 bg-white/[0.04] border border-white/10 hover:border-[#00FF88]/40 text-slate-300 hover:text-white rounded flex items-center gap-1.5 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
          <button
            onClick={loadAllData}
            className="px-3 py-2 bg-white/[0.04] border border-white/10 hover:border-[#00FF88]/40 text-slate-300 hover:text-white rounded flex items-center gap-1.5 transition-colors"
            title="Refresh All"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleLogout}
            className="px-3 py-2 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 rounded flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Orders */}
        <div className="cyber-card p-4 rounded-xl border border-white/5">
          <span className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">
            Total Orders
          </span>
          <span className="text-2xl font-mono font-black text-white mt-1 block">
            {stats ? stats.totalOrders : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">All-time count</span>
        </div>

        {/* Action Needed (Pending) */}
        <div className="cyber-card p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.02]">
          <span className="text-[10px] uppercase font-mono text-yellow-400 block tracking-wider">
            Pending / Active
          </span>
          <span className="text-2xl font-mono font-black text-yellow-400 mt-1 block">
            {stats ? stats.pendingOrders : "---"}
          </span>
          <span className="text-[11px] font-mono text-yellow-500/70">Needs dispatch</span>
        </div>

        {/* Total Delivered */}
        <div className="cyber-card p-4 rounded-xl border border-[#00FF88]/20 bg-[#00FF88]/[0.02]">
          <span className="text-[10px] uppercase font-mono text-[#00FF88] block tracking-wider">
            Delivered Pop
          </span>
          <span className="text-2xl font-mono font-black text-[#00FF88] mt-1 block">
            {stats ? stats.totalPopDeliveredK.toLocaleString() : "---"} K
          </span>
          <span className="text-[11px] font-mono text-slate-500">Popularity units</span>
        </div>

        {/* Total Revenue */}
        <div className="cyber-card p-4 rounded-xl border border-white/5">
          <span className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">
            Total Revenue
          </span>
          <span className="text-2xl font-mono font-black text-white mt-1 block">
            ₹{stats ? stats.totalRevenueINR.toLocaleString() : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">Completed orders</span>
        </div>

        {/* Available Stock */}
        <div className="col-span-2 sm:col-span-1 cyber-card p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.02]">
          <span className="text-[10px] uppercase font-mono text-cyan-400 block tracking-wider">
            Reserve Stock
          </span>
          <span className="text-2xl font-mono font-black text-cyan-400 mt-1 block">
            {stockConfig ? stockConfig.availableStockK.toLocaleString() : "---"} K
          </span>
          <span className="text-[11px] font-mono text-slate-500">Available units</span>
        </div>
      </div>

      {/* Quick Stock & Rate Control Card */}
      <div className="cyber-card p-6 rounded-2xl border border-[#00FF88]/20 bg-[#0F1420]/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-mono font-bold text-white tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00FF88]" />
              LIVE STOCK &amp; PRICING CONTROLS
            </h3>
            <p className="text-xs font-mono text-slate-400">
              Changes reflect instantly across the public homepage and order price calculator.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-slate-400">Orders Status:</span>
            <button
              onClick={handleToggleOrdersOpen}
              className={`px-3 py-1.5 rounded font-bold border transition-all ${
                stockConfig?.isOrdersOpen
                  ? "bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88]"
                  : "bg-red-500/20 border-red-500 text-red-400"
              }`}
            >
              {stockConfig?.isOrdersOpen ? "ONLINE (ACCEPTING)" : "PAUSED (CLOSED)"}
            </button>
          </div>
        </div>

        <form onSubmit={handleQuickStockUpdate} className="flex flex-wrap items-end gap-4">
          <div className="w-44">
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Available Stock (K)
            </label>
            <input
              type="number"
              value={editingStockK}
              onChange={(e) => setEditingStockK(e.target.value)}
              className="w-full px-3 py-2 bg-black/50 border border-white/10 rounded font-mono text-xs text-white focus:outline-none focus:border-[#00FF88]"
            />
          </div>

          <div className="w-36">
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Rate per K (₹)
            </label>
            <input
              type="number"
              step="0.01"
              value={editingRate}
              onChange={(e) => setEditingRate(e.target.value)}
              className="w-full px-3 py-2 bg-black/50 border border-white/10 rounded font-mono text-xs text-white focus:outline-none focus:border-[#00FF88]"
            />
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="px-5 py-2.5 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold text-xs clip-corner-sm flex items-center gap-1.5 glow-green-sm transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingConfig ? "SAVING..." : "UPDATE STOCK & RATE"}</span>
          </button>

          {configSuccessMsg && (
            <span className="text-xs font-mono text-[#00FF88] flex items-center gap-1 self-center">
              <Check className="w-3.5 h-3.5" />
              {configSuccessMsg}
            </span>
          )}
        </form>
      </div>

      {/* Orders Management Table Card */}
      <div className="cyber-card p-6 rounded-2xl border border-white/10 bg-[#0F1420]/90 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-mono font-bold text-white tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00FF88]" />
              ORDER DISPATCH QUEUE ({filteredOrders.length})
            </h3>
            <p className="text-xs font-mono text-slate-400">
              Filter, verify payment screenshots, and update delivery status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-white font-mono text-xs rounded flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs w-full sm:w-auto">
            {["all", "pending", "processing", "completed", "rejected"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded capitalize border transition-all ${
                  statusFilter === st
                    ? "bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88]"
                    : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search UID, IGN, ID..."
              className="w-full pl-9 pr-3 py-1.5 bg-black/40 border border-white/10 rounded font-mono text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-[#00FF88]"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto border border-white/5 rounded-xl">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-black/60 text-slate-400 uppercase tracking-wider text-[11px] border-b border-white/10">
                <th className="py-3 px-4">Order ID &amp; Time</th>
                <th className="py-3 px-4">Player Details</th>
                <th className="py-3 px-4">Amount &amp; Price</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Proof</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Admin Note</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No orders matching current filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Order ID & Time */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold text-white">{order.id}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}{" "}
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    {/* Player Details */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-bold text-[#00FF88]">
                        <span>{order.uid}</span>
                        <button
                          onClick={() => handleCopyUid(order.uid)}
                          className="hover:text-white"
                          title="Copy UID"
                        >
                          {copiedUid === order.uid ? (
                            <Check className="w-3 h-3 text-[#00FF88]" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-500" />
                          )}
                        </button>
                      </div>
                      <div className="text-[11px] text-slate-300">{order.ign}</div>
                    </td>

                    {/* Amount & Price */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-black text-white">{order.popAmount} K</div>
                      <div className="text-[11px] text-slate-400">
                        ₹{order.totalPrice.toFixed(2)} (@₹{order.ratePerK})
                      </div>
                    </td>

                    {/* Contact / Delivery Channel */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {order.contactValue ? (
                        <>
                          <div className="capitalize text-slate-400 text-[10px]">
                            {order.contactMethod || "Direct"}
                          </div>
                          <div className="text-white flex items-center gap-1.5">
                            <span>{order.contactValue}</span>
                            {order.contactMethod === "telegram" ? (
                              <a
                                href={`https://t.me/${order.contactValue.replace("@", "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#00FF88] hover:underline"
                              >
                                <Send className="w-3 h-3" />
                              </a>
                            ) : order.contactMethod === "whatsapp" ? (
                              <a
                                href={`https://wa.me/${order.contactValue.replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#00FF88] hover:underline"
                              >
                                <MessageCircle className="w-3 h-3" />
                              </a>
                            ) : null}
                          </div>
                        </>
                      ) : (
                        <div className="text-slate-400 text-[11px] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88]" />
                          <span>In-Game Direct</span>
                        </div>
                      )}
                    </td>

                    {/* Proof */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {order.paymentScreenshot ? (
                        <button
                          onClick={() => setPreviewImage(order.paymentScreenshot!)}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-white/[0.05] hover:bg-[#00FF88]/20 hover:text-[#00FF88] border border-white/10 rounded text-[11px] text-slate-300 transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          View Image
                        </button>
                      ) : (
                        <span className="text-slate-600 text-[11px]">No image</span>
                      )}
                      {order.upiRef && (
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[120px]" title={order.upiRef}>
                          Ref: {order.upiRef}
                        </div>
                      )}
                    </td>

                    {/* Status Dropdown */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateStatus(order.id, e.target.value as OrderStatus)
                        }
                        className={`px-2.5 py-1 rounded text-xs font-mono font-bold border focus:outline-none bg-black/60 ${
                          order.status === "completed"
                            ? "text-[#00FF88] border-[#00FF88]/40"
                            : order.status === "processing"
                            ? "text-cyan-400 border-cyan-400/40"
                            : order.status === "rejected"
                            ? "text-red-400 border-red-400/40"
                            : "text-yellow-400 border-yellow-400/40"
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>

                    {/* Admin Note */}
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        defaultValue={order.adminNote || ""}
                        onBlur={(e) => handleUpdateNote(order.id, e.target.value)}
                        placeholder="Add internal note..."
                        className="w-32 sm:w-40 px-2 py-1 bg-transparent border-b border-white/10 hover:border-white/30 focus:border-[#00FF88] text-[11px] text-white focus:outline-none"
                      />
                    </td>

                    {/* Delete */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                        title="Delete Order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="cyber-card w-full max-w-lg p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420] relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <h3 className="text-base font-mono font-bold text-white tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#00FF88]" />
                PAYMENT &amp; CONTACT CONFIGURATION
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-slate-300 uppercase tracking-wider mb-1">
                  UPI ID (For QR Code Payments)
                </label>
                <input
                  type="text"
                  value={upiIdInput}
                  onChange={(e) => setUpiIdInput(e.target.value)}
                  placeholder="e.g. yourhandle@upi"
                  className="w-full px-3 py-2 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase tracking-wider mb-1">
                  UPI Payee Name (Displayed in UPI app)
                </label>
                <input
                  type="text"
                  value={upiPayeeInput}
                  onChange={(e) => setUpiPayeeInput(e.target.value)}
                  placeholder="e.g. GRINDNATION"
                  className="w-full px-3 py-2 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase tracking-wider mb-1">
                  Telegram Username (Without @)
                </label>
                <input
                  type="text"
                  value={telegramInput}
                  onChange={(e) => setTelegramInput(e.target.value)}
                  placeholder="e.g. sketchx22"
                  className="w-full px-3 py-2 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase tracking-wider mb-1">
                  WhatsApp Support Number (With Country Code)
                </label>
                <input
                  type="text"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="e.g. 918920598379"
                  className="w-full px-3 py-2 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 border border-white/10 text-slate-400 hover:text-white rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#00FF88] text-black font-bold clip-corner-sm hover:bg-[#00FF88]/90"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-2xl max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-[#00FF88] font-mono text-xs flex items-center gap-1"
            >
              <X className="w-5 h-5" />
              <span>CLOSE</span>
            </button>
            <img
              src={previewImage}
              alt="Payment Proof"
              className="max-w-full max-h-[80vh] object-contain rounded-xl border border-white/20 shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
