import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Flame,
  Lightbulb,
  RotateCcw,
  Share2,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import type { QuestionItem } from "../types";

interface DailyBossViewProps {
  dailyBoss: QuestionItem;
  isHi?: boolean;
  onAwardXp?: (xp: number) => void;
}

type BossStatus = "idle" | "won" | "lost";

interface BossHistoryEntry {
  status: "won" | "lost";
  timeSec: number;
}

type BossHistoryMap = Record<string, BossHistoryEntry>;

const HISTORY_STORAGE_KEY = "padho_daily_boss_history_v1";

function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDateSeed(date: Date = new Date()): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function formatDayMonth(date: Date = new Date()): string {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

function formatElapsed(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getSecondsUntilMidnight(): number {
  const now = new Date();
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, Math.floor((tomorrow.getTime() - now.getTime()) / 1000));
}

function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function loadHistory(): BossHistoryMap {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as BossHistoryMap) : {};
  } catch {
    return {};
  }
}

function saveHistory(map: BossHistoryMap): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota failures
  }
}

interface FeaturedBossData {
  headerTag: string;
  questionNodes: React.ReactNode;
  plainQuestion: string;
  options: React.ReactNode[];
  correctIndex: number;
  shortSolution: React.ReactNode;
  detailedSolution: React.ReactNode;
  hintText: string;
}

const FEATURED_CIRCLE_BOSS: FeaturedBossData = {
  headerTag: "Circle · JEE Main 28 Jan 2026 Shift-II",
  plainQuestion:
    "Let the circle x² + y² = 4 intersect x-axis at the points A(a, 0), a > 0 and B(b, 0). Let P(2 cos α, 2 sin α), 0 < α < π/2 and Q(2 cos β, 2 sin β) be two points such that (α − β) = π/2. Then the point of intersection of AQ and BP lies on :",
  questionNodes: (
    <span>
      Let the circle{" "}
      <span className="font-serif italic tracking-wide">
        x<sup>2</sup> + y<sup>2</sup> = 4
      </span>{" "}
      intersect <span className="font-serif italic">x</span>-axis at the points{" "}
      <span className="font-serif">
        A(a, 0), a &gt; 0
      </span>{" "}
      and <span className="font-serif">B(b, 0)</span>. Let{" "}
      <span className="font-serif italic">
        P(2 cos α, 2 sin α), 0 &lt; α &lt;{" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[12px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">π</span>
          <span className="pt-[1px]">2</span>
        </span>
      </span>{" "}
      and{" "}
      <span className="font-serif italic">
        Q(2 cos β, 2 sin β)
      </span>{" "}
      be two points such that{" "}
      <span className="font-serif italic">
        (α − β) ={" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[12px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">π</span>
          <span className="pt-[1px]">2</span>
        </span>
      </span>
      . Then the point of intersection of AQ and BP lies on :
    </span>
  ),
  options: [
    <span key="a" className="font-serif italic text-[17px] tracking-wide">
      x<sup>2</sup> + y<sup>2</sup> − 4y − 4 = 0
    </span>,
    <span key="b" className="font-serif italic text-[17px] tracking-wide">
      x<sup>2</sup> + y<sup>2</sup> − 4x − 4y = 0
    </span>,
    <span key="c" className="font-serif italic text-[17px] tracking-wide">
      x<sup>2</sup> + y<sup>2</sup> − 4x − 4 = 0
    </span>,
    <span key="d" className="font-serif italic text-[17px] tracking-wide">
      x<sup>2</sup> + y<sup>2</sup> − 4x − 4y − 4 = 0
    </span>,
  ],
  correctIndex: 0,
  hintText:
    "Write the slopes of BP and AQ using half-angle identities tan(α/2) and −cot(β/2), then apply tan((α − β)/2) = tan(π/4) = 1.",
  shortSolution: (
    <p className="text-[13.5px] leading-[1.85] text-slate-200 font-serif">
      Let <span className="italic">R(h, k)</span>;{" "}
      <span className="italic">A = (2, 0), B = (−2, 0)</span>. Slope of{" "}
      <span className="italic">BP</span>:{" "}
      <span className="italic inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
        <span className="border-b border-slate-300 px-0.5 pb-[1px]">k</span>
        <span className="pt-[1px]">h+2</span>
      </span>{" "}
      ={" "}
      <span className="italic">
        tan{" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">α</span>
          <span className="pt-[1px]">2</span>
        </span>
      </span>
      ; slope of <span className="italic">AQ</span>:{" "}
      <span className="italic inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
        <span className="border-b border-slate-300 px-0.5 pb-[1px]">k</span>
        <span className="pt-[1px]">h−2</span>
      </span>{" "}
      ={" "}
      <span className="italic">
        −cot{" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">β</span>
          <span className="pt-[1px]">2</span>
        </span>
      </span>
      , i.e.{" "}
      <span className="italic">
        tan{" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">β</span>
          <span className="pt-[1px]">2</span>
        </span>{" "}
        ={" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">2−h</span>
          <span className="pt-[1px]">k</span>
        </span>
      </span>
      . Since{" "}
      <span className="italic">
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">α</span>
          <span className="pt-[1px]">2</span>
        </span>{" "}
        −{" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">β</span>
          <span className="pt-[1px]">2</span>
        </span>{" "}
        ={" "}
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-0.5 pb-[1px]">π</span>
          <span className="pt-[1px]">4</span>
        </span>
      </span>
      ,{" "}
      <span className="italic">
        <span className="inline-flex flex-col items-center leading-none align-middle text-[11px] mx-0.5">
          <span className="border-b border-slate-300 px-1 pb-[1px]">
            tan(α/2) − tan(β/2)
          </span>
          <span className="pt-[1px]">1 + tan(α/2) tan(β/2)</span>
        </span>{" "}
        = 1
      </span>{" "}
      simplifies to{" "}
      <span className="italic font-semibold text-white">
        h<sup>2</sup> + k<sup>2</sup> − 4 = 4k
      </span>
      , i.e.{" "}
      <span className="italic font-semibold text-[#d4ff24]">
        x<sup>2</sup> + y<sup>2</sup> − 4y − 4 = 0
      </span>
      .
    </p>
  ),
  detailedSolution: (
    <div className="space-y-2.5 text-[13px] leading-relaxed text-slate-200">
      <div>
        <span className="font-bold text-amber-300">Step 1 — Endpoints:</span>{" "}
        Setting <span className="font-serif italic">y = 0</span> in{" "}
        <span className="font-serif italic">
          x<sup>2</sup> + y<sup>2</sup> = 4
        </span>{" "}
        gives <span className="font-serif italic">x = ±2</span>. Since{" "}
        <span className="font-serif italic">a &gt; 0</span>, we have{" "}
        <span className="font-serif italic">A(2, 0)</span> and{" "}
        <span className="font-serif italic">B(−2, 0)</span>.
      </div>
      <div>
        <span className="font-bold text-amber-300">Step 2 — Slopes via half-angles:</span>{" "}
        Let <span className="font-serif italic">R(h, k)</span> be the point of
        intersection of <span className="font-serif italic">AQ</span> and{" "}
        <span className="font-serif italic">BP</span>.
        <div className="mt-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-[12px] text-slate-100 space-y-1">
          <div>m(BP) = k / (h + 2) = (2 sin α) / (2 + 2 cos α) = tan(α/2)</div>
          <div>m(AQ) = k / (h − 2) = (2 sin β) / (2 cos β − 2) = −cot(β/2)</div>
          <div>⇒ tan(β/2) = (2 − h) / k</div>
        </div>
      </div>
      <div>
        <span className="font-bold text-amber-300">Step 3 — Angle condition:</span>{" "}
        Given <span className="font-serif italic">α − β = π/2</span>, divide by 2
        to get <span className="font-serif italic">α/2 − β/2 = π/4</span>. Taking{" "}
        <span className="font-serif italic">tan</span> on both sides:
        <div className="mt-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-[12px] text-slate-100 space-y-1">
          <div>[k/(h+2) − (2−h)/k] / [1 + (k/(h+2))·((2−h)/k)] = tan(π/4) = 1</div>
          <div>⇒ [k² − (4 − h²)] / [k(h + 2)] ÷ [4 / (h + 2)] = 1</div>
          <div>⇒ (h² + k² − 4) / (4k) = 1</div>
          <div>⇒ h² + k² − 4k − 4 = 0</div>
        </div>
      </div>
      <div>
        <span className="font-bold text-emerald-300">Final Locus:</span>{" "}
        Replacing <span className="font-serif italic">(h, k) → (x, y)</span>{" "}
        gives{" "}
        <span className="font-semibold text-[#d4ff24] font-serif italic">
          x<sup>2</sup> + y<sup>2</sup> − 4y − 4 = 0
        </span>
        , which is option <strong>A</strong>.
      </div>
    </div>
  ),
};

interface LionPalette {
  aura: string;
  maneOuterDark: string;
  maneOuterMid: string;
  maneOuterLight: string;
  maneInnerDark: string;
  maneInnerLight: string;
  earOuter: string;
  earInner: string;
  faceTop: string;
  faceMid: string;
  faceSide: string;
  faceLow: string;
  snoutTop: string;
  snoutSide: string;
  nose: string;
  chin: string;
  whisker: string;
  eyeOuterGlow: string;
  eyeCore: string;
  stroke: string;
}

const LION_PALETTES: Record<BossStatus, LionPalette> = {
  lost: {
    aura: "rgba(235, 92, 92, 0.34)",
    maneOuterDark: "#241d36",
    maneOuterMid: "#392e54",
    maneOuterLight: "#544577",
    maneInnerDark: "#32274a",
    maneInnerLight: "#6d5b97",
    earOuter: "#423461",
    earInner: "#1b1429",
    faceTop: "#75659f",
    faceMid: "#5b4c81",
    faceSide: "#3c3059",
    faceLow: "#2b2242",
    snoutTop: "#8979b3",
    snoutSide: "#514373",
    nose: "#191326",
    chin: "#362b50",
    whisker: "#1c142b",
    eyeOuterGlow: "#ff6666",
    eyeCore: "#fff0e8",
    stroke: "rgba(255,255,255,0.06)",
  },
  won: {
    aura: "rgba(200, 240, 40, 0.30)",
    maneOuterDark: "#162620",
    maneOuterMid: "#234033",
    maneOuterLight: "#366348",
    maneInnerDark: "#1d352a",
    maneInnerLight: "#518a55",
    earOuter: "#2d523d",
    earInner: "#0f1b16",
    faceTop: "#659e58",
    faceMid: "#447849",
    faceSide: "#2a4f38",
    faceLow: "#1b3328",
    snoutTop: "#84bd60",
    snoutSide: "#3a6941",
    nose: "#101e17",
    chin: "#234232",
    whisker: "#112019",
    eyeOuterGlow: "#c8f028",
    eyeCore: "#fbffe0",
    stroke: "rgba(255,255,255,0.08)",
  },
  idle: {
    aura: "rgba(245, 173, 66, 0.30)",
    maneOuterDark: "#241d29",
    maneOuterMid: "#4b3529",
    maneOuterLight: "#8a5f32",
    maneInnerDark: "#382722",
    maneInnerLight: "#b5823d",
    earOuter: "#69482e",
    earInner: "#1d1414",
    faceTop: "#c9964a",
    faceMid: "#9c6d36",
    faceSide: "#5e4028",
    faceLow: "#3b2820",
    snoutTop: "#e3b668",
    snoutSide: "#7d5530",
    nose: "#1c1312",
    chin: "#523724",
    whisker: "#211615",
    eyeOuterGlow: "#ffae33",
    eyeCore: "#fff7db",
    stroke: "rgba(255,255,255,0.07)",
  },
};

const LowPolyLionBoss: React.FC<{ status: BossStatus }> = ({ status }) => {
  const p = LION_PALETTES[status];
  const filterId = `lion-eye-glow-${status}`;
  const maskAuraId = `lion-aura-${status}`;

  return (
    <div className="relative mx-auto flex h-48 w-48 sm:h-52 sm:w-52 items-center justify-center select-none">
      {/* Ambient radial halo */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full blur-2xl transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${p.aura} 0%, rgba(11,14,23,0) 70%)`,
        }}
      />

      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-44 w-44 sm:h-48 sm:w-48 drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)] transition-transform duration-500"
        role="img"
        aria-label="Daily Boss Lion"
      >
        <defs>
          <radialGradient id={maskAuraId} cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor={p.aura} stopOpacity="1" />
            <stop offset="100%" stopColor={p.aura} stopOpacity="0" />
          </radialGradient>
          <filter id={filterId} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle cx="120" cy="118" r="95" fill={`url(#${maskAuraId})`} opacity="0.65" />

        {/* === OUTER FACETED LION MANE (360° regal spikes) === */}
        <g stroke={p.stroke} strokeWidth="0.6" strokeLinejoin="round">
          {/* Top crown spikes */}
          <polygon points="120,16 102,44 120,54" fill={p.maneOuterLight} />
          <polygon points="120,16 138,44 120,54" fill={p.maneOuterMid} />
          <polygon points="120,16 86,28 102,44" fill={p.maneOuterDark} />
          <polygon points="120,16 154,28 138,44" fill={p.maneOuterDark} />
          <polygon points="86,28 70,56 102,44" fill={p.maneOuterMid} />
          <polygon points="154,28 170,56 138,44" fill={p.maneOuterMid} />

          {/* Upper-left mane */}
          <polygon points="70,56 44,58 64,84" fill={p.maneOuterDark} />
          <polygon points="70,56 64,84 86,68" fill={p.maneOuterLight} />
          <polygon points="44,58 30,90 64,84" fill={p.maneOuterMid} />
          <polygon points="30,90 22,124 54,116" fill={p.maneOuterDark} />
          <polygon points="30,90 54,116 64,84" fill={p.maneOuterLight} />

          {/* Upper-right mane */}
          <polygon points="170,56 196,58 176,84" fill={p.maneOuterDark} />
          <polygon points="170,56 176,84 154,68" fill={p.maneOuterMid} />
          <polygon points="196,58 210,90 176,84" fill={p.maneOuterMid} />
          <polygon points="210,90 218,124 186,116" fill={p.maneOuterDark} />
          <polygon points="210,90 186,116 176,84" fill={p.maneOuterLight} />

          {/* Lower-left mane sweep */}
          <polygon points="22,124 38,158 62,140" fill={p.maneOuterMid} />
          <polygon points="22,124 62,140 54,116" fill={p.maneInnerLight} />
          <polygon points="38,158 58,188 78,166" fill={p.maneOuterDark} />
          <polygon points="38,158 78,166 62,140" fill={p.maneInnerDark} />
          <polygon points="58,188 92,208 92,182" fill={p.maneOuterMid} />
          <polygon points="58,188 92,182 78,166" fill={p.maneInnerLight} />

          {/* Lower-right mane sweep */}
          <polygon points="218,124 202,158 178,140" fill={p.maneOuterMid} />
          <polygon points="218,124 178,140 186,116" fill={p.maneInnerLight} />
          <polygon points="202,158 182,188 162,166" fill={p.maneOuterDark} />
          <polygon points="202,158 162,166 178,140" fill={p.maneInnerDark} />
          <polygon points="182,188 148,208 148,182" fill={p.maneOuterMid} />
          <polygon points="182,188 148,182 162,166" fill={p.maneInnerLight} />

          {/* Bottom beard mane tip */}
          <polygon points="92,208 120,224 106,196" fill={p.maneOuterDark} />
          <polygon points="148,208 120,224 134,196" fill={p.maneOuterDark} />
          <polygon points="106,196 120,224 134,196" fill={p.maneOuterLight} />
          <polygon points="92,208 106,196 92,182" fill={p.maneInnerLight} />
          <polygon points="148,208 134,196 148,182" fill={p.maneInnerDark} />

          {/* Inner mane framing layer */}
          <polygon points="102,44 120,54 86,68" fill={p.maneInnerLight} />
          <polygon points="138,44 120,54 154,68" fill={p.maneInnerDark} />
          <polygon points="64,84 54,116 74,106" fill={p.maneInnerDark} />
          <polygon points="176,84 186,116 166,106" fill={p.maneInnerDark} />
          <polygon points="54,116 62,140 76,136" fill={p.maneOuterDark} />
          <polygon points="186,116 178,140 164,136" fill={p.maneOuterDark} />
          <polygon points="62,140 78,166 90,160" fill={p.maneInnerLight} />
          <polygon points="178,140 162,166 150,160" fill={p.maneInnerLight} />

          {/* === ROUNDED ANGULAR LION EARS === */}
          <polygon points="66,68 60,44 86,52" fill={p.earOuter} />
          <polygon points="71,64 67,50 82,55" fill={p.earInner} />
          <polygon points="174,68 180,44 154,52" fill={p.earOuter} />
          <polygon points="169,64 173,50 158,55" fill={p.earInner} />

          {/* === LION HEAD / FOREHEAD === */}
          <polygon points="120,54 86,68 120,90" fill={p.faceTop} />
          <polygon points="120,54 154,68 120,90" fill={p.faceMid} />
          <polygon points="86,68 64,84 78,104" fill={p.faceSide} />
          <polygon points="154,68 176,84 162,104" fill={p.faceSide} />
          <polygon points="86,68 78,104 120,90" fill={p.faceMid} />
          <polygon points="154,68 162,104 120,90" fill={p.faceTop} />

          {/* Brow ridges framing fierce eyes */}
          <polygon points="78,104 106,110 120,90" fill={p.faceSide} />
          <polygon points="162,104 134,110 120,90" fill={p.faceSide} />
          <polygon points="74,106 78,104 82,126 70,124" fill={p.faceLow} />
          <polygon points="166,106 162,104 158,126 170,124" fill={p.faceLow} />

          {/* Cheekbones */}
          <polygon points="70,124 82,126 98,144 76,138" fill={p.faceMid} />
          <polygon points="170,124 158,126 142,144 164,138" fill={p.faceMid} />
          <polygon points="76,138 98,144 92,166 78,162" fill={p.faceLow} />
          <polygon points="164,138 142,144 148,166 162,162" fill={p.faceLow} />

          {/* Nose bridge */}
          <polygon points="120,90 106,110 120,140" fill={p.snoutTop} />
          <polygon points="120,90 134,110 120,140" fill={p.faceTop} />
          <polygon points="106,110 82,126 104,142" fill={p.faceMid} />
          <polygon points="134,110 158,126 136,142" fill={p.snoutSide} />
          <polygon points="106,110 104,142 120,140" fill={p.snoutTop} />
          <polygon points="134,110 136,142 120,140" fill={p.snoutSide} />

          {/* Broad Lion Muzzle & Chin */}
          <polygon points="104,142 98,144 92,166 120,162" fill={p.snoutTop} />
          <polygon points="136,142 142,144 148,166 120,162" fill={p.snoutSide} />
          <polygon points="104,142 120,140 120,162" fill={p.faceTop} />
          <polygon points="136,142 120,140 120,162" fill={p.faceMid} />

          {/* Iconic triangular lion nose */}
          <polygon points="108,142 132,142 120,154" fill={p.nose} />
          <polygon points="108,142 120,146 120,154" fill="#2c253d" opacity="0.55" />

          {/* Lower jaw / chin */}
          <polygon points="92,166 120,162 106,184" fill={p.chin} />
          <polygon points="148,166 120,162 134,184" fill={p.faceLow} />
          <polygon points="106,184 120,162 134,184" fill={p.maneOuterLight} />
          <polygon points="106,184 120,196 134,184" fill={p.snoutSide} />
          <polygon points="92,166 106,184 92,182" fill={p.maneInnerDark} />
          <polygon points="148,166 134,184 148,182" fill={p.maneInnerDark} />

          {/* Crisp jaw/mouth seam + fierce whisker slits */}
          <line x1="120" y1="154" x2="120" y2="164" stroke={p.whisker} strokeWidth="2.4" strokeLinecap="round" />
          <polyline
            points="100,170 112,164 120,164 128,164 140,170"
            fill="none"
            stroke={p.whisker}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="94" y1="154" x2="76" y2="150" stroke={p.whisker} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <line x1="96" y1="160" x2="78" y2="161" stroke={p.whisker} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <line x1="146" y1="154" x2="164" y2="150" stroke={p.whisker} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <line x1="144" y1="160" x2="162" y2="161" stroke={p.whisker} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        </g>

        {/* === GLOWING FIERCE LION EYES === */}
        <g filter={`url(#${filterId})`}>
          <polygon points="84,113 108,119 103,128 86,123" fill={p.eyeOuterGlow} />
          <polygon points="156,113 132,119 137,128 154,123" fill={p.eyeOuterGlow} />
          <polygon points="86,115 106,120 102,126 88,122" fill={p.eyeCore} />
          <polygon points="154,115 134,120 138,126 152,122" fill={p.eyeCore} />
        </g>

        {/* Center forehead diamond emblem */}
        <polygon points="120,66 115,75 120,83 125,75" fill={p.eyeOuterGlow} opacity="0.28" />
      </svg>
    </div>
  );
};

export const DailyBossView: React.FC<DailyBossViewProps> = ({
  dailyBoss,
  isHi = false,
  onAwardXp,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => getLocalDateKey(today), [today]);
  const daySeed = useMemo(() => getDateSeed(today), [today]);
  const bossNumber = useMemo(
    () => (todayKey === "2026-12-25" ? 3 : ((daySeed % 30) + 1)),
    [todayKey, daySeed]
  );
  const dayMonthLabel = useMemo(() => formatDayMonth(today), [today]);

  // Deterministic community stats for today so it looks consistent all day
  const communityStats = useMemo(() => {
    const totalFought = 38 + (daySeed % 17);
    const crackedPct = 24 + (daySeed % 11);
    return {
      totalFought: todayKey === "2026-12-25" ? 40 : totalFought,
      crackedPct: todayKey === "2026-12-25" ? 28 : crackedPct,
    };
  }, [todayKey, daySeed]);

  // Use the featured Circle problem on Dec 25 or when dailyBoss has < 4 options, otherwise rotate seamlessly
  const activeQuestion = useMemo(() => {
    const useFeatured =
      todayKey === "2026-12-25" ||
      !dailyBoss.options ||
      dailyBoss.options.length !== 4;

    if (useFeatured) {
      return {
        id: "boss-featured-circle-2026",
        headerTag: FEATURED_CIRCLE_BOSS.headerTag,
        questionNode: FEATURED_CIRCLE_BOSS.questionNodes,
        options: FEATURED_CIRCLE_BOSS.options.map((node, i) => ({
          key: String(i),
          letter: String.fromCharCode(65 + i),
          node,
        })),
        correctIndex: FEATURED_CIRCLE_BOSS.correctIndex,
        shortSolution: FEATURED_CIRCLE_BOSS.shortSolution,
        detailedSolution: FEATURED_CIRCLE_BOSS.detailedSolution,
        hintText: FEATURED_CIRCLE_BOSS.hintText,
      };
    }

    const correctIdx = Math.max(0, Math.min(3, Number(dailyBoss.correctAnswer) || 0));
    return {
      id: dailyBoss.id,
      headerTag: `${dailyBoss.chapterName} · ${dailyBoss.yearTag}`,
      questionNode: <span>{dailyBoss.text}</span>,
      options: (dailyBoss.options ?? []).map((opt, i) => ({
        key: String(i),
        letter: String.fromCharCode(65 + i),
        node: <span>{opt}</span>,
      })),
      correctIndex: correctIdx,
      shortSolution: (
        <p className="text-[13.5px] leading-relaxed text-slate-200">
          {dailyBoss.formula ? (
            <>
              <strong className="text-amber-300">Key idea:</strong> {dailyBoss.formula}.{" "}
            </>
          ) : null}
          {dailyBoss.solution}
        </p>
      ),
      detailedSolution: (
        <div className="space-y-2 text-[13px] leading-relaxed text-slate-200">
          <div>
            <strong className="text-amber-300">Formula:</strong> {dailyBoss.formula}
          </div>
          {dailyBoss.examTrap && (
            <div>
              <strong className="text-rose-300">Exam Trap:</strong> {dailyBoss.examTrap}
            </div>
          )}
          <div>
            <strong className="text-emerald-300">Full Solution:</strong> {dailyBoss.solution}
          </div>
        </div>
      ),
      hintText: dailyBoss.formula || dailyBoss.examTrap || "Break the condition into a standard identity.",
    };
  }, [dailyBoss, todayKey]);

  const [history, setHistory] = useState<BossHistoryMap>(() => loadHistory());
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<BossStatus>(() => {
    const h = loadHistory();
    return h[todayKey]?.status ?? "idle";
  });
  const [elapsedSec, setElapsedSec] = useState<number>(() => {
    const h = loadHistory();
    return h[todayKey]?.timeSec ?? 0;
  });
  const [countdownSec, setCountdownSec] = useState<number>(() =>
    getSecondsUntilMidnight()
  );
  const [solutionOpen, setSolutionOpen] = useState<boolean>(
    () => Boolean(loadHistory()[todayKey])
  );
  const [solutionMode, setSolutionMode] = useState<"short" | "detailed">("short");
  const [showHint, setShowHint] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string>("");
  const [reported, setReported] = useState<boolean>(false);
  const [xpAwarded, setXpAwarded] = useState<boolean>(
    () => loadHistory()[todayKey]?.status === "won"
  );

  // Live countdown timer to next Boss at local midnight
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdownSec(getSecondsUntilMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Live stopwatch while solving today's Boss
  useEffect(() => {
    if (status !== "idle") return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  // Last 7 days array ending with today
  const lastSevenDays = useMemo(() => {
    const days: { key: string; label: string; isToday: boolean; entry?: BossHistoryEntry }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      days.push({
        key,
        label: formatDayMonth(d),
        isToday: i === 0,
        entry: history[key],
      });
    }
    return days;
  }, [history, today]);

  // Streak computed from history ending today (or yesterday if today isn't attempted yet)
  const streakCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      if (history[key]) {
        count += 1;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return count;
  }, [history, today]);

  const handlePickOption = (idx: number) => {
    setSelectedIndex(idx);
    const won = idx === activeQuestion.correctIndex;
    const nextStatus: BossStatus = won ? "won" : "lost";
    setStatus(nextStatus);
    setSolutionOpen(true);

    const updated: BossHistoryMap = {
      ...history,
      [todayKey]: { status: nextStatus, timeSec: Math.max(1, elapsedSec) },
    };
    setHistory(updated);
    saveHistory(updated);

    if (won && !xpAwarded) {
      setXpAwarded(true);
      onAwardXp?.(100);
    }
  };

  const handleReset = () => {
    setSelectedIndex(null);
    setStatus("idle");
    setElapsedSec(0);
    setSolutionOpen(false);
    setShowHint(false);
    const copy = { ...history };
    delete copy[todayKey];
    setHistory(copy);
    saveHistory(copy);
  };

  const handleShare = async () => {
    const emoji = status === "won" ? "🏆" : status === "lost" ? "🦁" : "⚔️";
    const statusText =
      status === "won"
        ? `I cracked Boss #${bossNumber} in ${formatElapsed(elapsedSec)}!`
        : status === "lost"
        ? `Boss #${bossNumber} got me today (${formatElapsed(elapsedSec)}). Can you crack it?`
        : `Taking on Daily Lion Boss #${bossNumber} on padho Learn Pro!`;
    const shareText = `${emoji} ${statusText}\nOnly ${communityStats.crackedPct}% of ${communityStats.totalFought} students cracked it.\n${activeQuestion.headerTag}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `Daily Boss #${bossNumber}`,
          text: shareText,
        });
        setShareFeedback("Shared!");
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback("Copied!");
      } else {
        setShareFeedback("Ready!");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback("Copied!");
      } catch {
        setShareFeedback("Ready!");
      }
    }
    window.setTimeout(() => setShareFeedback(""), 2200);
  };

  const correctLetter = String.fromCharCode(65 + activeQuestion.correctIndex);

  const arenaBorderClass =
    status === "won"
      ? "border-[#c8f028]/35"
      : status === "lost"
      ? "border-rose-400/20"
      : "border-amber-400/25";

  const arenaBgStyle =
    status === "won"
      ? "radial-gradient(ellipse at 50% 24%, rgba(164, 214, 34, 0.14) 0%, #0b0f18 58%, #070a12 100%)"
      : status === "lost"
      ? "radial-gradient(ellipse at 50% 24%, rgba(190, 90, 110, 0.14) 0%, #0b0e17 58%, #070a12 100%)"
      : "radial-gradient(ellipse at 50% 24%, rgba(235, 165, 55, 0.13) 0%, #0c101a 58%, #070a12 100%)";

  const splitLossWidth = Math.max(10, Math.min(90, 100 - communityStats.crackedPct));
  const splitWinWidth = 100 - splitLossWidth;

  return (
    <div className="mx-auto w-full max-w-xl space-y-5 px-3 sm:px-4 py-4 pb-28">
      {/* === CARD 1: LION BOSS ARENA === */}
      <div
        className={`relative overflow-hidden rounded-[28px] border ${arenaBorderClass} p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)]`}
        style={{ background: arenaBgStyle }}
      >
        {/* Top metadata row */}
        <div className="flex items-center justify-between gap-2 text-[12px] sm:text-[13px]">
          <span className="font-semibold text-slate-300 tracking-tight">
            Boss #{bossNumber} · {dayMonthLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>{isHi ? "अगला बॉस" : "Next Boss in"}</span>
            <span className="font-mono-num text-white font-semibold">
              {formatCountdown(countdownSec)}
            </span>
          </span>
        </div>

        {/* Low-Poly Lion Mascot */}
        <div className="mt-4 mb-2">
          <LowPolyLionBoss status={status} />
        </div>

        {/* Outcome Title + Community Subtitle */}
        <div className="text-center space-y-2">
          <h1
            className={`font-display text-[30px] sm:text-[34px] font-extrabold tracking-tight leading-tight ${
              status === "lost"
                ? "text-[#ec7676]"
                : status === "won"
                ? "text-[#d4ff24]"
                : "text-white"
            }`}
          >
            {status === "lost"
              ? isHi
                ? "आज बॉस जीत गया"
                : "The Boss wins today"
              : status === "won"
              ? isHi
                ? "आपने बॉस को हरा दिया!"
                : "You cracked the Boss!"
              : isHi
              ? "आज के लायन बॉस को हराएँ"
              : "Crack today’s Lion Boss"}
          </h1>
          <p className="text-[14px] sm:text-[15px] font-medium text-slate-100 leading-snug max-w-xs mx-auto">
            {isHi
              ? `${communityStats.totalFought} में से सिर्फ़ ${communityStats.crackedPct}% छात्रों ने आज का बॉस क्रैक किया।`
              : `Only ${communityStats.crackedPct}% of ${communityStats.totalFought} students cracked today's Boss.`}
          </p>
        </div>

        {/* Split Community Progress Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-[12px] font-semibold">
            <span className="text-slate-300">
              {communityStats.totalFought} fought it
            </span>
            <span className="text-slate-300">
              {communityStats.crackedPct}% cracked it
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${splitLossWidth}%`,
                background: "linear-gradient(90deg, #b83d4b 0%, #ee6d6d 100%)",
              }}
            />
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${splitWinWidth}%`,
                background: "linear-gradient(90deg, #9ec921 0%, #d4ff24 100%)",
              }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d4ff24] hover:bg-[#e0ff54] px-7 py-3 text-[15px] font-extrabold text-slate-950 shadow-[0_8px_24px_rgba(212,255,36,0.28)] transition-transform active:scale-95"
          >
            <Share2 className="h-4 w-4 stroke-[2.5]" />
            {shareFeedback || (isHi ? "शेयर करें" : "Share")}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 rounded-full px-3 py-3 text-[14px] font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isHi ? "फिर से गिनें" : "Count it again"}</span>
          </button>
        </div>

        {/* Divider */}
        <div className="my-6 h-px w-full bg-white/10" />

        {/* Your last seven days */}
        <div className="space-y-3">
          <div className="text-[12.5px] font-medium text-slate-300">
            {isHi ? "आपके पिछले सात दिन" : "Your last seven days"}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {lastSevenDays.map((day) => {
              const entry = day.entry;
              const isLost = entry?.status === "lost";
              const isWon = entry?.status === "won";
              return (
                <div
                  key={day.key}
                  title={`${day.label}${entry ? ` · ${entry.status === "won" ? "Cracked" : "Missed"}` : ""}`}
                  className={`flex aspect-square items-center justify-center rounded-xl transition-all ${
                    isWon
                      ? "bg-[#b9eb28] text-slate-950"
                      : isLost
                      ? "bg-[#f46b6b] text-slate-950"
                      : "bg-[#1d2230] text-slate-600"
                  } ${
                    day.isToday
                      ? "ring-2 ring-white ring-offset-2 ring-offset-[#0b0e17]"
                      : ""
                  }`}
                >
                  {isWon && <Check className="h-5 w-5 stroke-[3]" />}
                  {isLost && <X className="h-5 w-5 stroke-[3]" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Bottom KPI Mini Cards */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-[#101420]/90 px-3 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Clock className="h-3.5 w-3.5 text-slate-300" />
              <span className="truncate">{isHi ? "आपका समय" : "Your time"}</span>
            </div>
            <div className="mt-1.5 font-mono-num text-[22px] font-extrabold text-white leading-none">
              {formatElapsed(elapsedSec)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101420]/90 px-3 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span className="truncate">{isHi ? "लगातार दिन" : "Days in a row"}</span>
            </div>
            <div className="mt-1.5 font-mono-num text-[22px] font-extrabold text-white leading-none">
              {streakCount}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101420]/90 px-3 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-[#d4ff24]" />
              <span className="truncate">{isHi ? "क्रैक किया" : "Cracked"}</span>
            </div>
            <div className="mt-1.5 font-mono-num text-[22px] font-extrabold text-white leading-none">
              {status === "won" ? "1/1" : "0/1"}
            </div>
          </div>
        </div>
      </div>

      {/* === CARD 2: QUESTION & SOLUTION === */}
      <div className="rounded-[26px] border border-white/10 bg-[#0d111b] p-5 sm:p-6 space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        {/* Chapter · Exam Tag */}
        <div className="flex items-center justify-between gap-2">
          <div className="text-[12.5px] font-semibold text-slate-400">
            {activeQuestion.headerTag}
          </div>
          {status === "idle" && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-300"
            >
              <Lightbulb className="h-3 w-3" />
              {showHint ? "Hide hint" : "Hint"}
            </button>
          )}
        </div>

        {/* Question statement */}
        <div className="text-[16px] sm:text-[17px] leading-[1.6] text-slate-100 font-medium">
          {activeQuestion.questionNode}
        </div>

        {/* Optional Hint box */}
        {showHint && status === "idle" && (
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-[12.5px] text-amber-100 leading-relaxed">
            <strong className="text-amber-300">Hint:</strong> {activeQuestion.hintText}
          </div>
        )}

        {/* Options A / B / C / D */}
        <div className="space-y-2.5">
          {activeQuestion.options.map((opt, idx) => {
            const isSelected = selectedIndex === idx;
            const isCorrectPick = status !== "idle" && idx === activeQuestion.correctIndex;
            const borderClass = isSelected
              ? "border-[#d4ff24] bg-[#262f12]/70"
              : isCorrectPick && status === "lost"
              ? "border-emerald-400/40 bg-emerald-500/5"
              : "border-white/10 bg-[#141926] hover:border-white/25";

            const badgeClass = isSelected
              ? "bg-[#d4ff24] text-slate-950"
              : "bg-[#242b3c] text-slate-300";

            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handlePickOption(idx)}
                className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all active:scale-[0.99] ${borderClass}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold transition-colors ${badgeClass}`}
                >
                  {opt.letter}
                </span>
                <span className="text-slate-100 leading-snug">{opt.node}</span>
              </button>
            );
          })}
        </div>

        {/* Result feedback banner */}
        {status !== "idle" && (
          <div
            className={`flex items-start gap-2.5 text-[13.5px] font-bold leading-snug ${
              status === "won" ? "text-[#d4ff24]" : "text-[#e9c84a]"
            }`}
          >
            {status === "won" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#d4ff24]" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#e9c84a]" />
            )}
            <span>
              {status === "won"
                ? isHi
                  ? "शाबाश! +100 XP आपके सीज़न XP में जुड़ गए।"
                  : "Cracked! +100 XP added to your Season XP."
                : isHi
                ? `सही नहीं था। सॉल्यूशन देखें और फिर से ट्राई करें। सही उत्तर: ${correctLetter}`
                : `Not quite. Read the solution and try again. Correct answer: ${correctLetter}`}
            </span>
          </div>
        )}

        {/* Expandable Solution Card with Short / Detailed toggle */}
        {status !== "idle" && (
          <div className="rounded-2xl border border-[#9ab51e]/55 bg-[#0b0f18] overflow-hidden">
            <button
              type="button"
              onClick={() => setSolutionOpen((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <span className="inline-flex items-center gap-2 text-[15px] font-extrabold text-[#d4ff24]">
                <Lightbulb className="h-4 w-4 text-[#f2c94c]" />
                {isHi ? "सॉल्यूशन" : "Solution"}
              </span>
              {solutionOpen ? (
                <ChevronUp className="h-4 w-4 text-[#d4ff24]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#d4ff24]" />
              )}
            </button>

            {solutionOpen && (
              <div className="px-4 pb-4 space-y-4">
                {/* Short / Detailed Pills */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSolutionMode("short")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-extrabold transition-colors ${
                      solutionMode === "short"
                        ? "bg-[#d4ff24] text-slate-950"
                        : "border border-white/15 bg-[#141926] text-slate-200 hover:border-white/30"
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    {isHi ? "शॉर्ट" : "Short"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolutionMode("detailed")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-extrabold transition-colors ${
                      solutionMode === "detailed"
                        ? "bg-[#d4ff24] text-slate-950"
                        : "border border-white/15 bg-[#141926] text-slate-200 hover:border-white/30"
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    {isHi ? "डिटेल्ड" : "Detailed"}
                  </button>
                </div>

                {/* Solution Body */}
                <div>
                  {solutionMode === "short"
                    ? activeQuestion.shortSolution
                    : activeQuestion.detailedSolution}
                </div>

                {/* Report Question footer */}
                <button
                  type="button"
                  onClick={() => setReported(true)}
                  className="inline-flex items-center gap-1.5 pt-1 text-[12px] font-medium text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>
                    {reported
                      ? isHi
                        ? "रिपोर्ट मिल गई — धन्यवाद!"
                        : "Reported — thanks!"
                      : isHi
                      ? "इस प्रश्न की रिपोर्ट करें"
                      : "Report this question"}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
