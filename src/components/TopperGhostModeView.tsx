import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Ghost,
  RotateCcw,
  Timer,
  X,
} from "lucide-react";
import type { RouteId } from "../types";

type ExamTab = "main" | "advanced" | "chapter";
type GhostTierKey = "p97" | "p995" | "p999";

interface GhostTier {
  key: GhostTierKey;
  title: string;
  tag?: string;
  desc: string;
  paceLabel: string;
  curve: number[]; // cumulative answers at 0, 30, 60, 90, 120, 150, 180 min (or scaled)
  stroke: string;
  previewMin: number;
  previewYou: number;
  previewGhost: number;
  previewNote: string;
}

interface RaceQuestion {
  id: string;
  subject: "Chemistry" | "Physics" | "Maths";
  prompt: string;
  options: string[];
  correctIdx: number;
  ghostFinishSec: number; // Ghost completes all 6 by 4:22 (262s)
  note: string;
}

const GHOST_DATA: Record<
  ExamTab,
  {
    maxY: number;
    yTicks: number[];
    xTicks: string[];
    caption: string;
    tiers: GhostTier[];
  }
> = {
  main: {
    maxY: 70,
    yTicks: [0, 10, 20, 30, 40, 50, 60, 70],
    xTicks: ["Start", "1h", "2h", "3h"],
    caption: "Questions answered, JEE Main 28 Jan 2026, Shift 1. Calibrated paces.",
    tiers: [
      {
        key: "p999",
        title: "99.9%ile Topper Ghost",
        tag: "Test Series plan",
        desc: "63 answers, 232 of 300 marks. Easy ones by 34m, medium ones by 110m, hard ones by 151m.",
        paceLabel: "Calibrated 99.9%ile Pace",
        curve: [0, 19, 36, 48, 59, 63, 63],
        stroke: "#ffffff",
        previewMin: 48,
        previewYou: 19,
        previewGhost: 29,
        previewNote: "Ghost's second reading at 34m: the medium ones",
      },
      {
        key: "p995",
        title: "99.5%ile Topper Ghost",
        tag: "Test Series plan. One race is free",
        desc: "56 answers, 184 of 300 marks. Easy ones by 44m, medium ones by 144m, hard ones to the end.",
        paceLabel: "Calibrated 99.5%ile Pace",
        curve: [0, 16, 28, 38, 46, 54, 56],
        stroke: "#94a3b8",
        previewMin: 48,
        previewYou: 19,
        previewGhost: 23,
        previewNote: "Ghost's second reading at 43m: the medium ones",
      },
      {
        key: "p97",
        title: "97%ile Safe Pace",
        tag: "Test Series plan",
        desc: "44 answers, 126 of 300 marks. Easy ones by 52m, medium ones to the end.",
        paceLabel: "Calibrated 97%ile Pace",
        curve: [0, 12, 22, 29, 34, 40, 44],
        stroke: "#64748b",
        previewMin: 48,
        previewYou: 19,
        previewGhost: 18,
        previewNote: "Ghost switches to Physics at 52m after safe Chemistry picks",
      },
    ],
  },
  advanced: {
    maxY: 54,
    yTicks: [0, 10, 20, 30, 40, 50],
    xTicks: ["Start", "1h", "2h", "3h"],
    caption: "Questions answered, JEE Advanced Paper 1. Calibrated paces.",
    tiers: [
      {
        key: "p999",
        title: "99.9%ile Topper Ghost",
        tag: "Test Series plan",
        desc: "45 answers, strong partial-mark discipline. First pass by 58m, numericals to 160m.",
        paceLabel: "Calibrated 99.9%ile Pace",
        curve: [0, 12, 23, 33, 40, 44, 45],
        stroke: "#ffffff",
        previewMin: 60,
        previewYou: 16,
        previewGhost: 23,
        previewNote: "Ghost left 4 multi-correct traps for the final 25m",
      },
      {
        key: "p995",
        title: "99.5%ile Topper Ghost",
        tag: "Test Series plan. One race is free",
        desc: "38 answers, high accuracy on single-choice & matrix match. Hard ones filtered early.",
        paceLabel: "Calibrated 99.5%ile Pace",
        curve: [0, 9, 18, 26, 32, 36, 38],
        stroke: "#94a3b8",
        previewMin: 60,
        previewYou: 16,
        previewGhost: 18,
        previewNote: "Ghost's second pass started at 62m: numerical values",
      },
      {
        key: "p97",
        title: "97%ile Safe Pace",
        tag: "Test Series plan",
        desc: "29 answers, focused on guaranteed-marks questions and zero negative-mark slides.",
        paceLabel: "Calibrated 97%ile Pace",
        curve: [0, 7, 13, 19, 23, 27, 29],
        stroke: "#64748b",
        previewMin: 60,
        previewYou: 16,
        previewGhost: 13,
        previewNote: "Ghost holds steady accuracy over raw speed",
      },
    ],
  },
  chapter: {
    maxY: 30,
    yTicks: [0, 5, 10, 15, 20, 25, 30],
    xTicks: ["Start", "20m", "40m", "60m"],
    caption: "Questions answered, 60-minute Chapter Test. Calibrated paces.",
    tiers: [
      {
        key: "p999",
        title: "99.9%ile Topper Ghost",
        tag: "Test Series plan",
        desc: "27 of 30 answered in 60m. Easy pass done by 14m, full second check by 52m.",
        paceLabel: "Calibrated 99.9%ile Pace",
        curve: [0, 7, 14, 19, 23, 26, 27],
        stroke: "#ffffff",
        previewMin: 24,
        previewYou: 11,
        previewGhost: 16,
        previewNote: "Ghost already finished all easy ones by 14m",
      },
      {
        key: "p995",
        title: "99.5%ile Topper Ghost",
        tag: "Test Series plan. One race is free",
        desc: "23 of 30 answered in 60m. Strong mix of easy & medium PYQ patterns.",
        paceLabel: "Calibrated 99.5%ile Pace",
        curve: [0, 5, 11, 15, 19, 22, 23],
        stroke: "#94a3b8",
        previewMin: 24,
        previewYou: 11,
        previewGhost: 13,
        previewNote: "Ghost's second pass on medium numericals at 21m",
      },
      {
        key: "p97",
        title: "97%ile Safe Pace",
        tag: "Test Series plan",
        desc: "18 of 30 answered in 60m. Calm accuracy with smart skips on lengthy algebra.",
        paceLabel: "Calibrated 97%ile Pace",
        curve: [0, 4, 8, 11, 14, 16, 18],
        stroke: "#64748b",
        previewMin: 24,
        previewYou: 11,
        previewGhost: 9,
        previewNote: "Ghost skipped 2 lengthy calculations to protect accuracy",
      },
    ],
  },
};

const MINI_RACE_QS: RaceQuestion[] = [
  {
    id: "g1",
    subject: "Chemistry",
    prompt: "Which complex shows linkage isomerism?",
    options: ["[Co(NH₃)₅(NO₂)]Cl₂", "[Co(NH₃)₆]Cl₃", "[Cr(H₂O)₆]Cl₃", "K₄[Fe(CN)₆]"],
    correctIdx: 0,
    ghostFinishSec: 38,
    note: "NO₂⁻ is an ambidentate ligand (binds through N or O).",
  },
  {
    id: "g2",
    subject: "Chemistry",
    prompt: "Order of boiling points: CH₄, SiH₄, GeH₄, SnH₄ increases because:",
    options: [
      "H-bonding increases",
      "van der Waals forces increase",
      "Ionic character increases",
      "Bond energy decreases",
    ],
    correctIdx: 1,
    ghostFinishSec: 78,
    note: "Molar mass rises down Group 14, strengthening London dispersion forces.",
  },
  {
    id: "g3",
    subject: "Physics",
    prompt: "If kinetic energy of a body becomes 4×, its linear momentum becomes:",
    options: ["4×", "2×", "√2×", "8×"],
    correctIdx: 1,
    ghostFinishSec: 122,
    note: "p = √(2mK), so √4 = 2×.",
  },
  {
    id: "g4",
    subject: "Physics",
    prompt: "In Young's double-slit experiment, if slit separation d is halved, fringe width β:",
    options: ["Halves", "Doubles", "Becomes 4×", "Stays same"],
    correctIdx: 1,
    ghostFinishSec: 168,
    note: "β = λD / d, so β ∝ 1/d → doubles.",
  },
  {
    id: "g5",
    subject: "Maths",
    prompt: "The value of lim (x→0) [sin(3x) / x] is:",
    options: ["0", "1/3", "1", "3"],
    correctIdx: 3,
    ghostFinishSec: 216,
    note: "Multiply & divide by 3: 3 · lim sin(3x)/(3x) = 3.",
  },
  {
    id: "g6",
    subject: "Maths",
    prompt: "The number of solutions of |x − 2| = 5 is:",
    options: ["0", "1", "2", "3"],
    correctIdx: 2,
    ghostFinishSec: 262, // 4:22 total
    note: "x − 2 = ±5 gives x = 7 and x = −3 (two solutions).",
  },
];

const RECENT_PAPERS: Array<{ label: string; route: RouteId }> = [
  { label: "JEE Main 08 Apr 2026, Shift 2", route: "pyq-papers" },
  { label: "JEE Main 06 Apr 2026, Shift 2", route: "pyq-papers" },
  { label: "JEE Main 06 Apr 2026, Shift 1", route: "pyq-papers" },
  { label: "JEE Main 05 Apr 2026, Shift 2", route: "pyq-papers" },
];

const FAQ_ITEMS = [
  {
    q: "Is the ghost a real student?",
    a: "No single student, ever. On a paper with 15 or more attempts, the pace is the middle of verified real sittings in that marks band with no names attached. On every other paper it is a calibrated simulation.",
  },
  {
    q: "Can I race a ghost without changing the test screen?",
    a: "Yes. Inside a paper it shows up only as one thin status line: your answers vs the ghost's right now, and whether you are ahead or behind.",
  },
  {
    q: "Why do higher percentile ghosts move faster in the first hour?",
    a: "Toppers scan aggressively on their first reading — picking easy 4-markers in under 60 seconds and parking tough traps for round two or three instead of stalling early.",
  },
  {
    q: "Does the 5-minute mini race affect my stats?",
    a: "No. It runs cleanly right here with no login so you can feel what racing a 4:22 ghost pace feels like before jumping into a full 3-hour paper.",
  },
];

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export const TopperGhostModeView: React.FC<{
  isHi?: boolean;
  onNavigate?: (route: RouteId) => void;
}> = ({ onNavigate }) => {
  const [tab, setTab] = useState<ExamTab>("main");
  const [selectedTier, setSelectedTier] = useState<GhostTierKey>("p995");
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Live 5-min mini-race state
  const [raceActive, setRaceActive] = useState(false);
  const [raceDone, setRaceDone] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [raceIdx, setRaceIdx] = useState(0);
  const [raceAnswers, setRaceAnswers] = useState<Record<number, number>>({});
  const [pullAwayAt, setPullAwayAt] = useState<number | null>(null);

  const papersRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<HTMLDivElement | null>(null);
  const raceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!raceActive || raceDone) return;
    const t = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= 300) {
          setRaceDone(true);
          setRaceActive(false);
          return 300;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [raceActive, raceDone]);

  const ghostDoneNow = useMemo(
    () => MINI_RACE_QS.filter((q) => elapsedSec >= q.ghostFinishSec).length,
    [elapsedSec]
  );
  const youDoneNow = Object.keys(raceAnswers).length;

  useEffect(() => {
    if (raceActive && pullAwayAt === null && ghostDoneNow - youDoneNow >= 2) {
      setPullAwayAt(elapsedSec);
    }
  }, [raceActive, ghostDoneNow, youDoneNow, elapsedSec, pullAwayAt]);

  const startRace = () => {
    setRaceAnswers({});
    setRaceIdx(0);
    setElapsedSec(0);
    setPullAwayAt(null);
    setRaceDone(false);
    setRaceActive(true);
    raceRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handlePickOption = (optIdx: number) => {
    if (raceAnswers[raceIdx] !== undefined || raceDone) return;
    const nextAnswers = { ...raceAnswers, [raceIdx]: optIdx };
    setRaceAnswers(nextAnswers);
    if (Object.keys(nextAnswers).length >= MINI_RACE_QS.length) {
      setRaceDone(true);
      setRaceActive(false);
    } else if (raceIdx < MINI_RACE_QS.length - 1) {
      window.setTimeout(() => {
        setRaceIdx((i) => Math.min(MINI_RACE_QS.length - 1, i + 1));
      }, 280);
    }
  };

  const raceScore = useMemo(() => {
    let score = 0;
    let right = 0;
    let wrong = 0;
    MINI_RACE_QS.forEach((q, idx) => {
      if (raceAnswers[idx] === undefined) return;
      if (raceAnswers[idx] === q.correctIdx) {
        score += 4;
        right += 1;
      } else {
        score -= 1;
        wrong += 1;
      }
    });
    return { score, right, wrong };
  }, [raceAnswers]);

  const tabData = GHOST_DATA[tab];
  const activeTier =
    tabData.tiers.find((t) => t.key === selectedTier) ?? tabData.tiers[1];

  // SVG Chart geometry
  const W = 360;
  const H = 210;
  const padL = 28;
  const padR = 54;
  const padT = 16;
  const padB = 26;
  const cW = W - padL - padR;
  const cH = H - padT - padB;
  const xOf = (idx: number) => padL + (idx / 6) * cW;
  const yOf = (val: number) => padT + ((tabData.maxY - val) / tabData.maxY) * cH;

  const makePath = (pts: number[]) =>
    pts
      .map((v, i) => `${i === 0 ? "M" : "L"} ${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`)
      .join(" ");

  const gap = activeTier.previewYou - activeTier.previewGhost;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 pb-16 pt-4 text-slate-100">
      {/* Breadcrumb + Hero */}
      <section className="space-y-4">
        <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate?.("home")}
            className="hover:text-white transition"
          >
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <button
            type="button"
            onClick={() => onNavigate?.("pyq-papers")}
            className="hover:text-white transition"
          >
            PYQ Papers
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-200">Topper Ghost Mode</span>
        </nav>

        <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl">
          Race a topper&apos;s <span className="text-slate-400">ghost</span> through
          any JEE paper or chapter test
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Open a past paper or a test and a second pace runs beside yours: how many
          questions it has done, when it changes subject, what it leaves for later.
          At the end you see the minute it pulled away.
        </p>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => papersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c8ff00] px-6 py-3 text-sm font-extrabold text-[#0b1019] shadow-lg shadow-[#c8ff00]/20 transition hover:bg-[#d6ff3d] active:scale-[0.98]"
          >
            Pick a paper to race
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("chapter");
              chartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-700 bg-[#0f1520] px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Pick a chapter test
          </button>
        </div>
      </section>

      {/* 5-min Interactive Ghost Mini-Race Card */}
      <section
        ref={raceRef}
        className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0c1119] p-5 shadow-2xl sm:p-6"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px)",
          backgroundSize: "52px 100%",
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
          <span className="inline-flex items-center gap-2">
            <Ghost className="h-4 w-4 text-slate-300" />
            5 minutes · 6 questions · no login
          </span>
          {(raceActive || raceDone) && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#c8ff00]">
              <Timer className="h-3.5 w-3.5" />
              {fmtClock(elapsedSec)} / 5:00
            </span>
          )}
        </div>

        {!raceActive && !raceDone ? (
          <div className="space-y-4 py-6 text-center">
            <div className="mx-auto h-[2px] w-20 rounded-full bg-slate-600/70" />
            <h2 className="mx-auto max-w-md font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Six short questions. The ghost does them in 4:22.
            </h2>
            <p className="mx-auto max-w-sm text-sm text-slate-400">
              Two each from Chemistry, Physics and Maths. +4 / −1, like the real paper.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={startRace}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c8ff00] px-7 py-3 text-sm font-extrabold text-[#0b1019] shadow-lg shadow-[#c8ff00]/20 transition hover:bg-[#d6ff3d] active:scale-[0.98]"
              >
                Start the race
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-3 h-[2px] w-24 rounded-full bg-[#c8ff00]/80" />
          </div>
        ) : raceDone ? (
          <div className="space-y-4 py-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#c8ff00]/15 text-[#c8ff00]">
              <Ghost className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white">
              {elapsedSec <= 262 && raceScore.score >= 16
                ? "You beat the 4:22 ghost!"
                : "Race finished"}
            </h3>
            <div className="mx-auto grid max-w-md grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl border border-slate-800 bg-[#121924] p-3">
                <div className="text-[11px] text-slate-400">Your score</div>
                <div className="font-display text-xl font-extrabold text-[#c8ff00]">
                  {raceScore.score} / 24
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#121924] p-3">
                <div className="text-[11px] text-slate-400">Your time</div>
                <div className="font-display text-xl font-extrabold text-white">
                  {fmtClock(elapsedSec)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#121924] p-3">
                <div className="text-[11px] text-slate-400">Ghost time</div>
                <div className="font-display text-xl font-extrabold text-slate-300">
                  4:22
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              {raceScore.right} right · {raceScore.wrong} wrong ·{" "}
              {pullAwayAt !== null
                ? `Ghost pulled 2 ahead at ${fmtClock(pullAwayAt)}.`
                : "You stayed right with the ghost the whole way!"}
            </p>
            <button
              type="button"
              onClick={startRace}
              className="inline-flex items-center gap-2 rounded-full bg-[#c8ff00] px-6 py-2.5 text-xs font-extrabold text-[#0b1019] hover:bg-[#d6ff3d]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Race again
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Live one-thin-line bar */}
            <div className="rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-slate-800 shadow">
              {fmtClock(elapsedSec)} · You:{" "}
              <span className="font-bold text-emerald-700">{youDoneNow}</span> answered{" "}
              <span
                className={`font-bold ${
                  youDoneNow - ghostDoneNow < 0 ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                (
                {youDoneNow - ghostDoneNow === 0
                  ? "level"
                  : youDoneNow - ghostDoneNow > 0
                  ? `${youDoneNow - ghostDoneNow} ahead`
                  : `${ghostDoneNow - youDoneNow} behind`}
                )
              </span>{" "}
              | Ghost: <span className="font-bold text-slate-950">{ghostDoneNow}</span> / 6
            </div>

            {/* Dual progress bars */}
            <div className="space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-[#c8ff00] transition-all duration-300"
                  style={{ width: `${(youDoneNow / MINI_RACE_QS.length) * 100}%` }}
                />
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-slate-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, (elapsedSec / 262) * 100)}%` }}
                />
              </div>
            </div>

            {/* Active Question */}
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#121925]/90 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#c8ff00]">
                  Q{raceIdx + 1} / 6 · {MINI_RACE_QS[raceIdx].subject}
                </span>
                <span className="text-slate-400">
                  Ghost finishes Q{raceIdx + 1} at{" "}
                  {fmtClock(MINI_RACE_QS[raceIdx].ghostFinishSec)}
                </span>
              </div>
              <p className="text-sm font-bold leading-snug text-white sm:text-base">
                {MINI_RACE_QS[raceIdx].prompt}
              </p>
              <div className="grid gap-2">
                {MINI_RACE_QS[raceIdx].options.map((opt, idx) => {
                  const chosen = raceAnswers[raceIdx] === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handlePickOption(idx)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                        chosen
                          ? "border-[#c8ff00] bg-[#c8ff00]/15 text-white"
                          : "border-slate-700/80 bg-[#0d121c] text-slate-200 hover:border-slate-500"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex gap-1.5">
                {MINI_RACE_QS.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setRaceIdx(idx)}
                    className={`h-7 w-7 rounded-lg font-bold transition ${
                      idx === raceIdx
                        ? "bg-[#c8ff00] text-[#0b1019]"
                        : raceAnswers[idx] !== undefined
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setRaceActive(false);
                  setRaceDone(true);
                }}
                className="font-semibold text-slate-400 underline underline-offset-2 hover:text-white"
              >
                Finish early
              </button>
            </div>
          </div>
        )}
      </section>

      {/* One Thin Line Preview */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
          One thin line in the exam. Nothing else changes.
        </h2>

        <div className="rounded-2xl bg-white px-4 py-3.5 text-sm font-medium leading-relaxed text-slate-900 shadow-lg">
          Min {activeTier.previewMin} · You:{" "}
          <span className="font-extrabold text-emerald-700">{activeTier.previewYou}</span>{" "}
          answered{" "}
          <span
            className={`font-extrabold ${gap < 0 ? "text-amber-600" : "text-emerald-700"}`}
          >
            ({gap === 0 ? "level" : gap < 0 ? `${Math.abs(gap)} behind` : `${gap} ahead`})
          </span>{" "}
          <span className="text-slate-400">|</span>{" "}
          {activeTier.key === "p999"
            ? "99.9%ile"
            : activeTier.key === "p995"
            ? "99.5%ile"
            : "97%ile"}{" "}
          Ghost: <span className="font-extrabold text-slate-950">{activeTier.previewGhost}</span>{" "}
          answered · {activeTier.previewNote}
        </div>

        <div className="space-y-1 border-b border-slate-800 pb-5">
          <div className="text-base font-extrabold text-white">The gap</div>
          <p className="text-sm leading-relaxed text-slate-400">
            Your answers against the ghost&apos;s, this minute. Behind or ahead, you know
            early enough to do something.
          </p>
        </div>
      </section>

      {/* Pace Comparison Chart & 3 Tiers */}
      <section ref={chartRef} className="space-y-5">
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-extrabold text-white">
            Pick your ghost pace
          </h2>
          <div className="inline-flex rounded-full border border-slate-800 bg-[#0d121c] p-1">
            {(
              [
                { id: "main" as ExamTab, label: "JEE Main" },
                { id: "advanced" as ExamTab, label: "JEE Advanced" },
                { id: "chapter" as ExamTab, label: "Chapter test" },
              ]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  tab === t.id
                    ? "bg-white text-[#0b1019] shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Chart */}
        <div className="space-y-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Topper ghost pace curves"
          >
            {tabData.yTicks.map((val) => (
              <g key={val}>
                <line
                  x1={padL}
                  y1={yOf(val)}
                  x2={W - padR}
                  y2={yOf(val)}
                  stroke="rgba(148,163,184,0.14)"
                />
                <text
                  x={padL - 7}
                  y={yOf(val) + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                >
                  {val}
                </text>
              </g>
            ))}

            {tabData.xTicks.map((lbl, idx) => (
              <text
                key={lbl}
                x={xOf(idx * 2)}
                y={H - 6}
                textAnchor={idx === 0 ? "start" : idx === 3 ? "end" : "middle"}
                className="fill-slate-400 text-[10px]"
              >
                {lbl}
              </text>
            ))}

            {tabData.tiers.map((tier) => {
              const isSelected = tier.key === selectedTier;
              const endY = yOf(tier.curve[tier.curve.length - 1]);
              const label =
                tier.key === "p999"
                  ? "99.9%ile"
                  : tier.key === "p995"
                  ? "99.5%ile"
                  : "97%ile";
              return (
                <g
                  key={tier.key}
                  className="cursor-pointer"
                  onClick={() => setSelectedTier(tier.key)}
                >
                  <path
                    d={makePath(tier.curve)}
                    fill="none"
                    stroke={isSelected ? "#c8ff00" : tier.stroke}
                    strokeWidth={isSelected ? 3 : 2.2}
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                  <text
                    x={W - padR + 6}
                    y={endY + 3.5}
                    className={`text-[11px] font-bold ${
                      isSelected ? "fill-[#c8ff00]" : "fill-slate-200"
                    }`}
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-xs leading-relaxed text-slate-400">{tabData.caption}</p>
        </div>

        {/* 3 Tier Cards */}
        <div className="divide-y divide-slate-800 border-y border-slate-800">
          {tabData.tiers.map((tier) => {
            const isSel = tier.key === selectedTier;
            return (
              <button
                key={tier.key}
                type="button"
                onClick={() => setSelectedTier(tier.key)}
                className={`block w-full py-4 text-left transition px-2 -mx-2 rounded-xl ${
                  isSel ? "bg-white/[0.035]" : "hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span
                    className={`font-display text-lg font-extrabold ${
                      isSel ? "text-[#c8ff00]" : "text-white"
                    }`}
                  >
                    {tier.title}
                  </span>
                  {tier.tag && (
                    <span className="text-xs font-medium text-slate-400">{tier.tag}</span>
                  )}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{tier.desc}</p>
                <div className="mt-1 text-xs font-medium text-slate-500">
                  {tier.paceLabel}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.("test-series")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c8ff00]/65 bg-transparent px-6 py-3.5 text-sm font-bold text-[#c8ff00] transition hover:bg-[#c8ff00]/10"
        >
          Open every ghost with the Test Series
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Where a pace comes from */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-extrabold text-white">
          Where a pace comes from
        </h2>

        <div className="space-y-2">
          <h3 className="text-base font-extrabold text-white">Verified Topper Cohort</h3>
          <p className="text-sm leading-relaxed text-slate-400">
            The middle of real padho Learn Pro attempts that reached those marks on that
            paper, once it has 15 attempts or more. No names, and never fewer than five
            students behind a number. A real pace that would put a higher ghost behind a
            lower one is left out. So far 19 papers have one.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-extrabold text-white">Calibrated Pace</h3>
          <p className="text-sm leading-relaxed text-slate-400">
            Every other paper. We work out how long each of its questions takes and how
            hard it is, then play the paper 240 times the way a JEE aspirant does:
            strongest subject first, a fast first reading for the easy ones, a second for
            the medium ones, a third for the hard ones. The average sitting lands on that
            year&apos;s marks for 97, 99.5 or 99.9 percentile. It is a calculation, and the
            line says so.
          </p>
        </div>

        <div className="space-y-1 border-t border-slate-800 pt-4">
          <p className="text-sm leading-relaxed text-slate-400">
            Each ghost has its own way of working. The 97%ile one is slower, gets stuck
            more often and marks more wrong answers. The 99.9%ile one is quick to skip
            traps early and protects accuracy.
          </p>
          <div className="pt-3">
            <h3 className="text-base font-extrabold text-white">On a chapter test</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              Its pace ends on the marks that your result page would read as 97, 99.5 or
              99.9 percentile.
            </p>
          </div>
        </div>
      </section>

      {/* Start with a recent paper */}
      <section ref={papersRef} className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-white">
          Start with a recent paper
        </h2>

        <div className="divide-y divide-slate-800 border-y border-slate-800">
          {RECENT_PAPERS.map((paper) => (
            <button
              key={paper.label}
              type="button"
              onClick={() => onNavigate?.(paper.route)}
              className="flex w-full items-center justify-between py-4 text-left text-sm font-bold text-slate-100 transition hover:text-[#c8ff00] sm:text-base"
            >
              <span>{paper.label}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-1 text-sm font-bold text-[#c8ff00]">
          <button
            type="button"
            onClick={() => onNavigate?.("test-series-main")}
            className="hover:underline underline-offset-4"
          >
            All JEE Main papers
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.("test-series-advanced")}
            className="hover:underline underline-offset-4"
          >
            All JEE Advanced papers
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.("chapter-pyqs")}
            className="hover:underline underline-offset-4"
          >
            All chapter tests
          </button>
        </div>
      </section>

      {/* Questions FAQ */}
      <section className="space-y-4 pt-2">
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c8ff00]">
            QUESTIONS
          </div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Questions students ask
          </h2>
        </div>

        <div className="divide-y divide-slate-800 border-y border-slate-800">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 py-4 text-left"
                >
                  <span className="text-sm font-bold text-white sm:text-[15px]">
                    {item.q}
                  </span>
                  <span
                    className={`shrink-0 text-[#c8ff00] transition-transform ${
                      open ? "rotate-0" : "rotate-45"
                    }`}
                  >
                    <X className="h-4 w-4 stroke-[2.5]" />
                  </span>
                </button>
                {open && (
                  <p className="pb-4 text-sm leading-relaxed text-slate-400">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
