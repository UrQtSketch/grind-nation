"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Star,
  CheckCircle2,
  X,
  Send,
  MessageSquarePlus,
} from "lucide-react";
import { Review } from "@/lib/types";

export default function CustomerReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Split into 2 rows for high-tech double marquee
  const row1 = reviews;
  const row2 = reviews.length > 3 ? [...reviews.slice(2), ...reviews.slice(0, 2)] : reviews;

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

  function getServiceTheme(service?: string) {
    switch (service) {
      case "popularity":
        return {
          accent: "#FFB800",
          borderHover: "hover:border-amber-400/50",
          avatarBg: "from-amber-500/20 to-orange-500/20",
          avatarBorder: "border-amber-400/40",
          avatarText: "text-amber-400",
          badgeBg: "bg-amber-500/10 border-amber-400/30 text-amber-300",
          verifiedColor: "text-amber-400",
          dotColor: "bg-amber-400",
        };
      case "twitter_id":
        return {
          accent: "#A855F7",
          borderHover: "hover:border-purple-400/50",
          avatarBg: "from-purple-500/20 to-pink-500/20",
          avatarBorder: "border-purple-400/40",
          avatarText: "text-purple-400",
          badgeBg: "bg-purple-500/10 border-purple-400/30 text-purple-300",
          verifiedColor: "text-purple-400",
          dotColor: "bg-purple-400",
        };
      case "bgmi_id":
      default:
        return {
          accent: "#00F0FF",
          borderHover: "hover:border-cyan-400/50",
          avatarBg: "from-cyan-500/20 to-blue-500/20",
          avatarBorder: "border-cyan-400/40",
          avatarText: "text-cyan-400",
          badgeBg: "bg-cyan-500/10 border-cyan-400/30 text-cyan-300",
          verifiedColor: "text-cyan-400",
          dotColor: "bg-cyan-400",
        };
    }
  }

  return (
    <section className="mt-10 sm:mt-16 pt-6 sm:pt-8 pb-8 sm:pb-14 border-t border-white/10 relative overflow-hidden" id="reviews">
      {/* Background Cyber Ambient Lights */}
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-[#8B5CF6]/08 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[450px] h-[300px] bg-cyan-500/08 rounded-full blur-[140px] pointer-events-none" />

      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase text-cyan-400">
              COMMUNITY PROOF • LIVE DISPATCH
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-mono font-black text-white tracking-wide">
            WHAT COMPETITIVE GAMERS SAY
          </h2>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-cyan-400 to-[#8B5CF6] text-black font-mono font-black text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 active:scale-95 shadow-[0_0_15px_rgba(0,240,255,0.25)] shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>WRITE A REVIEW</span>
        </button>
      </div>

      {/* Infinite Animated Marquee Container (Dual Track Ticker) */}
      <div className="space-y-4 overflow-hidden relative">
        {/* Left & Right Gradient Shadows for seamless fade effect */}
        <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#090C12] via-[#090C12]/90 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#090C12] via-[#090C12]/90 to-transparent z-10 pointer-events-none" />

        {/* Track 1: Moving Left */}
        <div className="animate-marquee gap-4 flex py-1">
          {[...row1, ...row1, ...row1].map((rev, idx) => {
            const theme = getServiceTheme(rev.service);
            return (
              <div
                key={`${rev.id}-t1-${idx}`}
                className={`w-[280px] sm:w-[350px] md:w-[380px] shrink-0 cyber-card p-4 sm:p-5 rounded-2xl border border-white/10 bg-[#0F1420]/95 ${theme.borderHover} transition-all review-glow group flex flex-col justify-between`}
              >
                <div>
                  {/* User Row with Avatar and Verified Badge */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${theme.avatarBg} border ${theme.avatarBorder} flex items-center justify-center font-mono font-black text-sm ${theme.avatarText} group-hover:scale-105 transition-transform shadow-inner`}>
                        {getInitials(rev.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-white text-xs sm:text-sm group-hover:text-cyan-300 transition-colors">
                            {rev.name}
                          </span>
                          <CheckCircle2 className={`w-3.5 h-3.5 ${theme.verifiedColor} shrink-0`} />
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
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${theme.badgeBg}`}>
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
                  <span className={`flex items-center gap-1 ${theme.verifiedColor}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} animate-ping`} />
                    Verified Delivery
                  </span>
                  <span className="text-slate-500">Fast QR Dispatch</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Track 2: Moving Right (Reverse) */}
        <div className="animate-marquee-reverse gap-4 flex py-1">
          {[...row2, ...row2, ...row2].map((rev, idx) => {
            const theme = getServiceTheme(rev.service);
            return (
              <div
                key={`${rev.id}-t2-${idx}`}
                className={`w-[280px] sm:w-[350px] md:w-[380px] shrink-0 cyber-card p-4 sm:p-5 rounded-2xl border border-white/10 bg-[#0F1420]/95 ${theme.borderHover} transition-all review-glow group flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${theme.avatarBg} border ${theme.avatarBorder} flex items-center justify-center font-mono font-black text-sm ${theme.avatarText} group-hover:scale-105 transition-transform shadow-inner`}>
                        {getInitials(rev.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-white text-xs sm:text-sm group-hover:text-cyan-300 transition-colors">
                            {rev.name}
                          </span>
                          <CheckCircle2 className={`w-3.5 h-3.5 ${theme.verifiedColor} shrink-0`} />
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
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${theme.badgeBg}`}>
                      {rev.serviceLabel}
                    </span>
                  </div>

                  <p className="text-slate-300 text-xs font-mono leading-relaxed line-clamp-3">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="border-t border-white/5 pt-3 mt-4 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span className={`flex items-center gap-1 ${theme.verifiedColor}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} animate-pulse`} />
                    Instant Intake
                  </span>
                  <span className="text-slate-500">Ban Safe Pathway</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= MODAL: SUBMIT CUSTOMER REVIEW ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto cyber-card p-5 sm:p-8 rounded-2xl border border-[#8B5CF6]/40 bg-[#0F1420] relative shadow-2xl">
            {/* Top Accent Lines */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FF007A] via-[#8B5CF6] to-[#00F0FF]" />
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {submitSuccess ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6] flex items-center justify-center text-[#A855F7] mx-auto shadow-[0_0_20px_rgba(168,85,247,0.4)]">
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
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF] font-bold block mb-1">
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
                      Your Rating <span className="text-[#00F0FF]">*</span>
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
                        Your Name / In-Game Tag <span className="text-[#00F0FF]">*</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Soul_Viper"
                        required
                        className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00F0FF] rounded text-white focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00F0FF] rounded text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Service Purchased */}
                  <div>
                    <label className="block text-slate-300 uppercase tracking-wider mb-1 font-bold">
                      Which Service Did You Order? <span className="text-[#00F0FF]">*</span>
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-black/60 border border-white/10 focus:border-[#00F0FF] rounded text-white focus:outline-none"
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
                      Your Review / Experience <span className="text-[#00F0FF]">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share how fast your order was processed, account quality, or overall service..."
                      required
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/10 focus:border-[#00F0FF] rounded text-white focus:outline-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 bg-gradient-to-r from-[#FF007A] via-[#8B5CF6] to-[#00F0FF] hover:opacity-95 disabled:opacity-50 text-white font-mono font-black tracking-wider text-xs clip-corner-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all"
                    >
                      {submitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
