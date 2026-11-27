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
  Gamepad2,
  Crown,
  Diamond,
  Zap,
  ShoppingBag,
  Mail,
} from "lucide-react";
import { Order, OrderStatus, StockConfig, DashboardStats, ServiceType } from "@/lib/types";

export default function AdminDashboardPage() {
  const router = useRouter();

  // Auth & loading states
  const [authChecking, setAuthChecking] = useState(true);
  const [loadingData, setLoadingData] = useState(true);

  // Data states
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stockConfig, setStockConfig] = useState<StockConfig | null>(null);

  // Multi-service stock & pricing states
  const [activeStockTab, setActiveStockTab] = useState<"all" | "popularity" | "bgmi_id" | "twitter_id" | "gold_id" | "bgmi_uc">("all");
  const [editingStockK, setEditingStockK] = useState("");
  const [editingRate, setEditingRate] = useState("");

  // Level 1 IDs
  const [editingBgmiStock, setEditingBgmiStock] = useState("");
  const [editingBgmi1xPrice, setEditingBgmi1xPrice] = useState("49");
  const [editingBgmi3xPrice, setEditingBgmi3xPrice] = useState("129");
  const [editingBgmi5xPrice, setEditingBgmi5xPrice] = useState("199");
  const [editingBgmi10xPrice, setEditingBgmi10xPrice] = useState("349");

  // Twitter IDs
  const [editingTwitterStock, setEditingTwitterStock] = useState("");
  const [editingTwitter1xPrice, setEditingTwitter1xPrice] = useState("35");
  const [editingTwitter3xPrice, setEditingTwitter3xPrice] = useState("99");
  const [editingTwitter5xPrice, setEditingTwitter5xPrice] = useState("159");
  const [editingTwitter10xPrice, setEditingTwitter10xPrice] = useState("299");

  // Gold IDs
  const [editingGoldStock, setEditingGoldStock] = useState("15");
  const [editingGoldCustomPrice, setEditingGoldCustomPrice] = useState("199");
  const [editingGoldComboPrice, setEditingGoldComboPrice] = useState("449");
  const [editingGoldSquadPrice, setEditingGoldSquadPrice] = useState("549");

  // BGMI UC
  const [editingUcStock, setEditingUcStock] = useState("500");
  const [editingUc60Price, setEditingUc60Price] = useState("75");
  const [editingUc385Price, setEditingUc385Price] = useState("380");
  const [editingUc720Price, setEditingUc720Price] = useState("749");
  const [editingUc1800Price, setEditingUc1800Price] = useState("1850");
  const [editingUc3850Price, setEditingUc3850Price] = useState("3799");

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
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // Screenshot Preview Modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [resendingEmailId, setResendingEmailId] = useState<string | null>(null);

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
        // Popularity
        setEditingStockK(String(cfg.availableStockK ?? 91380));
        setEditingRate(String(cfg.defaultRatePerK ?? 50));

        // Level 1 IDs
        setEditingBgmiStock(String(cfg.bgmiLevel1Stock ?? 48));
        setEditingBgmi1xPrice(String(cfg.bgmi1xPrice ?? 49));
        setEditingBgmi3xPrice(String(cfg.bgmi3xPrice ?? 129));
        setEditingBgmi5xPrice(String(cfg.bgmi5xPrice ?? 199));
        setEditingBgmi10xPrice(String(cfg.bgmi10xPrice ?? 349));

        // Twitter IDs
        setEditingTwitterStock(String(cfg.twitterFreshStock ?? 120));
        setEditingTwitter1xPrice(String(cfg.twitter1xPrice ?? 35));
        setEditingTwitter3xPrice(String(cfg.twitter3xPrice ?? 99));
        setEditingTwitter5xPrice(String(cfg.twitter5xPrice ?? 159));
        setEditingTwitter10xPrice(String(cfg.twitter10xPrice ?? 299));

        // Gold IDs
        setEditingGoldStock(String(cfg.goldIdStock ?? 15));
        setEditingGoldCustomPrice(String(cfg.goldCustomPrice ?? 199));
        setEditingGoldComboPrice(String(cfg.goldComboPrice ?? 449));
        setEditingGoldSquadPrice(String(cfg.goldSquadPrice ?? 549));

        // BGMI UC
        setEditingUcStock(String(cfg.bgmiUcStock ?? 500));
        setEditingUc60Price(String(cfg.uc60Price ?? 75));
        setEditingUc385Price(String(cfg.uc385Price ?? 380));
        setEditingUc720Price(String(cfg.uc720Price ?? 749));
        setEditingUc1800Price(String(cfg.uc1800Price ?? 1850));
        setEditingUc3850Price(String(cfg.uc3850Price ?? 3799));

        // Payment & Contact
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

  // Handle Multi-Service Stock & Rate Quick Update
  async function handleQuickStockUpdate(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSavingConfig(true);
    setConfigSuccessMsg(null);

    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          availableStockK: parseFloat(editingStockK) || 0,
          defaultRatePerK: parseFloat(editingRate) || 0,

          bgmiLevel1Stock: parseInt(editingBgmiStock, 10) || 0,
          bgmi1xPrice: parseFloat(editingBgmi1xPrice) || 49,
          bgmi3xPrice: parseFloat(editingBgmi3xPrice) || 129,
          bgmi5xPrice: parseFloat(editingBgmi5xPrice) || 199,
          bgmi10xPrice: parseFloat(editingBgmi10xPrice) || 349,

          twitterFreshStock: parseInt(editingTwitterStock, 10) || 0,
          twitter1xPrice: parseFloat(editingTwitter1xPrice) || 35,
          twitter3xPrice: parseFloat(editingTwitter3xPrice) || 99,
          twitter5xPrice: parseFloat(editingTwitter5xPrice) || 159,
          twitter10xPrice: parseFloat(editingTwitter10xPrice) || 299,

          goldIdStock: parseInt(editingGoldStock, 10) || 15,
          goldCustomPrice: parseFloat(editingGoldCustomPrice) || 199,
          goldComboPrice: parseFloat(editingGoldComboPrice) || 449,
          goldSquadPrice: parseFloat(editingGoldSquadPrice) || 549,

          bgmiUcStock: parseInt(editingUcStock, 10) || 500,
          uc60Price: parseFloat(editingUc60Price) || 75,
          uc385Price: parseFloat(editingUc385Price) || 380,
          uc720Price: parseFloat(editingUc720Price) || 749,
          uc1800Price: parseFloat(editingUc1800Price) || 1850,
          uc3850Price: parseFloat(editingUc3850Price) || 3799,
        }),
      });

      if (!res.ok) throw new Error("Failed to update stock and pricing");

      const data = await res.json();
      setStockConfig(data.stock);
      setConfigSuccessMsg("All 5 Services inventory & prices updated live!");
      setTimeout(() => setConfigSuccessMsg(null), 3500);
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

  // Resend or retry order completion email
  async function handleResendEmail(orderId: string) {
    try {
      setResendingEmailId(orderId);
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resendEmail: true }),
      });

      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? data.order || { ...o, completionEmailSent: true, completionEmailError: undefined }
              : o
          )
        );
        alert(`Order completion email successfully triggered for #${orderId}!`);
      } else {
        const data = await res.json();
        alert(`Email dispatch failed: ${data.error || "Unknown server error"}`);
      }
    } catch (err: any) {
      alert(`Error triggering email: ${err.message}`);
    } finally {
      setResendingEmailId(null);
    }
  }

  // Copy text helper
  function handleCopyText(text: string) {
    navigator.clipboard.writeText(text);
    setCopiedUid(text);
    setTimeout(() => setCopiedUid(null), 1500);
  }

  // Export orders to CSV
  function handleExportCsv() {
    if (orders.length === 0) return;

    const headers = [
      "Order ID",
      "Customer Email",
      "Service Type",
      "Service Title",
      "Service Details",
      "Player UID",
      "In Game Name",
      "Pop Amount (K)",
      "Total Price (INR)",
      "Delivery Contact",
      "UPI Reference (UTR)",
      "Status",
      "Created At",
    ];

    const rows = orders.map((o) => [
      o.id,
      `"${o.customerEmail || ""}"`,
      o.serviceType || "popularity",
      `"${(o.serviceTitle || "").replace(/"/g, '""')}"`,
      `"${(o.serviceDetails || "").replace(/"/g, '""')}"`,
      o.uid,
      `"${o.ign.replace(/"/g, '""')}"`,
      o.popAmount ?? "",
      o.totalPrice,
      `"${(o.deliveryContact || o.contactValue || "").replace(/"/g, '""')}"`,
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
    const matchesStatus = statusFilter === "all" ? true : o.status === statusFilter;
    const matchesService =
      serviceFilter === "all"
        ? true
        : (o.serviceType || "popularity") === serviceFilter;

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      (o.customerEmail && o.customerEmail.toLowerCase().includes(q)) ||
      (o.uid && o.uid.toLowerCase().includes(q)) ||
      (o.ign && o.ign.toLowerCase().includes(q)) ||
      (o.serviceTitle && o.serviceTitle.toLowerCase().includes(q)) ||
      (o.deliveryContact && o.deliveryContact.toLowerCase().includes(q)) ||
      (o.upiRef && o.upiRef.toLowerCase().includes(q));

    return matchesStatus && matchesService && matchesSearch;
  });

  function getServiceBadge(srvType?: ServiceType) {
    switch (srvType) {
      case "bgmi_id":
        return {
          label: "BGMI LEVEL 1 ID",
          icon: Gamepad2,
          color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
        };
      case "twitter_id":
        return {
          label: "TWITTER FRESH ID",
          icon: Send,
          color: "text-sky-400 border-sky-500/30 bg-sky-500/10",
        };
      case "gold_id":
        return {
          label: "GOLD ID CRAFT",
          icon: Crown,
          color: "text-amber-400 border-amber-500/30 bg-amber-500/10",
        };
      case "bgmi_uc":
        return {
          label: "BGMI UC PACK",
          icon: Diamond,
          color: "text-purple-400 border-purple-500/30 bg-purple-500/10",
        };
      default:
        return {
          label: "POPULARITY",
          icon: Zap,
          color: "text-[#00FF88] border-[#00FF88]/30 bg-[#00FF88]/10",
        };
    }
  }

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
              Multi-Service Inventory &amp; Order Dispatch Management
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
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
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
          <span className="text-[11px] font-mono text-yellow-500/70">Needs verification</span>
        </div>

        {/* Total Revenue */}
        <div className="cyber-card p-4 rounded-xl border border-white/5">
          <span className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">
            Total Revenue
          </span>
          <span className="text-2xl font-mono font-black text-white mt-1 block">
            ₹{stats ? stats.totalRevenueINR.toLocaleString() : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">Completed volume</span>
        </div>

        {/* Available Pop Stock */}
        <div className="cyber-card p-4 rounded-xl border border-[#00FF88]/20 bg-[#00FF88]/[0.02]">
          <span className="text-[10px] uppercase font-mono text-[#00FF88] block tracking-wider">
            Pop Reserve
          </span>
          <span className="text-2xl font-mono font-black text-[#00FF88] mt-1 block">
            {stockConfig ? stockConfig.availableStockK.toLocaleString() : "---"} K
          </span>
          <span className="text-[11px] font-mono text-slate-500">Rate: ₹{stockConfig?.defaultRatePerK}/K</span>
        </div>

        {/* Level 1 ID Stock */}
        <div className="cyber-card p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.02]">
          <span className="text-[10px] uppercase font-mono text-cyan-400 block tracking-wider">
            Level 1 IDs
          </span>
          <span className="text-2xl font-mono font-black text-cyan-400 mt-1 block">
            {stockConfig ? stockConfig.bgmiLevel1Stock ?? 48 : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">Fresh scrim stock</span>
        </div>

        {/* Twitter Stock */}
        <div className="cyber-card p-4 rounded-xl border border-sky-500/20 bg-sky-500/[0.02]">
          <span className="text-[10px] uppercase font-mono text-sky-400 block tracking-wider">
            Twitter IDs
          </span>
          <span className="text-2xl font-mono font-black text-sky-400 mt-1 block">
            {stockConfig ? stockConfig.twitterFreshStock ?? 120 : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">Clean link accounts</span>
        </div>
      </div>

      {/* Multi-Product Stock & Pricing Control Card */}
      <div className="cyber-card p-6 sm:p-8 rounded-2xl border border-[#00FF88]/30 bg-[#0F1420]/95 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h3 className="text-base sm:text-lg font-mono font-bold text-white tracking-wider flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#00FF88]" />
              SERVICE STOCK &amp; PRICING MASTER CONTROLS
            </h3>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Directly control rate &amp; stock for all 5 services. Changes sync instantly to homepage radar &amp; checkout.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-slate-400">Storefront Status:</span>
            <button
              onClick={handleToggleOrdersOpen}
              className={`px-3.5 py-1.5 rounded font-bold border transition-all ${
                stockConfig?.isOrdersOpen
                  ? "bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88] glow-green-sm"
                  : "bg-red-500/20 border-red-500 text-red-400"
              }`}
            >
              {stockConfig?.isOrdersOpen ? "ONLINE (ACCEPTING ORDERS)" : "PAUSED (CLOSED)"}
            </button>
          </div>
        </div>

        {/* Service Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {[
            { id: "all", label: "All 5 Services", icon: Layers },
            { id: "popularity", label: "Popularity", icon: Zap },
            { id: "bgmi_id", label: "Level 1 IDs", icon: Gamepad2 },
            { id: "twitter_id", label: "Twitter IDs", icon: Send },
            { id: "gold_id", label: "Gold IDs", icon: Crown },
            { id: "bgmi_uc", label: "BGMI UC", icon: Diamond },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeStockTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveStockTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all ${
                  isActive
                    ? "bg-[#00FF88] text-black border-[#00FF88] font-bold shadow-sm"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleQuickStockUpdate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. Popularity Card */}
            {(activeStockTab === "all" || activeStockTab === "popularity") && (
              <div className="p-4 rounded-xl border border-[#00FF88]/30 bg-black/40 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-bold text-[#00FF88] flex items-center gap-1.5">
                    <Zap className="w-4 h-4" />
                    BGMI Popularity
                  </span>
                  <span className="text-[10px] text-slate-400">Scale Push</span>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-slate-400 mb-1">
                    Available Stock (K)
                  </label>
                  <input
                    type="number"
                    value={editingStockK}
                    onChange={(e) => setEditingStockK(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 focus:border-[#00FF88] rounded text-white focus:outline-none"
                    placeholder="91380"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-slate-400 mb-1">
                    Rate per 1,000 Pop (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingRate}
                    onChange={(e) => setEditingRate(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 focus:border-[#00FF88] rounded text-white focus:outline-none"
                    placeholder="50"
                  />
                </div>
              </div>
            )}

            {/* 2. Level 1 Scrim IDs Card */}
            {(activeStockTab === "all" || activeStockTab === "bgmi_id") && (
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-black/40 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4" />
                    Level 1 Scrim IDs
                  </span>
                  <span className="text-[10px] text-slate-400">Fresh Smurfs</span>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-cyan-400 mb-1">
                    Available Stock Count
                  </label>
                  <input
                    type="number"
                    value={editingBgmiStock}
                    onChange={(e) => setEditingBgmiStock(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-cyan-500/30 focus:border-cyan-400 rounded text-white focus:outline-none"
                    placeholder="48"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">1x ID Price (₹)</label>
                    <input
                      type="number"
                      value={editingBgmi1xPrice}
                      onChange={(e) => setEditingBgmi1xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-cyan-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">3x Pack Price (₹)</label>
                    <input
                      type="number"
                      value={editingBgmi3xPrice}
                      onChange={(e) => setEditingBgmi3xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-cyan-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">5x Pack Price (₹)</label>
                    <input
                      type="number"
                      value={editingBgmi5xPrice}
                      onChange={(e) => setEditingBgmi5xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-cyan-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">10x Team Price (₹)</label>
                    <input
                      type="number"
                      value={editingBgmi10xPrice}
                      onChange={(e) => setEditingBgmi10xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-cyan-400 rounded text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. Twitter (X) Fresh IDs Card */}
            {(activeStockTab === "all" || activeStockTab === "twitter_id") && (
              <div className="p-4 rounded-xl border border-sky-500/30 bg-black/40 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-bold text-sky-400 flex items-center gap-1.5">
                    <Send className="w-4 h-4" />
                    Twitter Fresh IDs
                  </span>
                  <span className="text-[10px] text-slate-400">Email Verified</span>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-sky-400 mb-1">
                    Available Stock Count
                  </label>
                  <input
                    type="number"
                    value={editingTwitterStock}
                    onChange={(e) => setEditingTwitterStock(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-sky-500/30 focus:border-sky-400 rounded text-white focus:outline-none"
                    placeholder="120"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">1x ID Price (₹)</label>
                    <input
                      type="number"
                      value={editingTwitter1xPrice}
                      onChange={(e) => setEditingTwitter1xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-sky-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">3x Pack Price (₹)</label>
                    <input
                      type="number"
                      value={editingTwitter3xPrice}
                      onChange={(e) => setEditingTwitter3xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-sky-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">5x Pack Price (₹)</label>
                    <input
                      type="number"
                      value={editingTwitter5xPrice}
                      onChange={(e) => setEditingTwitter5xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-sky-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">10x Bulk Price (₹)</label>
                    <input
                      type="number"
                      value={editingTwitter10xPrice}
                      onChange={(e) => setEditingTwitter10xPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-sky-400 rounded text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 4. Gold ID Creation Card */}
            {(activeStockTab === "all" || activeStockTab === "gold_id") && (
              <div className="p-4 rounded-xl border border-amber-500/30 bg-black/40 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-bold text-amber-400 flex items-center gap-1.5">
                    <Crown className="w-4 h-4" />
                    Gold ID &amp; Profile
                  </span>
                  <span className="text-[10px] text-slate-400">Custom Crafted</span>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-amber-400 mb-1">
                    Available Crafting Slots
                  </label>
                  <input
                    type="number"
                    value={editingGoldStock}
                    onChange={(e) => setEditingGoldStock(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-amber-500/30 focus:border-amber-400 rounded text-white focus:outline-none"
                    placeholder="15"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Custom Stylized ID (₹)</label>
                    <input
                      type="number"
                      value={editingGoldCustomPrice}
                      onChange={(e) => setEditingGoldCustomPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-amber-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Gold ID + 10K Pop Combo (₹)</label>
                    <input
                      type="number"
                      value={editingGoldComboPrice}
                      onChange={(e) => setEditingGoldComboPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-amber-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Squad Batch (3 IDs) (₹)</label>
                    <input
                      type="number"
                      value={editingGoldSquadPrice}
                      onChange={(e) => setEditingGoldSquadPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-amber-400 rounded text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. BGMI UC Direct Top-Up Card */}
            {(activeStockTab === "all" || activeStockTab === "bgmi_uc") && (
              <div className="p-4 rounded-xl border border-purple-500/30 bg-black/40 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-bold text-purple-400 flex items-center gap-1.5">
                    <Diamond className="w-4 h-4" />
                    BGMI UC Direct Top-Up
                  </span>
                  <span className="text-[10px] text-slate-400">UID Top-Up</span>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-purple-400 mb-1">
                    Available UC Stock Units
                  </label>
                  <input
                    type="number"
                    value={editingUcStock}
                    onChange={(e) => setEditingUcStock(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-purple-500/30 focus:border-purple-400 rounded text-white focus:outline-none"
                    placeholder="500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">60 UC (₹)</label>
                    <input
                      type="number"
                      value={editingUc60Price}
                      onChange={(e) => setEditingUc60Price(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-purple-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">385 UC (₹)</label>
                    <input
                      type="number"
                      value={editingUc385Price}
                      onChange={(e) => setEditingUc385Price(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-purple-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">720 UC (₹)</label>
                    <input
                      type="number"
                      value={editingUc720Price}
                      onChange={(e) => setEditingUc720Price(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-purple-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">1,800 UC (₹)</label>
                    <input
                      type="number"
                      value={editingUc1800Price}
                      onChange={(e) => setEditingUc1800Price(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-purple-400 rounded text-white focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] text-slate-400 mb-1">3,850 UC (₹)</label>
                    <input
                      type="number"
                      value={editingUc3850Price}
                      onChange={(e) => setEditingUc3850Price(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-black/60 border border-white/10 focus:border-purple-400 rounded text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="text-xs font-mono text-slate-400">
              {configSuccessMsg ? (
                <span className="text-[#00FF88] flex items-center gap-1.5 font-bold">
                  <Check className="w-4 h-4" />
                  {configSuccessMsg}
                </span>
              ) : (
                <span>Click save to instantly update pricing &amp; stocks on the live store.</span>
              )}
            </div>

            <button
              type="submit"
              disabled={savingConfig}
              className="w-full sm:w-auto px-6 py-3 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold text-xs clip-corner-sm flex items-center justify-center gap-2 glow-green-sm transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{savingConfig ? "SAVING CHANGES..." : "SAVE ALL INVENTORY & RATES"}</span>
            </button>
          </div>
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
              Verify mandatory payment screenshots and UTR numbers, dispatch credentials, and fulfill orders.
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

        {/* Filter Controls Bar */}
        <div className="space-y-3 pt-2">
          {/* Service Filters */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <span className="text-slate-400 text-[11px] mr-2">Service:</span>
            {[
              { id: "all", label: "All Services" },
              { id: "popularity", label: "⚡ Popularity" },
              { id: "bgmi_id", label: "🎮 Level 1 IDs" },
              { id: "twitter_id", label: "🐦 Twitter Accounts" },
              { id: "gold_id", label: "👑 Gold IDs" },
              { id: "bgmi_uc", label: "💎 UC Packs" },
            ].map((sf) => (
              <button
                key={sf.id}
                onClick={() => setServiceFilter(sf.id)}
                className={`px-3 py-1.5 rounded border transition-all ${
                  serviceFilter === sf.id
                    ? "bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88] font-bold"
                    : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>

          {/* Status Tabs & Search Input */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs w-full sm:w-auto">
              <span className="text-slate-400 text-[11px] mr-2">Status:</span>
              {["all", "pending", "processing", "completed", "rejected"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded capitalize border transition-all ${
                    statusFilter === st
                      ? "bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88] font-bold"
                      : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search UID, IGN, Email, UTR, ID..."
                className="w-full pl-9 pr-3 py-1.5 bg-black/40 border border-white/10 rounded font-mono text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-[#00FF88]"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto border border-white/5 rounded-xl">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-black/60 text-slate-400 uppercase tracking-wider text-[11px] border-b border-white/10">
                <th className="py-3 px-4">Order ID &amp; Customer</th>
                <th className="py-3 px-4">Service &amp; Item Details</th>
                <th className="py-3 px-4">Amount / Price</th>
                <th className="py-3 px-4">Delivery Channel</th>
                <th className="py-3 px-4">Proof &amp; UTR</th>
                <th className="py-3 px-4">Status &amp; Email</th>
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
                filteredOrders.map((order) => {
                  const srvBadge = getServiceBadge(order.serviceType);
                  const SrvIcon = srvBadge.icon;
                  const contact = order.deliveryContact || order.contactValue;

                  return (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Order ID & Customer Email */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <span>{order.id}</span>
                          <button
                            onClick={() => handleCopyText(order.id)}
                            className="hover:text-[#00FF88] text-slate-500"
                            title="Copy Order ID"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                        {order.userId && (
                          <div className="text-[10px] text-cyan-400 font-mono mt-0.5 font-semibold">
                            ID: {order.userId}
                          </div>
                        )}
                        <div className="text-[10px] text-[#00FF88] mt-0.5 font-medium">
                          {order.customerEmail || "Guest"}
                        </div>
                        {order.customerName && (
                          <div className="text-[10px] text-slate-400">
                            {order.customerName}
                          </div>
                        )}
                        <div className="text-[10px] text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString()}{" "}
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Service & Item Details */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${srvBadge.color}`}>
                            <SrvIcon className="w-3 h-3" />
                            {srvBadge.label}
                          </span>
                        </div>

                        {order.serviceType === "popularity" || !order.serviceType ? (
                          <div className="text-[11px]">
                            <span className="text-slate-400">UID: </span>
                            <span className="text-white font-bold">{order.uid}</span>
                            <span className="text-slate-400"> ({order.ign})</span>
                          </div>
                        ) : order.serviceType === "bgmi_uc" ? (
                          <div className="text-[11px]">
                            <div className="text-white font-bold">{order.serviceTitle}</div>
                            <div className="text-slate-400">UID: {order.uid} ({order.ign})</div>
                          </div>
                        ) : (
                          <div className="text-[11px] max-w-xs">
                            <div className="text-white font-bold">{order.serviceTitle}</div>
                            {order.serviceDetails && (
                              <div className="text-slate-400 text-[10px] truncate" title={order.serviceDetails}>
                                {order.serviceDetails}
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Amount & Price */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-black text-white text-sm">
                          ₹{order.totalPrice.toFixed(2)}
                        </div>
                        {order.popAmount ? (
                          <div className="text-[10px] text-slate-400">
                            {order.popAmount} K (@₹{order.ratePerK}/K)
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">Fixed Package</div>
                        )}
                      </td>

                      {/* Delivery Contact */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {contact ? (
                          <div className="space-y-1">
                            <div className="text-white font-bold flex items-center gap-1.5">
                              <span>{contact}</span>
                              <button
                                onClick={() => handleCopyText(contact)}
                                className="hover:text-white text-slate-500"
                                title="Copy Contact"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2 pt-0.5">
                              {/* WhatsApp Direct Link */}
                              <a
                                href={`https://wa.me/${contact.replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] hover:bg-emerald-500/20"
                                title="Chat on WhatsApp"
                              >
                                <MessageCircle className="w-2.5 h-2.5" />
                                <span>WA</span>
                              </a>
                              {/* Telegram Direct Link */}
                              <a
                                href={`https://t.me/${contact.replace("@", "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-400 text-[10px] hover:bg-sky-500/20"
                                title="Open Telegram"
                              >
                                <Send className="w-2.5 h-2.5" />
                                <span>TG</span>
                              </a>
                            </div>
                          </div>
                        ) : (
                          <div className="text-slate-400 text-[11px] flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88]" />
                            <span>In-Game Direct</span>
                          </div>
                        )}
                      </td>

                      {/* Proof & UTR */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {order.paymentScreenshot ? (
                          <button
                            onClick={() => setPreviewImage(order.paymentScreenshot!)}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-white/[0.05] hover:bg-[#00FF88]/20 hover:text-[#00FF88] border border-white/10 rounded text-[11px] text-slate-300 transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            View Screenshot
                          </button>
                        ) : (
                          <span className="text-yellow-500/70 text-[11px]">Pending Upload</span>
                        )}
                        {order.upiRef ? (
                          <div
                            className="text-[11px] text-[#00FF88] font-bold mt-1 font-mono flex items-center gap-1 cursor-pointer hover:underline"
                            onClick={() => handleCopyText(order.upiRef!)}
                            title="Click to copy UTR"
                          >
                            <span>UTR: {order.upiRef}</span>
                            <Copy className="w-2.5 h-2.5 text-slate-400" />
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-500 mt-0.5">No UTR</div>
                        )}
                      </td>

                      {/* Status Dropdown & Email Automation Badge */}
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

                        {/* Order Completion Email Status */}
                        {order.status === "completed" && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            {order.completionEmailSent ? (
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px]"
                                title={
                                  order.completionEmailSentAt
                                    ? `Dispatched: ${new Date(order.completionEmailSentAt).toLocaleString()}`
                                    : "Email delivered"
                                }
                              >
                                <Check className="w-2.5 h-2.5" />
                                <span>Email Sent</span>
                              </span>
                            ) : order.completionEmailError ? (
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-[10px]"
                                title={order.completionEmailError}
                              >
                                <AlertCircle className="w-2.5 h-2.5" />
                                <span>Failed</span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                <Mail className="w-2.5 h-2.5" />
                                <span>Pending</span>
                              </span>
                            )}

                            <button
                              onClick={() => handleResendEmail(order.id)}
                              disabled={resendingEmailId === order.id}
                              className="text-[10px] text-slate-400 hover:text-white flex items-center gap-0.5 hover:underline"
                              title="Resend completion email to customer"
                            >
                              <Mail className="w-2.5 h-2.5 text-slate-400" />
                              <span>{resendingEmailId === order.id ? "..." : "Resend"}</span>
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Admin Note */}
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          defaultValue={order.adminNote || ""}
                          onBlur={(e) => handleUpdateNote(order.id, e.target.value)}
                          placeholder="Internal note..."
                          className="w-32 sm:w-40 px-2 py-1 bg-transparent border-b border-white/10 hover:border-white/30 focus:border-[#00FF88] text-[11px] text-white focus:outline-none"
                        />
                      </td>

                      {/* Actions */}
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
                  );
                })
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
                  UPI ID (For Customer QR Code Payments)
                </label>
                <input
                  type="text"
                  value={upiIdInput}
                  onChange={(e) => setUpiIdInput(e.target.value)}
                  placeholder="deepaktraderspvtltd@slc"
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase tracking-wider mb-1">
                  UPI Payee Name (Shown in PhonePe/GPay)
                </label>
                <input
                  type="text"
                  value={upiPayeeInput}
                  onChange={(e) => setUpiPayeeInput(e.target.value)}
                  placeholder="DEEPAK TRADERS PVT LTD"
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 uppercase tracking-wider mb-1">
                    WhatsApp Support Number
                  </label>
                  <input
                    type="text"
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    placeholder="918920598379"
                    className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 uppercase tracking-wider mb-1">
                    Telegram Handle
                  </label>
                  <input
                    type="text"
                    value={telegramInput}
                    onChange={(e) => setTelegramInput(e.target.value)}
                    placeholder="sketchx22"
                    className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 border border-white/10 text-slate-400 hover:text-white rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#00FF88] text-black font-bold rounded clip-corner-sm hover:bg-[#00FF88]/90 glow-green-sm"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Screenshot Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-xl w-full bg-[#0F1420] border border-white/15 rounded-2xl p-4 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
              <span className="text-xs font-mono text-[#00FF88] font-bold">
                PAYMENT PROOF SCREENSHOT
              </span>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-slate-400 hover:text-white font-mono text-xs"
              >
                Close [ESC]
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto flex items-center justify-center bg-black/60 rounded-xl p-2">
              <img
                src={previewImage}
                alt="Payment Proof"
                className="max-w-full max-h-[70vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
