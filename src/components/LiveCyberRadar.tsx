"use client";

import { useEffect, useState } from "react";
import { Activity, Radio, Cpu, Shield, Zap, Terminal } from "lucide-react";

const DISPATCH_LOGS = [
  { tag: "POP_DISPATCH", msg: "UID 519284910 • 20,000 Pop Batch Credited", latency: "11ms", status: "SUCCESS", color: "text-[#00FF88]" },
  { tag: "SCRIM_POOL", msg: "Level 1 ID #GN-8492 Allocated • Clean 0 Games", latency: "14ms", status: "VERIFIED", color: "text-cyan-400" },
  { tag: "TWITTER_LINK", msg: "Fresh Twitter ID Dispatched • Zero Phone Lock", latency: "9ms", status: "ACTIVE", color: "text-sky-400" },
  { tag: "SECURITY_SCAN", msg: "Anticheat Pathway Verified • 100% Ban Safe", latency: "7ms", status: "SHIELDED", color: "text-emerald-400" },
  { tag: "QUEUE_INTAKE", msg: "New Order Intake Initiated • Automated Dispatch", latency: "12ms", status: "QUEUED", color: "text-purple-400" },
  { tag: "POP_SCALE", msg: "UID 582019482 • 50,000 Pop Gift Push Complete", latency: "15ms", status: "SUCCESS", color: "text-[#00FF88]" },
];

export default function LiveCyberRadar({ isOrdersOpen = true }: { isOrdersOpen?: boolean }) {
  const [activeLogIndex, setActiveLogIndex] = useState(0);
  const [blips, setBlips] = useState([
    { id: 1, x: 38, y: 32, label: "POP_UID", color: "#00FF88" },
    { id: 2, x: 68, y: 58, label: "SCRIM_ID", color: "#06B6D4" },
    { id: 3, x: 25, y: 72, label: "TW_LINK", color: "#38BDF8" },
  ]);

  // Rotate terminal logs smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLogIndex((prev) => (prev + 1) % DISPATCH_LOGS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  // Occasionally pulse random blip positions
  useEffect(() => {
    const blipTimer = setInterval(() => {
      setBlips([
        { id: 1, x: 28 + Math.floor(Math.random() * 44), y: 24 + Math.floor(Math.random() * 52), label: "POP_UID", color: "#00FF88" },
        { id: 2, x: 22 + Math.floor(Math.random() * 55), y: 30 + Math.floor(Math.random() * 45), label: "SCRIM_ID", color: "#06B6D4" },
        { id: 3, x: 35 + Math.floor(Math.random() * 45), y: 25 + Math.floor(Math.random() * 50), label: "TW_LINK", color: "#38BDF8" },
      ]);
    }, 4000);
    return () => clearInterval(blipTimer);
  }, []);

  const currentLog = DISPATCH_LOGS[activeLogIndex];
  const prevLog = DISPATCH_LOGS[(activeLogIndex - 1 + DISPATCH_LOGS.length) % DISPATCH_LOGS.length];

  return (
    <div className="cyber-card p-5 sm:p-6 rounded-2xl border border-[#00FF88]/30 bg-[#0F1420]/95 relative overflow-hidden group shadow-2xl shadow-black/80">
      {/* Background Decorative Neon Glows */}
      <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[#00FF88]/60" />
      <div className="absolute -right-16 -bottom-16 w-44 h-44 bg-[#00FF88]/10 rounded-full blur-3xl pointer-events-none group-hover:bg-[#00FF88]/20 transition-all duration-700" />
      <div className="absolute -left-12 -top-12 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Strip */}
      <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3 font-mono">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00FF88] animate-ping" />
          <span className="text-xs uppercase tracking-widest text-white font-bold flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#00FF88] animate-pulse" />
            LIVE DISPATCH RADAR &amp; QUANTUM QUEUE
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/50 border border-white/10 text-slate-400">
            <Cpu className="w-3 h-3 text-[#00FF88]" />
            <span>PING: 12ms</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isOrdersOpen ? "bg-[#00FF88] animate-pulse" : "bg-red-500"}`} />
            <span className={isOrdersOpen ? "text-[#00FF88] font-bold" : "text-red-400 font-bold"}>
              {isOrdersOpen ? "ONLINE (DISPATCHING)" : "PAUSED"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive Holographic Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Left Column: Holographic Sonar / Circular Radar Sweep (5 cols on md) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl bg-black/60 border border-white/10 relative overflow-hidden">
          {/* Subtle Cyber Grid in Radar */}
          <div className="absolute inset-0 cyber-grid opacity-30" />

          {/* Rotating Circular Radar Scope */}
          <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-full border border-[#00FF88]/40 flex items-center justify-center bg-black/80 shadow-[0_0_20px_rgba(0,255,136,0.15)] overflow-hidden">
            {/* Concentric Range Rings */}
            <div className="absolute inset-3 rounded-full border border-[#00FF88]/20 border-dashed" />
            <div className="absolute inset-7 rounded-full border border-cyan-500/20" />
            <div className="absolute inset-12 rounded-full border border-[#00FF88]/30 border-dashed" />

            {/* Crosshair Lines */}
            <div className="absolute inset-x-0 top-1/2 h-px bg-[#00FF88]/30" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-[#00FF88]/30" />

            {/* Continuous Rotating Sonar Sweeper Beam */}
            <div
              className="absolute inset-0 rounded-full animate-radar-sweep pointer-events-none"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(0, 255, 136, 0.5) 0deg, rgba(0, 255, 136, 0.1) 45deg, transparent 60deg)",
              }}
            />

            {/* Center Core Reticle */}
            <div className="w-3 h-3 rounded-full bg-[#00FF88] border-2 border-black z-20 shadow-[0_0_10px_#00FF88] animate-pulse" />

            {/* Live Pulsing Target Blips on Radar */}
            {blips.map((blip) => (
              <div
                key={blip.id}
                className="absolute z-10 transition-all duration-1000 ease-out"
                style={{ left: `${blip.x}%`, top: `${blip.y}%` }}
              >
                <div
                  className="w-2 h-2 rounded-full animate-ping absolute"
                  style={{ backgroundColor: blip.color }}
                />
                <div
                  className="w-2 h-2 rounded-full border border-black relative"
                  style={{ backgroundColor: blip.color }}
                />
              </div>
            ))}

            {/* Cardinal Coordinates */}
            <span className="absolute top-1 text-[8px] font-mono text-[#00FF88]/70 font-bold">N</span>
            <span className="absolute bottom-1 text-[8px] font-mono text-[#00FF88]/70 font-bold">S</span>
            <span className="absolute right-1 text-[8px] font-mono text-[#00FF88]/70 font-bold">E</span>
            <span className="absolute left-1 text-[8px] font-mono text-[#00FF88]/70 font-bold">W</span>
          </div>

          {/* Radar Telemetry Readout */}
          <div className="w-full mt-3 flex items-center justify-between text-[9px] font-mono text-slate-400 border-t border-white/5 pt-2">
            <span className="text-[#00FF88] flex items-center gap-1 font-bold">
              <Zap className="w-3 h-3" />
              <span>RADAR SCAN: 60Hz</span>
            </span>
            <span>RNG: 250KM</span>
            <span className="text-cyan-400 font-bold">LOCK: 100%</span>
          </div>
        </div>

        {/* Right Column: Live Streaming Terminal Logs & Audio Visualizer (7 cols on md) */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4 font-mono">
          {/* Active Dispatch Terminal Screen */}
          <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 relative overflow-hidden">
            <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase border-b border-white/10 pb-1.5 mb-2.5">
              <span className="flex items-center gap-1.5 text-slate-300 font-bold">
                <Terminal className="w-3.5 h-3.5 text-[#00FF88]" />
                AUTOMATED DISPATCH CONSOLE
              </span>
              <span className="text-[#00FF88] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
                STREAMING
              </span>
            </div>

            {/* Streaming Logs */}
            <div className="space-y-2 text-xs">
              {/* Previous Log (Faded) */}
              <div className="flex items-center justify-between text-[10px] text-slate-500 opacity-60 truncate">
                <div className="flex items-center gap-2 truncate">
                  <span className="text-slate-600">&gt;</span>
                  <span className="text-slate-400 font-bold truncate">[{prevLog.tag}]</span>
                  <span className="truncate">{prevLog.msg}</span>
                </div>
                <span className="text-slate-600 shrink-0 ml-2">{prevLog.status}</span>
              </div>

              {/* Active Current Log (Highlighted with Glowing Neon) */}
              <div className="flex items-center justify-between text-xs text-white bg-[#00FF88]/05 p-2 rounded-lg border border-[#00FF88]/20 transition-all duration-500">
                <div className="flex items-center gap-2 truncate">
                  <span className="text-[#00FF88] font-black animate-pulse">&gt;</span>
                  <span className={`font-bold shrink-0 text-[11px] ${currentLog.color}`}>
                    [{currentLog.tag}]
                  </span>
                  <span className="truncate font-semibold text-slate-200 text-[11px]">
                    {currentLog.msg}
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-[#00FF88]/20 text-[#00FF88] shrink-0 ml-2 border border-[#00FF88]/40">
                  {currentLog.status}
                </span>
              </div>
            </div>
          </div>

          {/* High-Tech Animated Equalizer / Frequency Spectrum Wave */}
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span className="text-slate-400 flex items-center gap-1.5 font-bold uppercase">
                <Activity className="w-3 h-3 text-cyan-400" />
                ENCRYPTED PACKET THROUGHPUT
              </span>
              <span className="text-cyan-400 font-mono font-bold">48 PKTS/SEC</span>
            </div>

            {/* Equalizer Frequency Bars Animation */}
            <div className="flex items-end justify-between h-8 gap-1 pt-1">
              {[
                { h: "60%", delay: "0s" },
                { h: "85%", delay: "0.2s" },
                { h: "40%", delay: "0.4s" },
                { h: "100%", delay: "0.1s" },
                { h: "75%", delay: "0.3s" },
                { h: "90%", delay: "0.5s" },
                { h: "50%", delay: "0.25s" },
                { h: "95%", delay: "0.15s" },
                { h: "70%", delay: "0.35s" },
                { h: "85%", delay: "0.05s" },
                { h: "45%", delay: "0.45s" },
                { h: "80%", delay: "0.2s" },
                { h: "100%", delay: "0.1s" },
                { h: "65%", delay: "0.3s" },
                { h: "90%", delay: "0.4s" },
                { h: "55%", delay: "0.2s" },
                { h: "75%", delay: "0.15s" },
                { h: "95%", delay: "0.35s" },
              ].map((bar, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-sm animate-eq-bar transition-all duration-300"
                  style={{
                    height: bar.h,
                    animationDelay: bar.delay,
                    background:
                      idx % 3 === 0
                        ? "linear-gradient(to top, #00FF88, #06B6D4)"
                        : idx % 3 === 1
                        ? "linear-gradient(to top, #06B6D4, #38BDF8)"
                        : "linear-gradient(to top, #A855F7, #00FF88)",
                    opacity: 0.85,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Bottom Security Guarantee Tags */}
          <div className="grid grid-cols-3 gap-2 text-[10px] text-center text-slate-400">
            <div className="p-1.5 rounded bg-black/30 border border-white/5 truncate">
              <span className="text-[#00FF88] font-bold">100%</span> Ban-Safe
            </div>
            <div className="p-1.5 rounded bg-black/30 border border-white/5 truncate">
              <span className="text-cyan-400 font-bold">&lt; 1 Min</span> Intake
            </div>
            <div className="p-1.5 rounded bg-black/30 border border-white/5 truncate">
              <span className="text-sky-400 font-bold">24/7</span> Dispatch
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
