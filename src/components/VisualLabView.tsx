import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronRight,
  Flame,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { RouteId, Subject } from "../types";
import {
  findVisualTopicById,
  LANDING_TOPICS_BY_SUBJECT,
  PHYSICAL_QUANTITIES,
  VISUAL_LAB_GROUPS,
  type VisualLabTopic,
  type VisualSimKind,
} from "../data/visualLabData";
import { searchQuestionBank } from "../data/questionEngine";
import { VisualBigLabsSection } from "./VisualBigLabsSection";

interface VisualLabViewProps {
  isHi?: boolean;
  onNavigate?: (route: RouteId) => void;
  onAwardXp?: (xp: number) => void;
}

type ExamMode = "main" | "advanced";
type LabScreen = "landing" | "subject" | "topic";

// === SUBJECT CARD 3D-STYLE VECTOR BACKDROPS ===
const SubjectArtBackdrop: React.FC<{ subject: Subject }> = ({ subject }) => {
  if (subject === "Physics") {
    // Glowing 3D EM wave helix matching Screenshot 143446 / 143454
    return (
      <svg
        viewBox="0 0 420 150"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="phyHelix" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="phyBox" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Perspective grid frame */}
        <path
          d="M40 120 L130 22 L390 22 L310 120 Z"
          fill="url(#phyBox)"
          stroke="#38bdf8"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <line x1="20" y1="95" x2="405" y2="38" stroke="#34d399" strokeOpacity="0.35" strokeWidth="1.5" />
        <line x1="70" y1="125" x2="395" y2="75" stroke="#34d399" strokeOpacity="0.22" strokeWidth="1.2" />
        {/* Helical coil path */}
        <path
          d="M55 110 C80 40, 120 40, 130 100 C140 145, 175 135, 195 75 C215 20, 250 30, 260 88 C270 140, 305 130, 325 68 C345 20, 378 30, 388 80"
          fill="none"
          stroke="url(#phyHelix)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M55 110 C80 40, 120 40, 130 100 C140 145, 175 135, 195 75 C215 20, 250 30, 260 88 C270 140, 305 130, 325 68 C345 20, 378 30, 388 80"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        {/* glowing E vector arrow */}
        <circle cx="88" cy="112" r="14" fill="#f43f5e" opacity="0.28" />
        <line x1="88" y1="112" x2="112" y2="54" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        <polygon points="116,44 103,56 120,61" fill="#7dd3fc" />
        <circle cx="88" cy="112" r="5" fill="#fb7185" />
      </svg>
    );
  }
  if (subject === "Chemistry") {
    // 3D coordination lobes & glowing ligands matching Screenshot 143711
    return (
      <svg
        viewBox="0 0 420 150"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-95"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="chemGlow" cx="56%" cy="50%" r="48%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b0f18" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="atomPink" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="100%" stopColor="#be123c" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="420" height="150" fill="url(#chemGlow)" />
        <line x1="216" y1="6" x2="216" y2="144" stroke="#64748b" strokeOpacity="0.45" strokeWidth="1" />
        {/* Lobes */}
        <ellipse cx="192" cy="64" rx="28" ry="15" transform="rotate(-32 192 64)" fill="#f59e0b" opacity="0.88" />
        <ellipse cx="242" cy="86" rx="28" ry="15" transform="rotate(-32 242 86)" fill="#fbbf24" opacity="0.92" />
        <ellipse cx="238" cy="62" rx="25" ry="14" transform="rotate(30 238 62)" fill="#cbd5e1" opacity="0.72" />
        <ellipse cx="196" cy="88" rx="25" ry="14" transform="rotate(30 196 88)" fill="#94a3b8" opacity="0.72" />
        {/* Glowing octahedral ligand spheres */}
        <line x1="128" y1="42" x2="306" y2="112" stroke="#cbd5e1" strokeOpacity="0.28" strokeWidth="1.2" />
        <line x1="296" y1="40" x2="146" y2="116" stroke="#cbd5e1" strokeOpacity="0.28" strokeWidth="1.2" />
        <circle cx="128" cy="42" r="14" fill="url(#atomPink)" />
        <circle cx="296" cy="40" r="14" fill="url(#atomPink)" />
        <circle cx="306" cy="112" r="16" fill="url(#atomPink)" />
        <circle cx="146" cy="116" r="11" fill="url(#atomPink)" opacity="0.85" />
      </svg>
    );
  }
  // Maths: glowing 3D skew lines + shortest distance vector matching Screenshot 143715
  return (
    <svg
      viewBox="0 0 420 150"
      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-95"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mathGlow" cx="46%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0b0f18" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="420" height="150" fill="url(#mathGlow)" />
      {/* Subtle 3D floor grid */}
      <path d="M25 130 L140 40 L400 40 L315 130 Z" fill="none" stroke="#334155" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="78" y1="130" x2="195" y2="40" stroke="#334155" strokeOpacity="0.3" strokeWidth="1" />
      <line x1="185" y1="130" x2="295" y2="40" stroke="#334155" strokeOpacity="0.3" strokeWidth="1" />
      {/* Skew line 1 (rose/magenta) */}
      <line x1="72" y1="10" x2="188" y2="145" stroke="#f43f5e" strokeWidth="6" strokeLinecap="round" opacity="0.72" />
      <line x1="72" y1="10" x2="188" y2="145" stroke="#fda4af" strokeWidth="1.6" strokeLinecap="round" />
      {/* Skew line 2 (cyan/sky) */}
      <line x1="145" y1="10" x2="365" y2="132" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" opacity="0.78" />
      <line x1="145" y1="10" x2="365" y2="132" stroke="#bae6fd" strokeWidth="1.6" strokeLinecap="round" />
      {/* Shortest distance common perpendicular (neon lime) */}
      <line x1="148" y1="98" x2="196" y2="44" stroke="#d4ff24" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="148" cy="98" r="5" fill="#d4ff24" />
      <circle cx="196" cy="44" r="5" fill="#d4ff24" />
    </svg>
  );
};

// === INTERACTIVE SIMULATOR 1: DIMENSIONAL POWER COMPARATOR (Screenshots 143547, 143601, 143605) ===
const DimensionsComparatorSim: React.FC = () => {
  const [firstId, setFirstId] = useState("energy");
  const [secondId, setSecondId] = useState("torque");
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);

  const firstQty = PHYSICAL_QUANTITIES.find((q) => q.id === firstId) ?? PHYSICAL_QUANTITIES[4];
  const secondQty = PHYSICAL_QUANTITIES.find((q) => q.id === secondId) ?? PHYSICAL_QUANTITIES[5];

  const isSame = firstQty.powers.every((v, idx) => v === secondQty.powers[idx]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 1) {
          setPlaying(false);
          return 1;
        }
        return Math.min(1, Number((prev + 0.04).toFixed(2)));
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [playing]);

  const selectQty = (which: 1 | 2, id: string) => {
    if (which === 1) setFirstId(id);
    else setSecondId(id);
    setProgress(0.05);
    setPlaying(true);
  };

  const resetAnim = () => {
    setPlaying(false);
    setProgress(0);
    window.setTimeout(() => setPlaying(true), 40);
  };

  // Chart geometry: values from -3 to +4
  const zeroY = 175;
  const unitPx = 30;
  const ticks = [4, 3, 2, 1, 0, -1, -2, -3];
  const dims: { label: string; idx: number; cx: number }[] = [
    { label: "M", idx: 0, cx: 88 },
    { label: "L", idx: 1, cx: 162 },
    { label: "T", idx: 2, cx: 236 },
    { label: "A", idx: 3, cx: 310 },
  ];

  const formatPowersInline = (powers: [number, number, number, number]) => {
    const letters = ["M", "L", "T", "A"];
    const parts: React.ReactNode[] = [];
    powers.forEach((p, i) => {
      if (p === 0) return;
      parts.push(
        <span key={letters[i]} className="inline-flex items-baseline mr-1.5">
          <span>{letters[i]}</span>
          {p !== 1 && <sup className="text-[11px] font-bold ml-0.5">{p}</sup>}
        </span>
      );
    });
    return parts.length > 0 ? parts : <span>1</span>;
  };

  return (
    <div className="space-y-4">
      {/* Main Chart Card */}
      <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#070a12]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={resetAnim}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <span className="text-[11px] font-bold text-slate-500">
            M · L · T · A
          </span>
        </div>

        <div className="px-3 pt-4 pb-2">
          <div className="px-1 text-[12px] font-bold text-slate-200 mb-1">
            Power of each base quantity
          </div>

          <svg viewBox="0 0 365 298" className="w-full h-auto block select-none">
            {/* Horizontal grid lines */}
            {ticks.map((t) => {
              const y = zeroY - t * unitPx;
              return (
                <g key={t}>
                  <line
                    x1="54"
                    y1={y}
                    x2="348"
                    y2={y}
                    stroke={t === 0 ? "#64748b" : "#1e293b"}
                    strokeWidth={t === 0 ? "1.6" : "1"}
                  />
                  {t !== 0 && (
                    <text
                      x="46"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fontWeight="600"
                      fill="#94a3b8"
                    >
                      {t}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Vertical axis near M */}
            <line x1="72" y1="36" x2="72" y2="270" stroke="#64748b" strokeWidth="1.2" />

            {/* Grouped Bars */}
            {dims.map((d) => {
              const v1 = firstQty.powers[d.idx] * progress;
              const v2 = secondQty.powers[d.idx] * progress;
              const barW = 24;

              const y1 = v1 >= 0 ? zeroY - v1 * unitPx : zeroY;
              const h1 = Math.max(2, Math.abs(v1) * unitPx);

              const y2 = v2 >= 0 ? zeroY - v2 * unitPx : zeroY;
              const h2 = Math.max(2, Math.abs(v2) * unitPx);

              return (
                <g key={d.label}>
                  {/* First qty bar (cyan) */}
                  <rect
                    x={d.cx - barW - 3}
                    y={v1 === 0 ? zeroY - 1 : y1}
                    width={barW}
                    height={v1 === 0 ? 2 : h1}
                    rx="2"
                    fill="#38bdf8"
                    fillOpacity="0.28"
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                  />
                  {/* Second qty bar (amber/gold) */}
                  <rect
                    x={d.cx + 3}
                    y={v2 === 0 ? zeroY - 1 : y2}
                    width={barW}
                    height={v2 === 0 ? 2 : h2}
                    rx="2"
                    fill="#f59e0b"
                    fillOpacity="0.28"
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                  />
                  {/* Axis Label */}
                  <text
                    x={d.cx}
                    y="286"
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill="#f8fafc"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Verdict Caption */}
        <div className="border-t border-white/10 px-4 py-3 text-[13.5px] font-medium text-slate-100">
          {isSame
            ? "They can be added or equated."
            : "Different dimensions — cannot be added or equated."}
        </div>

        {/* Playback Controls + Scrubber */}
        <div className="flex items-center gap-2.5 border-t border-white/10 bg-[#0b0f18] px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setProgress(0);
            }}
            className="text-slate-300 hover:text-white p-1"
            aria-label="Step back"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (progress >= 1 && !playing) {
                setProgress(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#38bdf8] text-slate-950 shadow-[0_6px_18px_rgba(56,189,248,0.35)] active:scale-95 transition-transform"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setProgress(1);
            }}
            className="text-slate-300 hover:text-white p-1"
            aria-label="Step forward"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={progress}
            onChange={(e) => {
              setPlaying(false);
              setProgress(Number(e.target.value));
            }}
            className="flex-1 accent-[#38bdf8] cursor-pointer h-1.5"
          />
        </div>
      </div>

      {/* Live Formula Readout Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-white/10 bg-[#0d121f] px-4 py-3">
          <div className="text-[11.5px] font-semibold text-slate-400 truncate">
            {firstQty.name}
          </div>
          <div className="mt-1 font-mono-num text-[17px] font-extrabold text-[#38bdf8]">
            {formatPowersInline(firstQty.powers)}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0d121f] px-4 py-3">
          <div className="text-[11.5px] font-semibold text-slate-400 truncate">
            {secondQty.name}
          </div>
          <div className="mt-1 font-mono-num text-[17px] font-extrabold text-[#f59e0b]">
            {formatPowersInline(secondQty.powers)}
          </div>
        </div>
      </div>

      <div className="inline-flex flex-col rounded-2xl border border-white/10 bg-[#0d121f] px-4 py-3 min-w-[165px]">
        <span className="text-[11.5px] font-semibold text-slate-400">
          Same dimensions?
        </span>
        <span
          className={`mt-0.5 text-[18px] font-extrabold ${
            isSame ? "text-[#34d399]" : "text-rose-400"
          }`}
        >
          {isSame ? "Yes" : "No"}
        </span>
      </div>

      {/* === Change it and watch (18-quantity pickers) === */}
      <div className="rounded-[24px] border border-white/10 bg-[#0b0f18] p-4 space-y-5">
        <div className="flex items-center gap-2 text-[14px] font-extrabold text-[#38bdf8]">
          <Box className="h-4 w-4" />
          <span>Change it and watch</span>
        </div>

        <div className="space-y-2.5">
          <div className="text-[13px] font-extrabold text-white">First quantity</div>
          <div className="flex flex-wrap gap-2">
            {PHYSICAL_QUANTITIES.map((q) => {
              const active = firstId === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQty(1, q.id)}
                  className={`rounded-xl border px-3 py-2 text-[12.5px] font-bold transition-all ${
                    active
                      ? "border-[#38bdf8] bg-[#38bdf8]/15 text-[#38bdf8]"
                      : "border-white/10 bg-[#121726] text-slate-200 hover:border-white/25"
                  }`}
                >
                  {q.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-[13px] font-extrabold text-white">Second quantity</div>
          <div className="flex flex-wrap gap-2">
            {PHYSICAL_QUANTITIES.map((q) => {
              const active = secondId === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQty(2, q.id)}
                  className={`rounded-xl border px-3 py-2 text-[12.5px] font-bold transition-all ${
                    active
                      ? "border-[#38bdf8] bg-[#38bdf8]/15 text-[#38bdf8]"
                      : "border-white/10 bg-[#121726] text-slate-200 hover:border-white/25"
                  }`}
                >
                  {q.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// === INTERACTIVE SIMULATOR 2..6 FOR ALL OTHER SUBJECTS/TOPICS ===
const GenericTopicSim: React.FC<{ kind: Exclude<VisualSimKind, "dimensions"> }> = ({ kind }) => {
  const [paramA, setParamA] = useState(kind === "bohr" ? 3 : kind === "conic" ? 0.65 : kind === "projectile" ? 45 : 1);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    if (kind === "em-wave" || kind === "molecule" || kind === "bohr") {
      const id = window.setInterval(() => {
        setPhase((p) => (p + 0.08) % (Math.PI * 2));
      }, 40);
      return () => window.clearInterval(id);
    }
  }, [playing, kind]);

  if (kind === "em-wave") {
    const ptsE: string[] = [];
    const ptsB: string[] = [];
    for (let x = 20; x <= 320; x += 6) {
      const k = 0.045 * paramA;
      const val = Math.sin(x * k - phase);
      ptsE.push(`${x},${110 - val * 58}`);
      ptsB.push(`${x + val * 22},${110 + val * 26}`);
    }
    return (
      <div className="rounded-[24px] border border-white/10 bg-[#070a12] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>3D Propagating EM Wave (E ⊥ B ⊥ k)</span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="rounded-full bg-[#38bdf8] px-3 py-1 text-slate-950 font-extrabold"
          >
            {playing ? "Pause" : "Play"}
          </button>
        </div>
        <svg viewBox="0 0 340 220" className="w-full h-auto block">
          <line x1="15" y1="110" x2="330" y2="110" stroke="#475569" strokeWidth="1.5" />
          <polyline points={ptsE.join(" ")} fill="none" stroke="#38bdf8" strokeWidth="2.8" />
          <polyline points={ptsB.join(" ")} fill="none" stroke="#fb7185" strokeWidth="2.4" strokeDasharray="4 3" />
          <text x="30" y="28" fontSize="11" fontWeight="700" fill="#38bdf8">E-field (vertical)</text>
          <text x="30" y="46" fontSize="11" fontWeight="700" fill="#fb7185">B-field (perpendicular)</text>
        </svg>
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span>Frequency</span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={paramA}
            onChange={(e) => setParamA(Number(e.target.value))}
            className="flex-1 accent-[#38bdf8]"
          />
          <span className="font-mono-num text-[#38bdf8] font-bold">{paramA.toFixed(1)}×</span>
        </div>
      </div>
    );
  }

  if (kind === "projectile") {
    const angle = Math.max(15, Math.min(75, paramA));
    const rad = (angle * Math.PI) / 180;
    const v = 30;
    const g = 10;
    const range = (v * v * Math.sin(2 * rad)) / g;
    const maxH = (v * v * Math.sin(rad) ** 2) / (2 * g);
    const pts: string[] = [];
    for (let i = 0; i <= 30; i++) {
      const f = i / 30;
      const x = f * range;
      const y = x * Math.tan(rad) - (g * x * x) / (2 * v * v * Math.cos(rad) ** 2);
      pts.push(`${20 + x * 3.1},${185 - Math.max(0, y) * 3.1}`);
    }
    return (
      <div className="rounded-[24px] border border-white/10 bg-[#070a12] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>Interactive Projectile Trajectory (u = 30 m/s)</span>
          <span className="font-mono-num text-[#d4ff24]">θ = {angle}°</span>
        </div>
        <svg viewBox="0 0 340 205" className="w-full h-auto block">
          <line x1="16" y1="185" x2="326" y2="185" stroke="#475569" strokeWidth="1.5" />
          <polyline points={pts.join(" ")} fill="none" stroke="#d4ff24" strokeWidth="3" strokeLinecap="round" />
          <text x="20" y="24" fontSize="11" fontWeight="700" fill="#38bdf8">Range: {range.toFixed(1)} m</text>
          <text x="160" y="24" fontSize="11" fontWeight="700" fill="#f59e0b">Max H: {maxH.toFixed(1)} m</text>
        </svg>
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span>Angle θ</span>
          <input
            type="range"
            min={15}
            max={75}
            step={1}
            value={angle}
            onChange={(e) => setParamA(Number(e.target.value))}
            className="flex-1 accent-[#d4ff24]"
          />
          <span className="font-mono-num font-bold">{angle}°</span>
        </div>
      </div>
    );
  }

  if (kind === "pv-cycle") {
    const scale = Math.max(0.6, Math.min(1.8, paramA));
    const rightX = 120 + scale * 100;
    const work = Math.round(scale * 240);
    return (
      <div className="rounded-[24px] border border-white/10 bg-[#070a12] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>Interactive P–V Work Loop</span>
          <span className="font-mono-num text-[#38bdf8]">Net W ≈ {work} J</span>
        </div>
        <svg viewBox="0 0 340 200" className="w-full h-auto block">
          <line x1="40" y1="20" x2="40" y2="175" stroke="#64748b" strokeWidth="1.5" />
          <line x1="40" y1="175" x2="320" y2="175" stroke="#64748b" strokeWidth="1.5" />
          <path
            d={`M80,60 Q140,95 ${rightX},125 L${rightX},152 Q140,130 80,108 Z`}
            fill="#38bdf8"
            fillOpacity="0.22"
            stroke="#38bdf8"
            strokeWidth="2.4"
          />
          <text x="16" y="34" fontSize="11" fontWeight="700" fill="#cbd5e1">P</text>
          <text x="315" y="192" fontSize="11" fontWeight="700" fill="#cbd5e1">V</text>
        </svg>
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span>Expansion ratio</span>
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.1}
            value={scale}
            onChange={(e) => setParamA(Number(e.target.value))}
            className="flex-1 accent-[#38bdf8]"
          />
          <span className="font-mono-num font-bold">{scale.toFixed(1)}×</span>
        </div>
      </div>
    );
  }

  if (kind === "bohr") {
    const n = Math.max(1, Math.min(4, Math.round(paramA)));
    const r = 20 + n * 18;
    const eVal = (-13.6 / (n * n)).toFixed(2);
    return (
      <div className="rounded-[24px] border border-white/10 bg-[#070a12] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>Bohr Quantized Orbit (H-atom)</span>
          <span className="font-mono-num text-[#d4ff24]">E{n} = {eVal} eV</span>
        </div>
        <svg viewBox="0 0 340 210" className="w-full h-auto block">
          {[1, 2, 3, 4].map((k) => (
            <circle
              key={k}
              cx="170"
              cy="105"
              r={20 + k * 18}
              fill="none"
              stroke={k === n ? "#d4ff24" : "#334155"}
              strokeWidth={k === n ? "2" : "1"}
              strokeDasharray={k === n ? undefined : "4 4"}
            />
          ))}
          <circle cx="170" cy="105" r="9" fill="#fb7185" />
          <text x="170" y="109" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0f172a">p⁺</text>
          <circle
            cx={170 + Math.cos(phase) * r}
            cy={105 + Math.sin(phase) * r}
            r="6.5"
            fill="#38bdf8"
          />
        </svg>
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setParamA(k)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-extrabold ${
                n === k
                  ? "border-[#d4ff24] bg-[#d4ff24] text-slate-950"
                  : "border-white/15 bg-[#121726] text-slate-300"
              }`}
            >
              n = {k}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "molecule") {
    const geometries = [
      { name: "Linear (CO₂)", angle: "180°", pts: [[90, 105], [250, 105]] },
      { name: "Trigonal Planar (BF₃)", angle: "120°", pts: [[170, 38], [105, 145], [235, 145]] },
      { name: "Tetrahedral (CH₄)", angle: "109.5°", pts: [[170, 34], [98, 140], [242, 138], [170, 162]] },
    ];
    const idx = Math.max(0, Math.min(2, Math.round(paramA) - 1));
    const g = geometries[idx];
    return (
      <div className="rounded-[24px] border border-white/10 bg-[#070a12] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>3D Molecular Geometry · {g.name}</span>
          <span className="font-mono-num text-[#fb7185]">{g.angle}</span>
        </div>
        <svg viewBox="0 0 340 205" className="w-full h-auto block">
          {g.pts.map(([px, py], i) => {
            const dx = (px - 170) * Math.cos(phase * 0.25) * 0.14;
            return (
              <g key={i}>
                <line x1="170" y1="105" x2={px + dx} y2={py} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
                <circle cx={px + dx} cy={py} r="13" fill="#fb7185" />
              </g>
            );
          })}
          <circle cx="170" cy="105" r="18" fill="#f59e0b" />
        </svg>
        <div className="flex flex-wrap justify-center gap-2">
          {geometries.map((item, i) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setParamA(i + 1)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                idx === i
                  ? "border-[#fb7185] bg-rose-500/20 text-rose-200"
                  : "border-white/15 bg-[#121726] text-slate-300"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Conic eccentricity morph
  const e = Math.max(0, Math.min(1.6, paramA));
  const conicLabel =
    e === 0 ? "Circle" : e < 1 ? "Ellipse" : Math.abs(e - 1) < 0.05 ? "Parabola" : "Hyperbola";
  const rx = 56;
  const ry = e < 1 ? Math.max(22, rx * Math.sqrt(1 - e * e)) : 44;

  return (
    <div className="rounded-[24px] border border-white/10 bg-[#070a12] p-4 space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-slate-300">
        <span>Interactive Conic Section · {conicLabel}</span>
        <span className="font-mono-num text-[#a78bfa]">e = {e.toFixed(2)}</span>
      </div>
      <svg viewBox="0 0 340 200" className="w-full h-auto block">
        <line x1="20" y1="100" x2="320" y2="100" stroke="#334155" strokeWidth="1" />
        <line x1="170" y1="14" x2="170" y2="186" stroke="#334155" strokeWidth="1" />
        {e < 1 ? (
          <ellipse cx="170" cy="100" rx={rx} ry={ry} fill="#a78bfa" fillOpacity="0.14" stroke="#a78bfa" strokeWidth="2.8" />
        ) : Math.abs(e - 1) < 0.05 ? (
          <path d="M110,165 Q230,100 110,35" fill="none" stroke="#d4ff24" strokeWidth="2.8" />
        ) : (
          <>
            <path d="M235,34 Q188,100 235,166" fill="none" stroke="#38bdf8" strokeWidth="2.8" />
            <path d="M105,34 Q152,100 105,166" fill="none" stroke="#38bdf8" strokeWidth="2.8" />
          </>
        )}
      </svg>
      <div className="flex items-center gap-3 text-xs text-slate-300">
        <span>Eccentricity e</span>
        <input
          type="range"
          min={0}
          max={1.6}
          step={0.05}
          value={e}
          onChange={(ev) => setParamA(Number(ev.target.value))}
          className="flex-1 accent-[#a78bfa]"
        />
        <span className="font-mono-num font-bold">{e.toFixed(2)}</span>
      </div>
    </div>
  );
};

export const VisualLabView: React.FC<VisualLabViewProps> = ({
  isHi = false,
  onNavigate,
  onAwardXp,
}) => {
  const [screen, setScreen] = useState<LabScreen>("landing");
  const [exam, setExam] = useState<ExamMode>("main");
  const [subject, setSubject] = useState<Subject>("Physics");
  const [topicId, setTopicId] = useState<string>("units-dimensional-analysis");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSolved, setShowSolved] = useState(false);
  const [pyqFilter, setPyqFilter] = useState<"unique" | "main" | "adv">("unique");
  const [solvingActive, setSolvingActive] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const theoryRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<HTMLDivElement>(null);
  const exampleRef = useRef<HTMLDivElement>(null);
  const pyqRef = useRef<HTMLDivElement>(null);

  const activeTopic: VisualLabTopic = useMemo(() => {
    return (
      findVisualTopicById(topicId) ??
      VISUAL_LAB_GROUPS[0].topics[0]
    );
  }, [topicId]);

  const subjectGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VISUAL_LAB_GROUPS.filter((g) => g.subject === subject)
      .map((g) => ({
        ...g,
        topics: q
          ? g.topics.filter(
              (t) =>
                t.title.toLowerCase().includes(q) ||
                g.title.toLowerCase().includes(q) ||
                (t.advSubtopics ?? "").toLowerCase().includes(q)
            )
          : g.topics,
      }))
      .filter((g) => g.topics.length > 0);
  }, [subject, searchQuery]);

  const subjectTopicList = useMemo(
    () => VISUAL_LAB_GROUPS.filter((g) => g.subject === subject).flatMap((g) => g.topics),
    [subject]
  );

  const nextTopic = useMemo(() => {
    const idx = subjectTopicList.findIndex((t) => t.id === activeTopic.id);
    if (idx >= 0 && idx < subjectTopicList.length - 1) return subjectTopicList[idx + 1];
    return subjectTopicList[0];
  }, [subjectTopicList, activeTopic]);

  const topicPyqs = useMemo(() => {
    const raw = searchQuestionBank({
      subject: activeTopic.subject,
      page: 1,
      pageSize: 30,
    });
    const kw = activeTopic.searchKeyword.toLowerCase();
    const matched = raw.filter(
      (q) =>
        q.chapterName.toLowerCase().includes(kw) ||
        q.topicName.toLowerCase().includes(kw) ||
        q.text.toLowerCase().includes(kw)
    );
    if (matched.length >= 4) return matched;
    return raw.slice(0, 8);
  }, [activeTopic]);

  const openSubject = (sub: Subject) => {
    setSubject(sub);
    setSearchQuery("");
    setScreen("subject");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openTopic = (id: string, sub?: Subject) => {
    if (sub) setSubject(sub);
    setTopicId(id);
    setShowSolved(false);
    setSolvingActive(false);
    setScreen("topic");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const examTotals = exam === "main"
    ? { topics: 278, pyqs: "14,314" }
    : { topics: 235, pyqs: "2,296" };

  const subjectCounts =
    subject === "Physics"
      ? exam === "main"
        ? { topics: 97, pyqs: "4,661" }
        : { topics: 79, pyqs: "766" }
      : {
          topics: subjectTopicList.length,
          pyqs: subjectTopicList
            .reduce((acc, t) => acc + (exam === "main" ? t.pyqMain : t.pyqAdv), 0)
            .toLocaleString(),
        };

  // === EXAM TOGGLE CARDS COMPONENT ===
  const renderExamToggles = (useSubjectCounts: boolean) => (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => setExam("main")}
        className={`rounded-[22px] border p-4 text-left transition-all ${
          exam === "main"
            ? "border-[#c8f028] bg-[#c8f028] text-slate-950 shadow-[0_12px_32px_rgba(200,240,40,0.22)]"
            : "border-white/10 bg-[#0d121d] text-white hover:border-white/25"
        }`}
      >
        <div className="font-display text-[19px] font-extrabold leading-tight">
          JEE Main
        </div>
        <div
          className={`mt-1 text-[12px] leading-snug ${
            exam === "main" ? "text-slate-900/80 font-medium" : "text-slate-400"
          }`}
        >
          The JEE Main syllabus, topic by topic
        </div>
        <div
          className={`mt-3 text-[12px] font-extrabold ${
            exam === "main" ? "text-slate-950" : "text-slate-200"
          }`}
        >
          {useSubjectCounts
            ? `${subject === "Physics" ? 97 : subjectTopicList.length} topics · ${
                subject === "Physics" ? "4,661" : subjectCounts.pyqs
              } PYQs`
            : `${exam === "main" ? examTotals.topics : 278} topics · 14,314 PYQs`}
        </div>
      </button>

      <button
        type="button"
        onClick={() => setExam("advanced")}
        className={`rounded-[22px] border p-4 text-left transition-all ${
          exam === "advanced"
            ? "border-[#facc15] bg-[#facc15] text-slate-950 shadow-[0_12px_32px_rgba(250,204,21,0.22)]"
            : "border-white/10 bg-[#0d121d] text-white hover:border-white/25"
        }`}
      >
        <div className="font-display text-[19px] font-extrabold leading-tight">
          JEE Advanced
        </div>
        <div
          className={`mt-1 text-[12px] leading-snug ${
            exam === "advanced" ? "text-slate-900/80 font-medium" : "text-slate-400"
          }`}
        >
          The harder cases that JEE Advanced asks
        </div>
        <div
          className={`mt-3 text-[12px] font-extrabold ${
            exam === "advanced" ? "text-slate-950" : "text-slate-200"
          }`}
        >
          {useSubjectCounts
            ? `${subject === "Physics" ? 79 : subjectTopicList.length} topics · ${
                subject === "Physics" ? "766" : subjectCounts.pyqs
              } PYQs`
            : `235 topics · 2,296 PYQs`}
        </div>
      </button>
    </div>
  );

  // =========================================================================
  // SCREEN C: INTERACTIVE TOPIC LAB PAGE (Screenshots 143537..143629)
  // =========================================================================
  if (screen === "topic") {
    const pyqMainTotal = activeTopic.pyqMain;
    const pyqAdvTotal = activeTopic.pyqAdv;
    const uniqueCount = Math.max(12, Math.round(pyqMainTotal * 0.21));
    const totalAll = pyqMainTotal + pyqAdvTotal;

    return (
      <div className="mx-auto w-full max-w-xl space-y-5 px-3 sm:px-4 py-4 pb-28">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate?.("home")}
            className="hover:text-white"
          >
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <button
            type="button"
            onClick={() => setScreen("landing")}
            className="hover:text-white"
          >
            3D Visual Lab
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <button
            type="button"
            onClick={() => setScreen("subject")}
            className="hover:text-white"
          >
            {activeTopic.subject}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-200 truncate">{activeTopic.title}</span>
        </div>

        {/* Tags + Title */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-extrabold text-[#38bdf8]">
              {activeTopic.chapterTitle}
            </span>
            <span className="rounded-full border border-white/15 bg-[#121726] px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
              JEE Main + Advanced
            </span>
          </div>

          <div>
            <span className="inline-flex items-center rounded-full bg-[#c8f028] px-3 py-1 text-[11.5px] font-extrabold text-slate-950">
              Free topic, no login
            </span>
          </div>

          <h1 className="font-display text-[32px] sm:text-[36px] font-extrabold tracking-tight leading-[1.1] text-white">
            {activeTopic.title}
          </h1>

          {/* 4 Quick-jump Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => theoryRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="rounded-full border border-white/15 bg-[#101624] px-4 py-2 text-[13px] font-bold text-slate-200 hover:border-white/30"
            >
              Theory
            </button>
            <button
              type="button"
              onClick={() => simRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="rounded-full border border-white/15 bg-[#101624] px-4 py-2 text-[13px] font-bold text-slate-200 hover:border-white/30"
            >
              See it
            </button>
            <button
              type="button"
              onClick={() => exampleRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="rounded-full border border-white/15 bg-[#101624] px-4 py-2 text-[13px] font-bold text-slate-200 hover:border-white/30"
            >
              Solved example
            </button>
            <button
              type="button"
              onClick={() => pyqRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="rounded-full border border-white/15 bg-[#101624] px-4 py-2 text-[13px] font-bold text-slate-200 hover:border-white/30"
            >
              {totalAll} PYQs
            </button>
          </div>
        </div>

        {/* Section 1: Start from zero */}
        <div ref={theoryRef} className="space-y-4 pt-2 scroll-mt-20">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#38bdf8] text-[14px] font-extrabold text-slate-950">
              1
            </span>
            <h2 className="font-display text-[24px] font-extrabold text-white">
              {isHi ? "शून्य से समझें" : "Start from zero"}
            </h2>
          </div>

          <div className="space-y-4 text-[16px] leading-[1.68] text-slate-200">
            {activeTopic.theoryParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {/* JEE Advanced goes further */}
          <div className="rounded-[22px] border border-amber-400/25 bg-[#131215] p-5 space-y-2">
            <div className="flex items-center gap-2 text-[15px] font-extrabold text-amber-300">
              <Flame className="h-4 w-4 text-orange-400" />
              <span>JEE Advanced goes further</span>
            </div>
            <p className="text-[14.5px] leading-relaxed text-slate-200">
              {activeTopic.advancedNote}
            </p>
          </div>

          {/* Formulas Card */}
          <div className="rounded-[24px] border border-sky-400/20 bg-gradient-to-b from-[#0f1c2e] to-[#0a111d] p-5 space-y-4">
            <h3 className="font-display text-[20px] font-extrabold text-white">
              Formulas
            </h3>
            <div className="divide-y divide-white/10">
              {activeTopic.formulas.map((f, i) => (
                <div key={i} className="py-3.5 first:pt-1 last:pb-1 space-y-1.5">
                  <div className="text-[12.5px] font-medium text-slate-400">
                    {f.label}
                  </div>
                  <div className="font-serif italic text-[20px] sm:text-[22px] text-white tracking-wide text-center py-1">
                    {f.expr}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Remember this */}
          <div className="rounded-[20px] border-l-4 border-[#38bdf8] bg-[#0c1322] p-4 space-y-1.5">
            <div className="font-display text-[17px] font-extrabold text-white">
              Remember this
            </div>
            <p className="text-[14.5px] leading-relaxed text-slate-200">
              {activeTopic.rememberNote}
            </p>
          </div>
        </div>

        {/* Section 2: See it move */}
        <div ref={simRef} className="space-y-3 pt-3 scroll-mt-20">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#38bdf8] text-[14px] font-extrabold text-slate-950">
              2
            </span>
            <h2 className="font-display text-[24px] font-extrabold text-white">
              {isHi ? "इसे चलते देखें" : "See it move"}
            </h2>
          </div>

          <p className="text-[14px] text-slate-400 leading-relaxed">
            {activeTopic.simKind === "dimensions"
              ? "Pick two quantities and compare their powers of M, L, T and A. Which famous pairs match?"
              : "Move the interactive controls below to watch the physics / geometry respond in real time."}
          </p>

          {activeTopic.simKind === "dimensions" ? (
            <DimensionsComparatorSim />
          ) : (
            <GenericTopicSim kind={activeTopic.simKind} />
          )}
        </div>

        {/* Solved Example Card */}
        <div
          ref={exampleRef}
          className="rounded-[24px] border border-white/10 bg-[#0d121d] p-5 space-y-3 scroll-mt-20"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#38bdf8]" />
            <h2 className="font-display text-[22px] font-extrabold text-white">
              Solved example
            </h2>
          </div>
          <p className="text-[14px] text-slate-400">
            A real JEE Main question on this, solved step by step.
          </p>
          <button
            type="button"
            onClick={() => setShowSolved((v) => !v)}
            className="w-full rounded-full border border-[#38bdf8]/60 bg-transparent hover:bg-[#38bdf8]/10 py-3 text-[15px] font-extrabold text-[#38bdf8] transition-colors"
          >
            {showSolved ? "Hide the solved example" : "Show the solved example"}
          </button>
          {showSolved && (
            <div className="mt-2 rounded-2xl border border-white/10 bg-[#080d17] p-4 space-y-3 text-[13.5px] leading-relaxed text-slate-200">
              <div className="font-bold text-white">
                {activeTopic.solvedExample.question}
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                {activeTopic.solvedExample.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              <div className="pt-2 border-t border-white/10 font-extrabold text-[#d4ff24]">
                Answer: {activeTopic.solvedExample.answer}
              </div>
            </div>
          )}
        </div>

        {/* PYQs on this, right here */}
        <div
          ref={pyqRef}
          className="rounded-[24px] border border-white/10 bg-[#0d121d] p-5 space-y-4 scroll-mt-20"
        >
          <div className="space-y-1">
            <h2 className="font-display text-[22px] font-extrabold text-white">
              PYQs on this, right here
            </h2>
            <p className="text-[14px] text-slate-400 leading-relaxed">
              Pick an answer and see the solution at once. It counts in your Unique PYQs too.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "unique", label: "Unique", count: uniqueCount },
                { id: "main", label: "All JEE Main", count: pyqMainTotal },
                { id: "adv", label: "JEE Advanced", count: pyqAdvTotal },
              ] as const
            ).map((f) => {
              const active = pyqFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPyqFilter(f.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-extrabold transition-colors ${
                    active
                      ? "bg-[#38bdf8] text-slate-950"
                      : "border border-white/15 bg-[#121726] text-slate-200 hover:border-white/30"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className={active ? "text-slate-900/75" : "text-slate-400"}>
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSolvingActive((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c8f028] hover:bg-[#d6ff3d] px-7 py-3.5 text-[16px] font-extrabold text-slate-950 shadow-[0_8px_24px_rgba(200,240,40,0.28)] transition-transform active:scale-95"
          >
            <Play className="h-4 w-4" />
            <span>{solvingActive ? "Hide PYQs" : "Start solving"}</span>
          </button>

          {solvingActive && (
            <div className="space-y-3 pt-2">
              {topicPyqs.slice(0, 6).map((q, idx) => {
                const picked = answers[q.id] ?? "";
                const isChecked = Boolean(checked[q.id]);
                const isRight = isChecked && picked === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-white/10 bg-[#080d17] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="font-bold text-slate-200">
                        Q{idx + 1} · {q.chapterName}
                      </span>
                      <span>{q.yearTag}</span>
                    </div>
                    <p className="text-[13.5px] leading-relaxed text-slate-100">
                      {q.text}
                    </p>
                    {q.options && q.options.length > 0 && (
                      <div className="space-y-1.5">
                        {q.options.map((opt, oi) => {
                          const val = String(oi);
                          const active = picked === val;
                          return (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => {
                                setAnswers((prev) => ({ ...prev, [q.id]: val }));
                                setChecked((prev) => ({ ...prev, [q.id]: true }));
                                if (val === q.correctAnswer) onAwardXp?.(20);
                              }}
                              className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] ${
                                active
                                  ? val === q.correctAnswer
                                    ? "border-[#c8f028] bg-[#c8f028]/15 text-white"
                                    : "border-rose-400 bg-rose-500/15 text-white"
                                  : "border-white/10 bg-[#121726] text-slate-200 hover:border-white/25"
                              }`}
                            >
                              <strong className="text-slate-400">
                                {String.fromCharCode(65 + oi)}.
                              </strong>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {isChecked && (
                      <div
                        className={`rounded-xl border p-2.5 text-[12px] flex items-start gap-2 ${
                          isRight
                            ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                            : "border-amber-400/40 bg-amber-500/10 text-amber-100"
                        }`}
                      >
                        {isRight ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
                        )}
                        <div>
                          <strong>
                            {isRight
                              ? "Correct! +20 XP"
                              : `Answer: ${
                                  q.options
                                    ? String.fromCharCode(65 + Number(q.correctAnswer || 0))
                                    : q.correctAnswer
                                }`}
                          </strong>{" "}
                          {q.solution}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Print button */}
        <div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-[#c8f028]/50 bg-transparent hover:bg-[#c8f028]/10 px-5 py-2.5 text-[13.5px] font-extrabold text-[#c8f028] transition-colors"
          >
            <Printer className="h-4 w-4" />
            Print 20 you haven&apos;t solved
          </button>
        </div>

        {/* Next Topic Card */}
        {nextTopic && (
          <button
            type="button"
            onClick={() => openTopic(nextTopic.id)}
            className="flex w-full items-center justify-between rounded-[22px] border border-white/10 bg-[#0d121d] hover:border-white/25 px-5 py-4 text-left transition-colors"
          >
            <span className="font-display text-[17px] font-extrabold text-white">
              {nextTopic.title}
            </span>
            <ArrowRight className="h-5 w-5 text-[#38bdf8]" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setScreen("subject")}
          className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-slate-300 hover:text-white"
        >
          <span>All {subject} topics</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // =========================================================================
  // SCREEN B: SUBJECT TOPICS BROWSER (Screenshots 143527, 143532)
  // =========================================================================
  if (screen === "subject") {
    return (
      <div className="mx-auto w-full max-w-xl space-y-5 px-3 sm:px-4 py-4 pb-28">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate?.("home")}
            className="hover:text-white"
          >
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <button
            type="button"
            onClick={() => setScreen("landing")}
            className="hover:text-white"
          >
            3D Visual Lab
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-200">{subject}</span>
        </div>

        <p className="text-[14px] text-slate-400 leading-relaxed">
          Every topic of {subject}: open its 3D picture, study one solved question, then solve all its PYQs.
        </p>

        {renderExamToggles(true)}

        {/* Search input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a topic: projectile, SN1, ellipse..."
            className="w-full rounded-[18px] border border-white/10 bg-[#0d121d] py-3.5 pl-11 pr-4 text-[14.5px] text-white placeholder:text-slate-500 focus:border-[#38bdf8]/60 focus:outline-none"
          />
        </div>

        {/* Grouped Chapter Cards */}
        <div className="space-y-4">
          {subjectGroups.map((group) => {
            const totalPyqs =
              exam === "main" ? group.pyqMainTotal : group.pyqAdvTotal;
            return (
              <div
                key={group.id}
                className="rounded-[24px] border border-white/10 bg-[#0b101b] p-5 space-y-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-[20px] font-extrabold text-[#38bdf8]">
                    {group.title}
                  </h2>
                  <span className="text-[12.5px] font-bold text-slate-400 shrink-0">
                    {totalPyqs} PYQs
                  </span>
                </div>

                <div className="divide-y divide-white/10">
                  {group.topics.map((t) => {
                    const count = exam === "main" ? t.pyqMain : t.pyqAdv;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTopic(t.id, t.subject)}
                        className="flex w-full items-center justify-between gap-3 py-3.5 text-left hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[15.5px] font-extrabold text-white leading-snug">
                            {t.title}
                          </div>
                          {exam === "advanced" && t.advSubtopics && (
                            <div className="text-[12px] text-slate-400 leading-snug">
                              {t.advSubtopics}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {t.isFreeFeatured ? (
                            <span className="rounded-full bg-[#c8f028] px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950">
                              Free
                            </span>
                          ) : (
                            <Sparkles className="h-3.5 w-3.5 text-slate-500" />
                          )}
                          <span className="font-mono-num text-[13.5px] font-bold text-slate-200 w-8 text-right">
                            {count}
                          </span>
                          <ArrowRight className="h-4 w-4 text-[#38bdf8]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN A: 3D VISUAL LAB LANDING (Screenshots 143446, 143454)
  // =========================================================================
  const landingCards: {
    subject: "Physics" | "Chemistry" | "Maths";
    topicCount: number;
    accentBtn: string;
    accentLink: string;
  }[] = [
    {
      subject: "Physics",
      topicCount: exam === "main" ? 97 : 79,
      accentBtn: "bg-[#38bdf8] text-slate-950",
      accentLink: "text-[#38bdf8]",
    },
    {
      subject: "Chemistry",
      topicCount: exam === "main" ? 97 : 80,
      accentBtn: "bg-[#34d399] text-slate-950",
      accentLink: "text-[#34d399]",
    },
    {
      subject: "Maths",
      topicCount: exam === "main" ? 84 : 76,
      accentBtn: "bg-[#a78bfa] text-slate-950",
      accentLink: "text-[#a78bfa]",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-xl space-y-6 px-3 sm:px-4 py-4 pb-28">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-slate-400">
        <button
          type="button"
          onClick={() => onNavigate?.("home")}
          className="hover:text-white"
        >
          Home
        </button>
        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
        <span>Learn</span>
        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
        <span className="text-slate-200">3D Visual Lab</span>
      </div>

      {/* Hero Title */}
      <div className="space-y-3">
        <h1 className="font-display text-[36px] sm:text-[42px] font-extrabold leading-[1.06] tracking-tight">
          <span className="text-white block">JEE 3D interactive</span>
          <span className="text-[#c8f028] block">visual lab</span>
        </h1>
        <p className="text-[15.5px] leading-[1.55] text-slate-400 max-w-md">
          Every topic of JEE, from zero: read it, see it move, study a solved question, then solve all its PYQs on the same page.
        </p>
      </div>

      {/* JEE Main / JEE Advanced Cards */}
      {renderExamToggles(false)}

      {/* Subject Visual Lab Cards */}
      <div className="space-y-5">
        {landingCards.map((card) => {
          const topList = LANDING_TOPICS_BY_SUBJECT[card.subject];
          return (
            <div
              key={card.subject}
              className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0b101b] shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              {/* Illustrated 3D Banner Header */}
              <button
                type="button"
                onClick={() => openSubject(card.subject)}
                className="relative flex w-full items-center justify-between px-5 py-8 text-left overflow-hidden"
              >
                <SubjectArtBackdrop subject={card.subject} />
                <div className="relative z-10 space-y-0.5">
                  <div
                    className={`font-display text-[30px] font-extrabold leading-tight ${
                      card.subject === "Physics"
                        ? "text-[#7dd3fc]"
                        : card.subject === "Chemistry"
                        ? "text-[#34d399]"
                        : "text-[#a78bfa]"
                    }`}
                  >
                    {card.subject}
                  </div>
                  <div className="text-[14px] font-bold text-slate-200">
                    {card.topicCount} topics
                  </div>
                </div>
                <span
                  className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full shadow-lg ${card.accentBtn}`}
                >
                  <ArrowRight className="h-5 w-5" />
                </span>
              </button>

              {/* Top 4 Topics List */}
              <div className="divide-y divide-white/10 px-5 pb-4">
                {topList.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openTopic(item.id, card.subject)}
                    className="flex w-full items-center justify-between gap-3 py-3.5 text-left hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="text-[15px] font-bold text-white leading-snug">
                      {item.title}
                    </span>
                    <span className="text-[13px] font-semibold text-slate-400 shrink-0">
                      {item.pyqs} PYQs
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => openSubject(card.subject)}
                  className={`inline-flex w-full items-center gap-1.5 pt-4 text-[14.5px] font-extrabold ${card.accentLink}`}
                >
                  <span>All {card.subject} topics</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 77 Reaction Mechanisms + Big Labs + 12-Card Gallery + FAQs */}
      <VisualBigLabsSection isHi={isHi} />
    </div>
  );
};
