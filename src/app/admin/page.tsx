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

  // Multi-service stock & pricing states (3 services)
  const [activeStockTab, setActiveStockTab] = useState<"all" | "popularity" | "bgmi_id" | "twitter_id">("all");
  const [editingStockK, setEditingStockK] = useState("");
  const [editingRate, setEditingRate] = useState("");

  // Level 1 IDs (Custom Quantity @ 6rs/id)
  const [editingBgmiStock, setEditingBgmiStock] = useState("");
  const [editingBgmiIdRate, setEditingBgmiIdRate] = useState("6");

  // Twitter IDs (Custom Quantity @ 6rs/id)
  const [editingTwitterStock, setEditingTwitterStock] = useState("");
  const [editingTwitterIdRate, setEditingTwitterIdRate] = useState("6");

  const [savingConfig, setSavingConfig] = useState(false);
  const [configSuccessMsg, setConfigSuccessMsg] = useState<string | null>(null);

  // Settings drawer / modal
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"payment" | "email">("payment");
  const [upiIdInput, setUpiIdInput] = useState("");
  const [upiPayeeInput, setUpiPayeeInput] = useState("");
  const [telegramInput, setTelegramInput] = useState("");
  const [whatsappInput, setWhatsappInput] = useState("");

  // Email Automation Settings
  const [emailProvider, setEmailProvider] = useState<"smtp" | "resend">("smtp");
  const [smtpHostInput, setSmtpHostInput] = useState("smtp.gmail.com");
  const [smtpPortInput, setSmtpPortInput] = useState("465");
  const [smtpUserInput, setSmtpUserInput] = useState("");
  const [smtpPassInput, setSmtpPassInput] = useState("");
  const [resendApiKeyInput, setResendApiKeyInput] = useState("");
  const [emailSenderInput, setEmailSenderInput] = useState("");

  // Test email state
  const [testEmailRecipient, setTestEmailRecipient] = useState("");
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [testEmailFeedback, setTestEmailFeedback] = useState<{ success: boolean; msg: string } | null>(null);

  // Orders table filter & search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // Screenshot Preview Modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [resendingEmailId, setResendingEmailId] = useState<string | null>(null);

  // In-website Toast Notification & Delete Confirm Modal
  const [toasts, setToasts] = useState<
    { id: number; type: "success" | "error" | "info"; title: string; message: string }[]
  >([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  function showToast(type: "success" | "error" | "info", title: string, message: string, duration = 5000) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }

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
        setEditingBgmiStock(String(cfg.bgmiLevel1Stock ?? 500));
        setEditingBgmiIdRate(String(cfg.bgmiIdRate ?? 6));

        // Twitter IDs
        setEditingTwitterStock(String(cfg.twitterFreshStock ?? 500));
        setEditingTwitterIdRate(String(cfg.twitterIdRate ?? 6));

        // Payment & Contact
        setUpiIdInput(cfg.upiId || "");
        setUpiPayeeInput(cfg.upiPayeeName || "");
        setTelegramInput(cfg.telegramHandle || "");
        setWhatsappInput(cfg.whatsappNumber || "");

        // Email Automation
        setEmailProvider(cfg.emailProvider || "smtp");
        setSmtpHostInput(cfg.smtpHost || "smtp.gmail.com");
        setSmtpPortInput(String(cfg.smtpPort || 465));
        setSmtpUserInput(cfg.smtpUser || "");
        setSmtpPassInput(cfg.smtpPass || "");
        setResendApiKeyInput(cfg.resendApiKey || "");
        setEmailSenderInput(cfg.emailSender || "");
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
          bgmiIdRate: parseFloat(editingBgmiIdRate) || 6,

          twitterFreshStock: parseInt(editingTwitterStock, 10) || 0,
          twitterIdRate: parseFloat(editingTwitterIdRate) || 6,
        }),
      });

      if (!res.ok) throw new Error("Failed to update stock and pricing");

      const data = await res.json();
      setStockConfig(data.stock);
      setConfigSuccessMsg("Services inventory & rates updated live!");
      setTimeout(() => setConfigSuccessMsg(null), 3500);
      showToast("success", "Inventory Updated", "Services inventory & rates updated live!");
      loadAllData();
    } catch (err: any) {
      showToast("error", "Update Failed", err.message || "Failed to update stock and pricing");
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

  // Save Full Settings (UPI & Contacts & Email Automation)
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
          emailProvider,
          smtpHost: smtpHostInput.trim(),
          smtpPort: parseInt(smtpPortInput, 10) || 465,
          smtpUser: smtpUserInput.trim(),
          smtpPass: smtpPassInput.trim(),
          resendApiKey: resendApiKeyInput.trim(),
          emailSender: emailSenderInput.trim(),
        }),
      });

      if (res.ok) {
        setShowSettings(false);
        loadAllData();
        showToast("success", "Settings Saved", "Payment & email automation configuration updated.");
      } else {
        showToast("error", "Save Failed", "Could not save configuration settings.");
      }
    } catch (err: any) {
      console.error(err);
      showToast("error", "Network Error", err.message || "Failed to save settings.");
    }
  }

  // Send Test Email to verify SMTP or Resend credentials
  async function handleSendTestEmail() {
    if (!testEmailRecipient || !testEmailRecipient.includes("@")) {
      showToast("error", "Invalid Email", "Please enter a valid recipient email address (e.g. your personal Gmail).");
      return;
    }

    setSendingTestEmail(true);
    setTestEmailFeedback(null);

    try {
      // Auto-save current email settings first
      await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailProvider,
          smtpHost: smtpHostInput.trim(),
          smtpPort: parseInt(smtpPortInput, 10) || 465,
          smtpUser: smtpUserInput.trim(),
          smtpPass: smtpPassInput.trim(),
          resendApiKey: resendApiKeyInput.trim(),
          emailSender: emailSenderInput.trim(),
        }),
      });

      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toEmail: testEmailRecipient.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestEmailFeedback({ success: true, msg: data.message });
        showToast("success", "Test Email Sent", `Test email successfully sent to ${testEmailRecipient.trim()}`);
      } else {
        setTestEmailFeedback({ success: false, msg: data.error || "Failed to dispatch test email" });
        showToast("error", "Test Email Failed", data.error || "Failed to dispatch test email");
      }
    } catch (err: any) {
      setTestEmailFeedback({ success: false, msg: err.message || "Network error" });
      showToast("error", "Network Error", err.message || "Failed to send test email");
    } finally {
      setSendingTestEmail(false);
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
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? (data.order || { ...o, status: newStatus }) : o))
        );
        const statsRes = await fetch("/api/admin/stats");
        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats(s.stats);
        }

        if (newStatus === "completed") {
          if (data.order?.completionEmailSent) {
            showToast(
              "success",
              "Email Sent Successfully!",
              `Order #${orderId} marked COMPLETED & email has been sent to ${data.order.customerEmail || "customer"}.`
            );
          } else if (data.order?.completionEmailError) {
            showToast(
              "error",
              "Order Completed (Email Failed)",
              `Order #${orderId} marked COMPLETED, but email failed: ${data.order.completionEmailError}. Check Settings > Email Automation.`,
              8000
            );
          } else {
            showToast("success", "Order Completed", `Order #${orderId} has been marked COMPLETED.`);
          }
        } else {
          showToast("info", "Status Updated", `Order #${orderId} status changed to ${newStatus.toUpperCase()}.`, 3500);
        }
      } else {
        const errData = await res.json();
        showToast("error", "Update Failed", `Failed to update status: ${errData.error || "Unknown error"}`);
      }
    } catch (err: any) {
      console.error(err);
      showToast("error", "Error Updating Order", err.message || "Unexpected network error");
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

  // Trigger Delete Confirmation Modal
  function handleDeleteOrder(orderId: string) {
    setConfirmDeleteId(orderId);
  }

  // Confirm & Execute Delete Order
  async function executeDeleteOrder() {
    if (!confirmDeleteId) return;
    const orderId = confirmDeleteId;
    setConfirmDeleteId(null);

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        showToast("info", "Order Deleted", `Order #${orderId} has been permanently deleted.`);
      } else {
        showToast("error", "Delete Failed", `Could not delete order #${orderId}.`);
      }
    } catch (err: any) {
      console.error(err);
      showToast("error", "Delete Error", err.message || "Network error");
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
              ? data.order || o
              : o
          )
        );
        if (data.order?.completionEmailSent) {
          showToast(
            "success",
            "Email Sent Successfully!",
            `Completion email has been successfully sent to ${data.order.customerEmail || "customer"} for #${orderId}.`
          );
        } else if (data.order?.completionEmailError) {
          showToast(
            "error",
            "Email Dispatch Failed",
            `${data.order.completionEmailError}. Check Settings > Email Automation to verify your credentials.`,
            8000
          );
        } else {
          showToast("success", "Email Triggered", `Order completion email triggered for #${orderId}!`);
        }
      } else {
        const data = await res.json();
        showToast("error", "Email Dispatch Failed", data.error || "Unknown server error");
      }
    } catch (err: any) {
      showToast("error", "Error Triggering Email", err.message || "Network error");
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
            {stockConfig ? (stockConfig.bgmiLevel1Stock ?? 500) : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">Rate: ₹{stockConfig?.bgmiIdRate ?? 6}/ID</span>
        </div>

        {/* Twitter Stock */}
        <div className="cyber-card p-4 rounded-xl border border-sky-500/20 bg-sky-500/[0.02]">
          <span className="text-[10px] uppercase font-mono text-sky-400 block tracking-wider">
            Twitter IDs
          </span>
          <span className="text-2xl font-mono font-black text-sky-400 mt-1 block">
            {stockConfig ? (stockConfig.twitterFreshStock ?? 500) : "---"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">Rate: ₹{stockConfig?.twitterIdRate ?? 6}/ID</span>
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
              Directly control rate &amp; stock for Popularity, Level 1 IDs, and Twitter IDs. Changes sync instantly to homepage radar &amp; checkout.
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
            { id: "all", label: "All 3 Services", icon: Layers },
            { id: "popularity", label: "Popularity", icon: Zap },
            { id: "bgmi_id", label: "Level 1 IDs (6rs/id)", icon: Gamepad2 },
            { id: "twitter_id", label: "Twitter IDs (6rs/id)", icon: Send },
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
                  <span className="text-[10px] text-cyan-400 font-bold">Custom Quantity</span>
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
                    placeholder="500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-cyan-400 mb-1">
                    Rate per 1 ID (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingBgmiIdRate}
                    onChange={(e) => setEditingBgmiIdRate(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-cyan-500/30 focus:border-cyan-400 rounded text-white focus:outline-none font-bold text-sm"
                    placeholder="6"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Customers can order any quantity at this rate.
                  </span>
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
                  <span className="text-[10px] text-sky-400 font-bold">Custom Quantity</span>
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
                    placeholder="500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-sky-400 mb-1">
                    Rate per 1 ID (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingTwitterIdRate}
                    onChange={(e) => setEditingTwitterIdRate(e.target.value)}
                    className="w-full px-3 py-2 bg-black/60 border border-sky-500/30 focus:border-sky-400 rounded text-white focus:outline-none font-bold text-sm"
                    placeholder="6"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Customers can order any quantity at this rate.
                  </span>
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
          <div className="cyber-card w-full max-w-xl p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0F1420] relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <h3 className="text-base font-mono font-bold text-white tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#00FF88]" />
                STORE &amp; AUTOMATION CONFIGURATION
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setSettingsTab("payment")}
                className={`px-3 py-1.5 rounded-lg border transition-all ${
                  settingsTab === "payment"
                    ? "bg-[#00FF88] text-black font-bold border-[#00FF88]"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                Payment &amp; Support
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("email")}
                className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all ${
                  settingsTab === "email"
                    ? "bg-[#00FF88] text-black font-bold border-[#00FF88]"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email Automation</span>
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 font-mono text-xs">
              {settingsTab === "payment" && (
                <>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                </>
              )}

              {settingsTab === "email" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-300 uppercase tracking-wider mb-1">
                      Email Dispatch Provider
                    </label>
                    <div className="flex items-center gap-4 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                        <input
                          type="radio"
                          name="emailProvider"
                          value="smtp"
                          checked={emailProvider === "smtp"}
                          onChange={() => setEmailProvider("smtp")}
                          className="accent-[#00FF88]"
                        />
                        <span>Gmail / SMTP (Recommended)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                        <input
                          type="radio"
                          name="emailProvider"
                          value="resend"
                          checked={emailProvider === "resend"}
                          onChange={() => setEmailProvider("resend")}
                          className="accent-[#00FF88]"
                        />
                        <span>Resend API</span>
                      </label>
                    </div>
                  </div>

                  {emailProvider === "smtp" ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-slate-300 uppercase tracking-wider mb-1">
                            SMTP Host
                          </label>
                          <input
                            type="text"
                            value={smtpHostInput}
                            onChange={(e) => setSmtpHostInput(e.target.value)}
                            placeholder="smtp.gmail.com"
                            className="w-full px-3.5 py-2 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-300 uppercase tracking-wider mb-1">
                            Port
                          </label>
                          <input
                            type="text"
                            value={smtpPortInput}
                            onChange={(e) => setSmtpPortInput(e.target.value)}
                            placeholder="465"
                            className="w-full px-3.5 py-2 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-300 uppercase tracking-wider mb-1">
                          SMTP User / Email Address
                        </label>
                        <input
                          type="email"
                          value={smtpUserInput}
                          onChange={(e) => setSmtpUserInput(e.target.value)}
                          placeholder="yourname@gmail.com"
                          className="w-full px-3.5 py-2 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-300 uppercase tracking-wider mb-1">
                          SMTP Password / Google App Password
                        </label>
                        <input
                          type="password"
                          value={smtpPassInput}
                          onChange={(e) => setSmtpPassInput(e.target.value)}
                          placeholder="16-character App Password (e.g. abcd efgh ijkl mnop)"
                          className="w-full px-3.5 py-2 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-500 block mt-1">
                          Tip: For Gmail, create an App Password at <span className="text-[#00FF88]">myaccount.google.com &gt; Security &gt; App Passwords</span>.
                        </span>
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block text-slate-300 uppercase tracking-wider mb-1">
                        Resend API Key
                      </label>
                      <input
                        type="password"
                        value={resendApiKeyInput}
                        onChange={(e) => setResendApiKeyInput(e.target.value)}
                        placeholder="re_xxxxxxxxxxxxxxxxx"
                        className="w-full px-3.5 py-2 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-slate-300 uppercase tracking-wider mb-1">
                      From / Sender Header
                    </label>
                    <input
                      type="text"
                      value={emailSenderInput}
                      onChange={(e) => setEmailSenderInput(e.target.value)}
                      placeholder='GrindNation <orders@grindnation.shop>'
                      className="w-full px-3.5 py-2 bg-black/50 border border-white/15 focus:border-[#00FF88] rounded text-white focus:outline-none"
                    />
                  </div>

                  {/* Test Dispatch Box */}
                  <div className="p-3.5 rounded-xl border border-white/10 bg-black/40 space-y-2.5">
                    <span className="text-[11px] font-bold text-white uppercase tracking-wider block">
                      ⚡ Test Email Dispatch
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={testEmailRecipient}
                        onChange={(e) => setTestEmailRecipient(e.target.value)}
                        placeholder="Enter email to receive test message..."
                        className="flex-1 px-3 py-1.5 bg-black/60 border border-white/15 focus:border-[#00FF88] rounded text-white text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSendTestEmail}
                        disabled={sendingTestEmail}
                        className="px-3.5 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shrink-0 disabled:opacity-50"
                      >
                        {sendingTestEmail ? "Sending..." : "Send Test"}
                      </button>
                    </div>

                    {testEmailFeedback && (
                      <div
                        className={`p-2.5 rounded text-[11px] leading-relaxed border ${
                          testEmailFeedback.success
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                            : "bg-red-500/10 border-red-500/30 text-red-400"
                        }`}
                      >
                        {testEmailFeedback.msg}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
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

      {/* Delete Order Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-[#0F1420] border border-red-500/40 rounded-2xl p-6 shadow-[0_0_30px_rgba(239,68,68,0.2)] space-y-4 font-mono">
            <div className="flex items-center gap-3 text-red-400">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Delete Order?</h3>
                <p className="text-[11px] text-slate-400">Order #{confirmDeleteId}</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete <span className="text-red-400 font-bold">#{confirmDeleteId}</span>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteOrder}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white text-xs font-bold transition-colors"
              >
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Website Floating Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-20 right-4 left-4 sm:left-auto sm:right-6 sm:w-[400px] z-[100] flex flex-col gap-3 pointer-events-none"
        >
          {toasts.map((toast) => {
            const isSuccess = toast.type === "success";
            const isError = toast.type === "error";
            return (
              <div
                key={toast.id}
                role="status"
                className={`pointer-events-auto relative overflow-hidden rounded-xl border p-4 backdrop-blur-xl shadow-2xl transition-all font-mono ${
                  isSuccess
                    ? "bg-[#0B1418]/95 border-[#00FF88]/50 shadow-[0_0_25px_rgba(0,255,136,0.2)]"
                    : isError
                    ? "bg-[#170C12]/95 border-red-500/50 shadow-[0_0_25px_rgba(239,68,68,0.2)]"
                    : "bg-[#0D1322]/95 border-cyan-400/50 shadow-[0_0_25px_rgba(0,240,255,0.2)]"
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${
                    isSuccess ? "bg-[#00FF88]" : isError ? "bg-red-500" : "bg-cyan-400"
                  }`}
                />
                <div className="flex items-start gap-3 pl-1.5">
                  <div
                    className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isSuccess
                        ? "bg-[#00FF88]/15 border-[#00FF88]/40 text-[#00FF88]"
                        : isError
                        ? "bg-red-500/15 border-red-500/40 text-red-400"
                        : "bg-cyan-500/15 border-cyan-400/40 text-cyan-400"
                    }`}
                  >
                    {isSuccess ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : isError ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-xs font-black uppercase tracking-wider ${
                        isSuccess ? "text-[#00FF88]" : isError ? "text-red-400" : "text-cyan-300"
                      }`}
                    >
                      {toast.title}
                    </div>
                    <p className="text-[11px] text-slate-200 mt-1 leading-relaxed break-words">
                      {toast.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                    className="text-slate-400 hover:text-white p-1 transition-colors shrink-0"
                    aria-label="Close notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
