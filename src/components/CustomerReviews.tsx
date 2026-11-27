"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Star,
  CheckCircle2,
  Sparkles,
  MessageSquarePlus,
  Flame,
  ShieldCheck,
  TrendingUp,
  X,
  Send,
  Zap,
  Gamepad2,
  Clock,
} from "lucide-react";
import { Review } from "@/lib/types";

export default function CustomerReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"all" | "popularity" | "bgmi_id" | "twitter_id">("all");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [service, setService] = useState<"popularity" | "bgmi_id" | "twitter_id" | "general">("bgmi_id");
  const [clanOrRole, setClanOrRole] = useState("");
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Load reviews on mount
  useEffect(() => {
    async function fetchReviews() {
      try {
        const res = await fetch("/api/reviews");
        if (res.ok) {
          const data = await res.json();
          setReviews(data.reviews || []);
        }
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchReviews();
  }, []);

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Please enter your Name or Gamertag.");
      return;
    }
    if (!comment.trim()) {
      setFormError("Please write a few words about your order experience.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          rating,
          service,
          clanOrRole: clanOrRole.trim() || undefined,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit review");
      }

      // Add to local state immediately
      setReviews((prev) => [data.review, ...prev]);
      setSubmitSuccess(true);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: ["#00FF88", "#06B6D4", "#A855F7", "#F59E0B"],
        });
      } catch {}

      setTimeout(() => {
        setShowModal(false);
        setSubmitSuccess(false);
        setName("");
        setComment("");
        setClanOrRole("");
        setRating(5);
      }, 1800);
    } catch (err: any) {
      setFormError(err.message || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  // Filter reviews
  const filtered = activeFilter === "all" ? reviews : reviews.filter((r) => r.service === activeFilter);

  // Split into 2 rows for high-tech double marquee
  const row1 = filtered.length > 0 ? filtered : reviews;
  const row2 = filtered.length > 3 ? [...filtered.slice(2), ...filtered.slice(0, 2)] : row1;

  // Render Star Icons
  const renderStars = (count: number) => {
    return (
      <div className="flex items-center gap-1 text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${
              star <= count
                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]"
                : "text-slate-700"
            }`}
          />
        ))}
      </div>
    );
  };

  function getInitials(str: string) {
    if (!str) return "GN";
    return str.slice(0, 2).toUpperCase();
  }

  function getRelativeTime(isoString: string) {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours < 1) return "Just now";
      if (diffHours === 1) return "1 hr ago";
      if (diffHours < 24) return `${diffHours} hrs ago`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 1) return "Yesterday";
      return `${diffDays} days ago`;
    } catch {
      return "Verified";
    }
  }

  return (
    <section className="mt-28 pt-12 pb-16 border-t border-white/10 relative overflow-hidden" id="reviews">
      {/* Background Cyber Ambient Lights */}
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-[#00FF88]/05 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[450px] h-[300px] bg-cyan-500/05 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] text-[11px] font-mono font-bold tracking-wider uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>LIVE ESPORTS COMMUNITY &bull; VERIFIED FEEDBACK</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-mono font-black text-white tracking-wider uppercase">
              WHAT COMPETITIVE PLAYERS SAY
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm font-mono mt-2 max-w-2xl leading-relaxed">
              Real reviews from BGMI scrim players, tournament lineups, conqueror rank pushers, and account resellers across India.
            </p>
          </div>

          {/* Action: Open Write Review Modal */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-[#00FF88] hover:bg-[#00FF88]/90 text-black font-mono font-bold text-xs clip-corner-sm flex items-center gap-2 transition-all glow-green hover:scale-[1.02] active:scale-95 whitespace-nowrap shadow-lg shadow-[#00FF88]/20"
            >
              <MessageSquarePlus className="w-4 h-4 stroke-[2.5]" />
              <span>WRITE A REVIEW</span>
            </button>
          </div>
        </div>

        {/* Live Ratings & Benchmark Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-10 font-mono">
          <div className="cyber-card p-4 rounded-xl border border-white/10 bg-black/40 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-lg font-black">
              ★
            </div>
            <div>
              <span className="text-xl font-black text-white block">4.9 / 5.0</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Average Rating</span>
            </div>
          </div>

          <div className="cyber-card p-4 rounded-xl border border-white/10 bg-black/40 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#00FF88]/10 border border-[#00FF88]/30 flex items-center justify-center text-[#00FF88]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-black text-[#00FF88] block">99.4%</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Satisfaction Rate</span>
            </div>
          </div>

          <div className="cyber-card p-4 rounded-xl border border-white/10 bg-black/40 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-black text-cyan-400 block">&lt; 2 MIN</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Avg Dispatch Time</span>
            </div>
          </div>

          <div className="cyber-card p-4 rounded-xl border border-white/10 bg-black/40 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-black text-purple-400 block">1,450+</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Delivered Orders</span>
            </div>
          </div>
        </div>

        {/* Filter Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-8 font-mono text-xs">
          <span className="text-[11px] text-slate-500 uppercase mr-1">Filter by Service:</span>
          {[
            { id: "all", label: `All Reviews (${reviews.length})` },
            { id: "popularity", label: "⚡ Popularity Push" },
            { id: "bgmi_id", label: "🎮 Level 1 Scrim IDs" },
            { id: "twitter_id", label: "🐦 Twitter Link IDs" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id as any)}
              className={`px-3.5 py-1.5 rounded-lg border text-xs transition-all ${
                activeFilter === f.id
                  ? "bg-[#00FF88] text-black border-[#00FF88] font-bold shadow-md shadow-[#00FF88]/20"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:border-white/20"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Infinite Animated Marquee Container (Dual Track Ticker) */}
      <div className="space-y-4 overflow-hidden relative">
        {/* Left & Right Gradient Shadows for seamless fade effect */}
        <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#090C12] via-[#090C12]/90 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#090C12] via-[#090C12]/90 to-transparent z-10 pointer-events-none" />

        {/* Track 1: Moving Left */}
        <div className="animate-marquee gap-4 flex py-1">
          {[...row1, ...row1, ...row1].map((rev, idx) => (
            <div
              key={`${rev.id}-t1-${idx}`}
              className="w-[340px] sm:w-[380px] shrink-0 cyber-card p-5 rounded-2xl border border-white/10 bg-[#0F1420]/95 hover:border-[#00FF88]/50 transition-all review-glow group flex flex-col justify-between"
            >
              <div>
                {/* User Row with Avatar and Verified Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00FF88]/20 to-cyan-500/20 border border-[#00FF88]/30 flex items-center justify-center font-mono font-black text-sm text-[#00FF88] group-hover:scale-105 transition-transform shadow-inner">
                      {getInitials(rev.name)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-white text-xs sm:text-sm group-hover:text-[#00FF88] transition-colors">
                          {rev.name}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 block">
                        {rev.clanOrRole || "Verified Buyer"}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
                    {getRelativeTime(rev.createdAt)}
                  </span>
                </div>

                {/* Rating & Service Tag */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  {renderStars(rev.rating)}
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] border border-white/10 text-cyan-300">
                    {rev.serviceLabel}
                  </span>
                </div>

                {/* Comment */}
                <p className="text-slate-300 text-xs font-mono leading-relaxed line-clamp-3">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {/* Bottom Verified Strip */}
              <div className="border-t border-white/5 pt-3 mt-4 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1 text-[#00FF88]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-ping" />
                  Verified Delivery
                </span>
                <span className="text-slate-500">Fast QR Dispatch</span>
              </div>
            </div>
          ))}
        </div>

        {/* Track 2: Moving Right (Reverse) */}
        <div className="animate-marquee-reverse gap-4 flex py-1">
          {[...row2, ...row2, ...row2].map((rev, idx) => (
            <div
              key={`${rev.id}-t2-${idx}`}
              className="w-[340px] sm:w-[380px] shrink-0 cyber-card p-5 rounded-2xl border border-white/10 bg-[#0F1420]/95 hover:border-cyan-400/50 transition-all review-glow group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center font-mono font-black text-sm text-cyan-400 group-hover:scale-105 transition-transform shadow-inner">
                      {getInitials(rev.name)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-white text-xs sm:text-sm group-hover:text-cyan-400 transition-colors">
                          {rev.name}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 block">
                        {rev.clanOrRole || "Verified Buyer"}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
                    {getRelativeTime(rev.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mb-3">
                  {renderStars(rev.rating)}
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] border border-white/10 text-[#00FF88]">
                    {rev.serviceLabel}
                  </span>
                </div>

                <p className="text-slate-300 text-xs font-mono leading-relaxed line-clamp-3">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="border-t border-white/5 pt-3 mt-4 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1 text-cyan-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Instant Intake
                </span>
                <span className="text-slate-500">Ban Safe Pathway</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ================= MODAL: SUBMIT CUSTOMER REVIEW ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg cyber-card p-6 sm:p-8 rounded-2xl border border-[#00FF88]/40 bg-[#0F1420] relative shadow-2xl overflow-hidden">
            {/* Top Accent Lines */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00FF88] via-cyan-400 to-[#A855F7]" />
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {submitSuccess ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#00FF88]/20 border border-[#00FF88] flex items-center justify-center text-[#00FF88] mx-auto glow-green">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-mono font-black text-white">
                  REVIEW SUBMITTED!
                </h3>
                <p className="text-slate-400 text-xs font-mono max-w-sm mx-auto">
                  Thank you for your feedback! Your review is now live in the community showcase ticker.
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FF88] font-bold block mb-1">
                    Community Feedback
                  </span>
                  <h3 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wider uppercase">
                    DROP YOUR REVIEW
                  </h3>
                  <p className="text-slate-400 text-xs font-mono mt-1">
                    Share your experience with GrindNation speed, delivery &amp; service quality.
                  </p>
                </div>

                {formError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleSubmitReview} className="space-y-4 font-mono text-xs">
                  {/* Rating Selector */}
                  <div>
                    <label className="block text-slate-300 uppercase tracking-wider mb-2 font-bold">
                      Your Rating <span className="text-[#00FF88]">*</span>
                    </label>
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-black/50 border border-white/10 w-fit">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setHoverRating(s)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(s)}
                          className="p-1 transition-transform hover:scale-125 focus:outline-none"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              s <= (hoverRating || rating)
                                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                                : "text-slate-700"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-bold text-amber-400 ml-2">
                        {hoverRating || rating} / 5 Stars
                      </span>
                    </div>
                  </div>

                  {/* Name and Clan/Role */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 uppercase tracking-wider mb-1">
                        Your Name / In-Game Tag <span className="text-[#00FF88]">*</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Soul_Viper"
                        required
                        className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 uppercase tracking-wider mb-1">
                        Clan / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={clanOrRole}
                        onChange={(e) => setClanOrRole(e.target.value)}
                        placeholder="e.g. Scrim Player / Reseller"
                        className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Service Purchased */}
                  <div>
                    <label className="block text-slate-300 uppercase tracking-wider mb-1 font-bold">
                      Which Service Did You Order? <span className="text-[#00FF88]">*</span>
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-black/60 border border-white/10 focus:border-[#00FF88] rounded text-white focus:outline-none"
                    >
                      <option value="bgmi_id">🎮 BGMI Level 1 Scrim IDs</option>
                      <option value="popularity">⚡ BGMI Popularity Delivery</option>
                      <option value="twitter_id">🐦 Twitter (X) Fresh IDs</option>
                      <option value="general">💎 General Store Experience</option>
                    </select>
                  </div>

                  {/* Review Comment */}
                  <div>
                    <label className="block text-slate-300 uppercase tracking-wider mb-1 font-bold">
                      Your Review / Experience <span className="text-[#00FF88]">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share how fast your order was processed, account quality, or overall service..."
                      required
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00FF88] rounded text-white focus:outline-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 bg-[#00FF88] hover:bg-[#00FF88]/90 disabled:opacity-50 text-black font-mono font-bold tracking-wider text-xs clip-corner-sm flex items-center justify-center gap-2 glow-green transition-all"
                    >
                      {submitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          <span>PUBLISHING REVIEW...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>POST VERIFIED REVIEW</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
