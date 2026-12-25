import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Info,
  Languages,
  Link2,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  ADVANCED_ANALYSIS,
  getChapterDetailAnalytics,
  JAN_APR_COMPARISON,
  PREDICTOR_FAQS,
  PRIORITY_TIERS,
  PYQ_CHAPTER_STATS,
  RISING_FALLING_LISTS,
  SUBJECT_SUMMARY_NUMBERS,
  SUBJECT_WISE_DETAILS,
  TOTAL_SUMMARY,
  type AnalysisSubject,
  type AnalysisTrend,
  type DonutSlice,
  type PriorityTier,
  type YearWindow,
} from "../data/pyqAnalysisData";

type ExamMode = "picker" | "main" | "advanced";
type MainTab = "subject" | "chapter" | "priority" | "predictor";

interface PyqAnalysisViewProps {
  initialIsHi?: boolean;
  onToggleLanguage?: () => void;
}

function TrendBadge({ trend }: { trend: AnalysisTrend }) {
  if (trend === "Rising") {
    return (
      <span className="inline-flex items-center gap-0.5 text-[#d4ff00] font-semibold">
        <TrendingUp className="h-3.5 w-3.5" />
        Rising
      </span>
    );
  }
  if (trend === "Falling") {
    return (
      <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
        <TrendingDown className="h-3.5 w-3.5" />
        Falling
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-slate-300 font-medium">
      → Steady
    </span>
  );
}

function DonutChart({
  slices,
  centerValue,
}: {
  slices: DonutSlice[];
  centerValue: string;
}) {
  const size = 210;
  const stroke = 30;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const total = Math.max(1, slices.reduce((acc, s) => acc + s.count, 0));

  let offset = 0;
  return (
    <div className="relative mx-auto flex h-[210px] w-[210px] items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        {slices.map((s) => {
          const frac = s.count / total;
          const dash = Math.max(0, frac * circ);
          const curOffset = offset;
          offset += dash;
          return (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-curOffset}
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="font-display text-3xl font-extrabold text-white tabular-nums">
          {centerValue}
        </span>
      </div>
    </div>
  );
}

export const PyqAnalysisView: React.FC<PyqAnalysisViewProps> = ({
  initialIsHi = false,
}) => {
  const [isHi, setIsHi] = useState(initialIsHi);
  const [exam, setExam] = useState<ExamMode>("picker");
  const [mainTab, setMainTab] = useState<MainTab>("priority");
  const [yearWindow, setYearWindow] = useState<YearWindow>("2024-26");
  const [subjectFilter, setSubjectFilter] = useState<"All" | AnalysisSubject>("All");
  const [openInfo, setOpenInfo] = useState(false);
  const [openTiers, setOpenTiers] = useState<Record<PriorityTier, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
  });
  const [chapterQuery, setChapterQuery] = useState("");
  const [chapterSort, setChapterSort] = useState<"weight" | "easy" | "total">("weight");
  const [predictorYear, setPredictorYear] = useState<2027 | 2028>(2027);
  const [shareToast, setShareToast] = useState(false);
  const [openDiffInfo, setOpenDiffInfo] = useState(false);
  const [mostAskedQuery, setMostAskedQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedChapter, setSelectedChapter] = useState("d and f Block Elements");
  const [openChapDiffInfo, setOpenChapDiffInfo] = useState(false);

  const physicsRef = useRef<HTMLDivElement>(null);
  const chemRef = useRef<HTMLDivElement>(null);
  const mathsRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const handleShare = async () => {
    const text = `JEE Main & Advanced PYQ Analysis (2019–2026) & 2027/2028 Predictor — 14,315 PYQs analysed on padho Learn Pro.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "PYQ Analysis", text });
        return;
      }
    } catch {
      // fall back to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setShareToast(true);
    window.setTimeout(() => setShareToast(false), 1800);
  };

  const toggleTier = (tier: PriorityTier) => {
    setOpenTiers((prev) => ({ ...prev, [tier]: !prev[tier] }));
  };

  const maxPerPaperInWindow = useMemo(() => {
    return Math.max(
      1,
      ...PYQ_CHAPTER_STATS.map((c) => c.perPaper[yearWindow])
    );
  }, [yearWindow]);

  const top5BySubject = useMemo(() => {
    const getTop = (sub: AnalysisSubject) =>
      PYQ_CHAPTER_STATS.filter((c) => c.subject === sub)
        .sort((a, b) => b.perPaper[yearWindow] - a.perPaper[yearWindow])
        .slice(0, 5);
    return {
      Physics: getTop("Physics"),
      Chemistry: getTop("Chemistry"),
      Mathematics: getTop("Mathematics"),
    };
  }, [yearWindow]);

  const filteredChaptersForTab = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    return PYQ_CHAPTER_STATS.filter((c) => {
      if (subjectFilter !== "All" && c.subject !== subjectFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.subject.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (chapterSort === "easy") return b.easyPct - a.easyPct;
      if (chapterSort === "total") return b.totalPyqs[yearWindow] - a.totalPyqs[yearWindow];
      return b.perPaper[yearWindow] - a.perPaper[yearWindow];
    });
  }, [chapterQuery, subjectFilter, chapterSort, yearWindow]);

  const scrollToRef = (ref: React.RefObject<HTMLDivElement | null>) => {
    setExam("main");
    window.setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  // ================= 1. EXAM PICKER SCREEN =================
  if (exam === "picker") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-5 sm:px-6 pb-24">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            PYQ Analysis &amp;{" "}
            <span className="text-[#d4ff00]">2027 / 2028</span> Predictor
          </h1>
          <p className="mt-2 text-[15px] text-slate-400">
            {isHi
              ? "चैप्टर वेटेज, ट्रेंड्स और 2027 / 2028 प्रेडिक्टर। परीक्षा चुनें।"
              : "Chapter weightage, trends and the 2027 / 2028 predictor. Pick the exam."}
          </p>
        </div>

        {/* JEE Main Glowing Card */}
        <button
          onClick={() => {
            setExam("main");
            setMainTab("priority");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="group relative w-full overflow-hidden rounded-[28px] border border-[#d4ff00]/35 p-6 text-left transition-all hover:border-[#d4ff00]/70"
          style={{
            background:
              "radial-gradient(ellipse 65% 58% at 22% 18%, rgba(200,245,0,0.22), rgba(10,16,22,0.96) 70%)",
          }}
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-[22px] bg-gradient-to-br from-[#ecff5e] via-[#d4ff00] to-[#99be00] text-[#0b1100] shadow-[0_12px_36px_rgba(212,255,0,0.45)] transition-transform group-hover:-translate-y-0.5">
                <BarChart3 className="h-10 w-10 stroke-[2.4]" />
              </div>
              <div className="mt-3 h-2 w-16 rounded-full bg-[#d4ff00]/25 blur-[2px]" />
            </div>
            <span className="rounded-full bg-[#d4ff00] px-3.5 py-1 text-xs font-extrabold text-[#0a0f00]">
              Live
            </span>
          </div>

          <h2 className="mt-6 font-display text-3xl font-extrabold text-[#d4ff00] tracking-tight">
            JEE Main
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-300">
            {isHi
              ? "14,315 PYQs से चैप्टर वेटेज, साल-वार ट्रेंड्स और 2027 / 2028 प्रेडिक्टर।"
              : "Chapter weightage, year-wise trends and the 2027 / 2028 predictor from 14,315 PYQs."}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {["Weightage", "Trends", "2027/2028 predictor", "Free"].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs font-semibold text-slate-100"
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="mt-6 inline-flex items-center gap-2 text-[15px] font-bold text-[#d4ff00]">
            <span>Open JEE Main analysis</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </button>

        {/* JEE Advanced Glowing Card */}
        <button
          onClick={() => {
            setExam("advanced");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="group relative w-full overflow-hidden rounded-[28px] border border-sky-400/35 p-6 text-left transition-all hover:border-sky-400/70"
          style={{
            background:
              "radial-gradient(ellipse 65% 58% at 22% 18%, rgba(56,189,248,0.22), rgba(8,14,22,0.96) 70%)",
          }}
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-[22px] bg-gradient-to-br from-[#9ae1ff] via-[#38bdf8] to-[#0284c7] text-[#05111a] shadow-[0_12px_36px_rgba(56,189,248,0.42)] transition-transform group-hover:-translate-y-0.5">
                <GraduationCap className="h-10 w-10 stroke-[2.2]" />
              </div>
              <div className="mt-3 h-2 w-16 rounded-full bg-sky-400/25 blur-[2px]" />
            </div>
            <span className="rounded-full bg-sky-400 px-3.5 py-1 text-xs font-extrabold text-[#04111a]">
              Live
            </span>
          </div>

          <h2 className="mt-6 font-display text-3xl font-extrabold text-sky-400 tracking-tight">
            JEE Advanced
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-300">
            {isHi
              ? "2007 से प्रश्नों के प्रकार, चैप्टर ट्रेंड्स और 2027 / 2028 पेपर का पैटर्न।"
              : "Question types since 2007, chapter trends and the shape of the 2027 / 2028 paper."}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {["Since 2007", "Question types", "2027/2028 paper"].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs font-semibold text-slate-100"
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="mt-6 inline-flex items-center gap-2 text-[15px] font-bold text-sky-400">
            <span>Open JEE Advanced analysis</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </button>
      </div>
    );
  }

  // ================= 2. JEE ADVANCED ANALYSIS =================
  if (exam === "advanced") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-24">
        <button
          onClick={() => setExam("picker")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All exams</span>
        </button>

        <div>
          <div className="text-xs font-bold text-sky-400 uppercase tracking-wider">
            Learn / PYQ Analysis / JEE Advanced
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
            JEE Advanced Analysis{" "}
            <span className="text-sky-400">2007–2026 &amp; 2027/2028</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {ADVANCED_ANALYSIS.totalYears} years · {ADVANCED_ANALYSIS.totalPapers} papers ·{" "}
            {ADVANCED_ANALYSIS.paperStructure}
          </p>
        </div>

        <div className="rounded-3xl border border-sky-400/20 bg-[#0c131e] p-5 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            Question Type Mix (2007–2026)
          </h2>
          <div className="space-y-3">
            {ADVANCED_ANALYSIS.questionTypes.map((qt) => (
              <div key={qt.type} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-200">{qt.type}</span>
                  <span className="font-bold text-white tabular-nums">{qt.sharePct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${qt.color}`}
                    style={{ width: `${qt.sharePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["Physics", "Chemistry", "Mathematics"] as AnalysisSubject[]).map((sub) => (
            <div
              key={sub}
              className="rounded-3xl border border-slate-800 bg-[#0c131e] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3
                  className={`font-display text-lg font-bold ${
                    sub === "Physics"
                      ? "text-sky-400"
                      : sub === "Chemistry"
                      ? "text-rose-400"
                      : "text-emerald-400"
                  }`}
                >
                  {sub}
                </h3>
                <span className="text-[11px] text-slate-400">Qs / year</span>
              </div>
              <div className="divide-y divide-slate-800/80">
                {ADVANCED_ANALYSIS.topChaptersBySubject[sub].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between py-2.5 text-sm gap-2"
                  >
                    <span className="text-slate-200 leading-snug">{row.name}</span>
                    <span className="font-bold text-white tabular-nums shrink-0">
                      {row.avgPerYear.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-sky-400/25 bg-sky-500/[0.06] p-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
            2027 &amp; 2028 Paper Shape Forecast
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            Expect <strong>Paper 1 (54 Qs, 180 min)</strong> and{" "}
            <strong>Paper 2 (54 Qs, 180 min)</strong> with heavy emphasis on
            multi-concept <strong>Multiple Correct</strong> and{" "}
            <strong>Numerical</strong> questions. Prioritise partial-marking accuracy
            and mixed chapters (Electrostatics + Mechanics, Organic Multi-step,
            Integration + Differential Equations).
          </p>
        </div>

        <button
          onClick={() => setExam("main")}
          className="inline-flex items-center gap-2 rounded-full bg-[#d4ff00] px-5 py-2.5 text-sm font-extrabold text-[#0a0f00]"
        >
          <span>Switch to JEE Main Analysis</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // ================= 3. JEE MAIN PYQ ANALYSIS =================
  const yearLabel: Record<YearWindow, string> = {
    "2024-26": "2024–26 · new syllabus",
    "2022-26": "2022–26 · last 5 years",
    "2019-26": "2019–26 · all years",
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-24">
      {/* Top Row: Back + Language toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => setExam("picker")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Learn / PYQ Analysis</span>
        </button>
        <button
          onClick={() => setIsHi((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#0d1420] px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          <Languages className="h-3.5 w-3.5 text-slate-300" />
          <span>{isHi ? "Read in English" : "यह पेज हिंदी में पढ़ें"}</span>
        </button>
      </div>

      {/* Hero Headline */}
      <div className="space-y-3">
        <h1 className="font-display text-3xl sm:text-[38px] font-bold leading-[1.12] tracking-tight text-white flex flex-wrap items-center gap-x-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4ff00]/15 border border-[#d4ff00]/40 text-[#d4ff00]">
            <BarChart3 className="h-6 w-6" />
          </span>
          <span>
            JEE Main PYQ Analysis 2019–2026 &amp;{" "}
            <span className="text-[#d4ff00]">2027/2028 Chapter Wise Weightage</span>
          </span>
        </h1>
        <p className="text-[15px] text-slate-400">
          {isHi
            ? "14,315 प्रश्न, 2019–2026: क्या पूछा जाता है, और 2027 व 2028 में क्या उम्मीद करें।"
            : "14,315 questions, 2019–2026: what gets asked, and what to expect in 2027 & 2028."}
        </p>

        {/* Quick Jump Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => {
              setMainTab("priority");
              scrollToRef(summaryRef);
            }}
            className="rounded-full border border-sky-500/60 bg-sky-500/10 px-4 py-1.5 text-xs font-bold text-sky-300 hover:bg-sky-500/20"
          >
            JEE Main PYQ Analysis
          </button>
          <button
            onClick={() => setMainTab("predictor")}
            className="rounded-full border border-slate-700 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            JEE Main 2027/2028 Paper Predictor
          </button>
          <button
            onClick={() => scrollToRef(physicsRef)}
            className="rounded-full border border-slate-700 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            JEE Main Physics Weightage
          </button>
          <button
            onClick={() => scrollToRef(chemRef)}
            className="rounded-full border border-slate-700 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            JEE Main Chemistry Weightage
          </button>
          <button
            onClick={() => scrollToRef(mathsRef)}
            className="rounded-full border border-slate-700 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            JEE Main Maths Weightage
          </button>
          <button
            onClick={() => setExam("advanced")}
            className="rounded-full border border-slate-700 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-400/60 hover:text-sky-300"
          >
            JEE Advanced PYQ Analysis
          </button>
        </div>
      </div>

      {/* Sticky 2x2 Tab Switcher */}
      <div className="sticky top-0 z-20 -mx-4 px-4 py-2.5 bg-[#070b12]/95 backdrop-blur-md border-y border-slate-800/70">
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: "subject" as const, label: "Subject-wise" },
              { id: "chapter" as const, label: "Chapter-wise" },
              { id: "priority" as const, label: "Priority chapters" },
              { id: "predictor" as const, label: "2027/2028 Predictor" },
            ]
          ).map((t) => {
            const active = mainTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setMainTab(t.id)}
                className={`rounded-full px-4 py-2.5 text-sm font-bold transition-all ${
                  active
                    ? "bg-[#d4ff00] text-[#0a0f00] shadow-[0_4px_20px_rgba(212,255,0,0.2)]"
                    : "bg-[#111824] text-slate-200 hover:bg-[#182233]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Shared YEARS + SUBJECT + SHARE filter bar */}
      <div className="space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          YEARS
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-2 flex flex-wrap gap-1.5">
          {(["2024-26", "2022-26", "2019-26"] as YearWindow[]).map((yw) => {
            const active = yearWindow === yw;
            return (
              <button
                key={yw}
                onClick={() => setYearWindow(yw)}
                className={`rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                  active
                    ? "bg-[#d4ff00] text-[#0a0f00]"
                    : "text-slate-200 hover:bg-white/[0.06]"
                }`}
              >
                {yearLabel[yw]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-1 min-w-[260px] flex-wrap sm:flex-nowrap items-end gap-2.5">
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                SUBJECT
              </label>
              <select
                value={mainTab === "chapter" && subjectFilter === "All" ? "Chemistry" : subjectFilter}
                onChange={(e) => {
                  const nextSub = e.target.value as "All" | AnalysisSubject;
                  setSubjectFilter(nextSub);
                  const firstMatch = PYQ_CHAPTER_STATS.find(
                    (c) => nextSub === "All" || c.subject === nextSub
                  );
                  if (firstMatch) setSelectedChapter(firstMatch.name);
                }}
                className="w-full rounded-xl border border-slate-700/80 bg-[#0d131d] px-3.5 py-2.5 text-sm font-medium text-white focus:border-[#d4ff00] focus:outline-none"
              >
                {mainTab !== "chapter" && <option value="All">All subjects</option>}
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Mathematics">Mathematics</option>
              </select>
            </div>

            {mainTab === "chapter" && (() => {
              const effectiveSub: AnalysisSubject =
                subjectFilter === "All" ? "Chemistry" : subjectFilter;
              const subChapters = PYQ_CHAPTER_STATS.filter(
                (c) => c.subject === effectiveSub
              );
              const safeVal = subChapters.some((c) => c.name === selectedChapter)
                ? selectedChapter
                : subChapters[0]?.name ?? "";
              return (
                <div className="flex-1 min-w-[175px]">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    CHAPTER
                  </label>
                  <select
                    value={safeVal}
                    onChange={(e) => setSelectedChapter(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#d4ff00]/80 bg-[#0d131d] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_0_16px_rgba(212,255,0,0.16)] focus:border-[#d4ff00] focus:outline-none"
                  >
                    {subChapters.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })()}
          </div>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            <Link2 className="h-4 w-4" />
            <span>{shareToast ? "Copied!" : "Share this view"}</span>
          </button>
        </div>
      </div>

      {/* ================= TAB: PRIORITY CHAPTERS ================= */}
      {mainTab === "priority" && (
        <div className="space-y-4">
          {/* Info accordion */}
          <div className="rounded-2xl border border-slate-800 bg-[#0e1522] overflow-hidden">
            <button
              onClick={() => setOpenInfo((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-white hover:bg-white/[0.03]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Info className="h-4 w-4 text-[#d4ff00]" />
                <span>How are the priorities decided?</span>
              </span>
              {openInfo ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>
            {openInfo && (
              <div className="border-t border-slate-800/80 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-300 space-y-1.5">
                <p>
                  Every chapter is ranked using its <strong>average questions per paper</strong>,{" "}
                  <strong>recent shift trend</strong> (Rising / Steady / Falling), and{" "}
                  <strong>Easy % share</strong> from 2019–2026 JEE Main shifts.
                </p>
                <p className="text-slate-400">
                  Start from Priority 1 (Must-do chapters) and cover Priority 2 next for the
                  highest marks-per-hour return.
                </p>
              </div>
            )}
          </div>

          {/* 5 Priority Accordions */}
          {PRIORITY_TIERS.map((meta) => {
            const tierChapters = PYQ_CHAPTER_STATS.filter((c) => {
              if (c.priority !== meta.tier) return false;
              if (subjectFilter !== "All" && c.subject !== subjectFilter) return false;
              return true;
            }).sort((a, b) => b.perPaper[yearWindow] - a.perPaper[yearWindow]);

            if (subjectFilter !== "All" && tierChapters.length === 0) return null;
            const isOpen = openTiers[meta.tier];

            return (
              <div
                key={meta.tier}
                className="rounded-3xl border border-slate-800 bg-[#0d131d] overflow-hidden"
              >
                <button
                  onClick={() => toggleTier(meta.tier)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="shrink-0 text-sm font-extrabold text-[#d4ff00]">
                      Priority {meta.tier}
                    </span>
                    <span className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                      {isHi ? meta.titleHi : meta.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs sm:text-sm font-medium text-slate-400 whitespace-nowrap">
                      {tierChapters.length} chapters
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-800/80 px-5 pb-5 pt-4 space-y-5">
                    <p className="text-sm text-slate-400">
                      {isHi ? meta.subtitleHi : meta.subtitle}
                    </p>

                    <div className="divide-y divide-slate-800/80">
                      {tierChapters.map((ch, idx) => {
                        const pp = ch.perPaper[yearWindow];
                        const ppWidth = Math.min(100, Math.round((pp / maxPerPaperInWindow) * 90));
                        return (
                          <div
                            key={ch.name}
                            className="py-4 first:pt-1 last:pb-1 space-y-3"
                          >
                            <div className="text-sm font-mono-num text-slate-500">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div>
                              <h3 className="font-display text-lg font-bold text-white leading-snug">
                                {ch.name}
                              </h3>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                <span>{ch.subject}</span>
                                <span>·</span>
                                <TrendBadge trend={ch.trend} />
                              </div>
                            </div>

                            {/* Per paper blue bar */}
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-400">Per paper</span>
                                <span className="font-bold text-white tabular-nums">
                                  {pp.toFixed(1)}
                                </span>
                              </div>
                              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                                <div
                                  className="h-full rounded-full bg-sky-500 transition-all"
                                  style={{ width: `${ppWidth}%` }}
                                />
                              </div>
                            </div>

                            {/* Easy % emerald bar */}
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-400">Easy</span>
                                <span className="font-bold text-white tabular-nums">
                                  {ch.easyPct.toFixed(1)}%
                                </span>
                              </div>
                              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                                <div
                                  className="h-full rounded-full bg-emerald-400 transition-all"
                                  style={{ width: `${ch.easyPct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <p className="text-xs sm:text-sm text-slate-400 pt-1">
            Pair this order with your own weak areas: a chapter you struggle with may
            need attention earlier.
          </p>
        </div>
      )}

      {/* ================= TAB: SUBJECT-WISE ================= */}
      {mainTab === "subject" && (() => {
        const activeSub: AnalysisSubject =
          subjectFilter === "All" ? "Chemistry" : subjectFilter;
        const detail = SUBJECT_WISE_DETAILS[activeSub];
        const scaleFactor =
          yearWindow === "2024-26" ? 1 : yearWindow === "2022-26" ? 1.89 : 2.96;
        const displayTotal =
          yearWindow === "2024-26"
            ? detail.questions2024
            : Math.round(detail.questions2024 * scaleFactor);
        const displayPapers =
          yearWindow === "2024-26"
            ? detail.papers2024
            : yearWindow === "2022-26"
            ? TOTAL_SUMMARY.papers2022
            : TOTAL_SUMMARY.papers2019;
        const yearlyBars =
          yearWindow === "2024-26"
            ? detail.yearly2024
            : yearWindow === "2022-26"
            ? detail.yearlyAll.slice(-5)
            : detail.yearlyAll;
        const maxYearBar = Math.max(1, ...yearlyBars.map((b) => b.count));

        const scaledFormats: DonutSlice[] = detail.formats2024.map((f) => ({
          ...f,
          count: Math.round(f.count * scaleFactor),
        }));
        const scaledDifficulty: DonutSlice[] = detail.difficulty2024.map((d) => ({
          ...d,
          count: Math.round(d.count * scaleFactor),
        }));

        const rankedChapters = PYQ_CHAPTER_STATS.filter((c) => {
          if (c.subject !== activeSub) return false;
          const q = mostAskedQuery.trim().toLowerCase();
          if (q && !c.name.toLowerCase().includes(q)) return false;
          return true;
        }).sort((a, b) => b.totalPyqs[yearWindow] - a.totalPyqs[yearWindow]);
        const maxChQ = Math.max(
          1,
          ...rankedChapters.map((c) => c.totalPyqs[yearWindow])
        );

        return (
          <div className="space-y-5">
            {/* Quick subject selector pill bar when viewing All */}
            <div className="flex flex-wrap gap-2">
              {(["Chemistry", "Physics", "Mathematics"] as AnalysisSubject[]).map(
                (s) => (
                  <button
                    key={s}
                    onClick={() => setSubjectFilter(s)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors ${
                      activeSub === s
                        ? "border-[#d4ff00] bg-[#d4ff00]/15 text-[#d4ff00]"
                        : "border-slate-700 bg-[#0d131d] text-slate-300 hover:text-white"
                    }`}
                  >
                    {s}
                  </button>
                )
              )}
            </div>

            {/* 3 Glowing KPI Cards */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              <div
                className="rounded-3xl border border-[#d4ff00]/20 p-4"
                style={{
                  background:
                    "radial-gradient(ellipse 90% 80% at 80% 15%, rgba(200,245,0,0.20), rgba(10,16,22,0.96) 72%)",
                }}
              >
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#d4ff00] tabular-nums">
                  {displayTotal.toLocaleString()}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-300">
                  questions
                </div>
              </div>

              <div
                className="rounded-3xl border border-sky-400/20 p-4"
                style={{
                  background:
                    "radial-gradient(ellipse 90% 80% at 80% 15%, rgba(56,189,248,0.22), rgba(8,14,22,0.96) 72%)",
                }}
              >
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-sky-400 tabular-nums">
                  {displayPapers}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-300">
                  papers
                </div>
              </div>

              <div
                className="rounded-3xl border border-amber-400/20 p-4"
                style={{
                  background:
                    "radial-gradient(ellipse 90% 80% at 80% 15%, rgba(245,158,11,0.22), rgba(16,12,8,0.96) 72%)",
                }}
              >
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-amber-400 tabular-nums">
                  {detail.chaptersAsked}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-300 leading-tight">
                  chapters asked
                </div>
              </div>
            </div>

            {/* Yearly Bar Chart Card */}
            <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-5">
              <h3 className="font-display text-xl font-bold text-white">
                {activeSub} questions by year
              </h3>

              <div className="flex items-end justify-around gap-2 sm:gap-5 pt-4 pb-1 overflow-x-auto">
                {yearlyBars.map((b) => {
                  const barH = Math.max(24, Math.round((b.count / maxYearBar) * 165));
                  return (
                    <div
                      key={b.year}
                      className="flex min-w-[38px] flex-1 max-w-[78px] flex-col items-center gap-2"
                    >
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums">
                        {b.count}
                      </span>
                      <div
                        className={`w-full rounded-t-xl bg-gradient-to-b ${b.gradient} shadow-[0_8px_24px_rgba(56,189,248,0.18)] border-t border-white/30 transition-all duration-500`}
                        style={{ height: `${barH}px` }}
                      />
                      <span className="text-xs font-medium text-slate-400 tabular-nums">
                        {b.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Question formats Donut Card */}
            <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-5">
              <h3 className="font-display text-xl font-bold text-white">
                Question formats
              </h3>
              <DonutChart
                slices={scaledFormats}
                centerValue={displayTotal.toLocaleString()}
              />
              <div className="space-y-3 pt-1">
                {scaledFormats.map((f) => (
                  <div
                    key={f.label}
                    className="flex items-center justify-between text-sm gap-2"
                  >
                    <span className="flex items-center gap-2.5 text-slate-200 font-medium min-w-0">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: f.color }}
                      />
                      <span className="truncate">{f.label}</span>
                    </span>
                    <span className="flex items-center gap-4 shrink-0 tabular-nums">
                      <span className="font-bold text-white w-10 text-right">
                        {f.pct}%
                      </span>
                      <span className="text-slate-400 w-12 text-right">
                        {f.count.toLocaleString()}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Difficulty mix Donut Card */}
            <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-5">
              <h3 className="font-display text-xl font-bold text-white">
                {activeSub} difficulty mix
              </h3>
              <DonutChart
                slices={scaledDifficulty}
                centerValue={displayTotal.toLocaleString()}
              />
              <div className="space-y-3 pt-1">
                {scaledDifficulty.map((d) => (
                  <div
                    key={d.label}
                    className="flex items-center justify-between text-sm gap-2"
                  >
                    <span className="flex items-center gap-2.5 text-slate-200 font-medium">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      <span>{d.label}</span>
                    </span>
                    <span className="flex items-center gap-4 shrink-0 tabular-nums">
                      <span className="font-bold text-white w-10 text-right">
                        {d.pct}%
                      </span>
                      <span className="text-slate-400 w-12 text-right">
                        {d.count.toLocaleString()}
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0a0f18] overflow-hidden">
                <button
                  onClick={() => setOpenDiffInfo((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/[0.03]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Info className="h-4 w-4 text-slate-400" />
                    <span>How is difficulty decided?</span>
                  </span>
                  {openDiffInfo ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                {openDiffInfo && (
                  <p className="border-t border-slate-800 px-4 py-3 text-xs leading-relaxed text-slate-400">
                    Questions are tagged Easy (single formula / direct NCERT line),
                    Moderate (2-step concept application), or Difficult (multi-concept
                    or heavy calculation) based on actual shift student accuracy.
                  </p>
                )}
              </div>
            </div>

            {/* Most asked chapters */}
            <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Most asked chapters
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Ranked by questions in {yearLabel[yearWindow]}. Tap a chapter for
                  details.
                </p>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={mostAskedQuery}
                  onChange={(e) => setMostAskedQuery(e.target.value)}
                  placeholder="Find a chapter"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
                />
              </div>

              <div className="divide-y divide-slate-800/80">
                <div className="flex items-center gap-3 pb-2 text-xs text-slate-500">
                  <span className="w-6 text-center">#</span>
                  <span>Chapter</span>
                </div>
                {rankedChapters.slice(0, 20).map((ch, idx) => {
                  const pct = Math.max(
                    8,
                    Math.round((ch.totalPyqs[yearWindow] / maxChQ) * 60)
                  );
                  return (
                    <button
                      key={ch.name}
                      onClick={() => {
                        setSubjectFilter(ch.subject);
                        setSelectedChapter(ch.name);
                        setMainTab("chapter");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex w-full items-center gap-3 py-3 text-left hover:bg-white/[0.02] transition-colors"
                    >
                      <span className="w-6 shrink-0 text-center text-sm font-medium text-slate-400 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="truncate text-[15px] font-semibold text-white">
                          {ch.name}
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                          <div
                            className="h-full rounded-full bg-sky-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Jan vs Apr Shift Comparison Cards */}
            <div className="space-y-4">
              {(["Physics", "Chemistry", "Mathematics"] as AnalysisSubject[]).map(
                (sub) => (
                  <div
                    key={sub}
                    className={`rounded-3xl border p-5 space-y-3 ${
                      sub === "Physics"
                        ? "border-sky-400/20"
                        : sub === "Chemistry"
                        ? "border-emerald-400/20"
                        : "border-violet-400/20"
                    }`}
                    style={{
                      background:
                        sub === "Physics"
                          ? "radial-gradient(ellipse 85% 60% at 15% 5%, rgba(14,116,164,0.18), rgba(10,16,24,0.96) 72%)"
                          : sub === "Chemistry"
                          ? "radial-gradient(ellipse 85% 60% at 15% 5%, rgba(16,148,100,0.18), rgba(10,16,24,0.96) 72%)"
                          : "radial-gradient(ellipse 85% 60% at 15% 5%, rgba(139,92,246,0.20), rgba(10,16,24,0.96) 72%)",
                    }}
                  >
                    <h3
                      className={`font-display text-xl font-bold ${
                        sub === "Physics"
                          ? "text-sky-400"
                          : sub === "Chemistry"
                          ? "text-emerald-400"
                          : "text-violet-400"
                      }`}
                    >
                      {sub === "Mathematics" ? "Maths" : sub}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-slate-400 pb-1">
                      <span>Chapter</span>
                      <div className="flex items-center gap-6 pr-1">
                        <span className="w-8 text-right">Jan</span>
                        <span className="w-8 text-right">Apr</span>
                      </div>
                    </div>
                    <div className="divide-y divide-white/[0.06]">
                      {JAN_APR_COMPARISON[sub].map((row) => (
                        <div
                          key={row.chapter}
                          className="flex items-center justify-between gap-3 py-2.5 text-sm"
                        >
                          <span className="text-slate-100 leading-snug">
                            {row.chapter}
                          </span>
                          <div className="flex items-center gap-6 shrink-0 pr-1 font-bold text-white tabular-nums">
                            <span className="w-8 text-right">{row.jan.toFixed(1)}</span>
                            <span className="w-8 text-right">{row.apr.toFixed(1)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Rising & Falling Weightage Chapters */}
            <div className="space-y-4 pt-2">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                JEE Main rising and falling weightage chapters
              </h3>

              {(["Physics", "Chemistry", "Mathematics"] as AnalysisSubject[]).map(
                (sub) => {
                  const lists = RISING_FALLING_LISTS[sub];
                  return (
                    <div
                      key={sub}
                      className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4"
                    >
                      <h4
                        className={`font-display text-xl font-bold ${
                          sub === "Physics"
                            ? "text-sky-400"
                            : sub === "Chemistry"
                            ? "text-emerald-400"
                            : "text-violet-400"
                        }`}
                      >
                        {sub === "Mathematics" ? "Maths" : sub}
                      </h4>

                      <div className="space-y-1.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#d4ff00]">
                          RISING
                        </div>
                        <ul className="space-y-1.5 text-[15px] text-slate-100">
                          {lists.rising.map((name) => (
                            <li key={name}>{name}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                          FALLING
                        </div>
                        <ul className="space-y-1.5 text-[15px] text-slate-100">
                          {lists.falling.map((name) => (
                            <li key={name}>{name}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* Predictor FAQs */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#d4ff00]">
                QUESTIONS
              </div>
              <h3 className="font-display text-2xl font-bold text-white leading-tight">
                JEE Main 2027 &amp; 2028 paper predictor: questions students ask
              </h3>

              <div className="space-y-2.5 pt-1">
                {PREDICTOR_FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={faq.q}
                      className="rounded-2xl border border-slate-800 bg-[#0d131d] overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-white hover:bg-white/[0.02]"
                      >
                        <span>{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>
                      {isOpen && (
                        <p className="border-t border-slate-800/80 px-4 py-3 text-sm leading-relaxed text-slate-300">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================= TAB: CHAPTER-WISE ================= */}
      {mainTab === "chapter" && (() => {
        const effectiveSub: AnalysisSubject =
          subjectFilter === "All" ? "Chemistry" : subjectFilter;
        const subChapters = PYQ_CHAPTER_STATS.filter(
          (c) => c.subject === effectiveSub
        );
        const activeChap =
          subChapters.find((c) => c.name === selectedChapter) ??
          subChapters[0] ??
          PYQ_CHAPTER_STATS[0];
        const info = getChapterDetailAnalytics(activeChap, yearWindow);
        const maxBar = Math.max(1, ...info.yearlyShares.map((b) => b.count));
        const maxTopic = Math.max(1, ...info.topics.map((t) => t.count));

        return (
          <div className="space-y-5">
            {/* 4 Stacked KPI Cards (exact match to screenshot) */}
            <div className="space-y-3">
              <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] px-5 py-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  QUESTIONS
                </div>
                <div className="mt-1.5 font-display text-3xl font-extrabold text-[#d4ff00] tabular-nums">
                  {info.questions}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] px-5 py-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  SHARE OF SUBJECT
                </div>
                <div className="mt-1.5 font-display text-3xl font-extrabold text-white tabular-nums">
                  {info.shareOfSubjectPct.toFixed(1)}%
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] px-5 py-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  PER PAPER ({predictorYear} EST.)
                </div>
                <div className="mt-1.5 font-display text-3xl font-extrabold text-white tabular-nums">
                  {info.perPaperEst.toFixed(1)}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] px-5 py-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  TREND
                </div>
                <div className="mt-1.5 text-lg">
                  <TrendBadge trend={info.trend} />
                </div>
              </div>
            </div>

            {/* Yearly Share 3D Gradient Bars */}
            <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] p-5 space-y-4">
              <p className="text-sm leading-relaxed text-slate-400">
                Shares make years comparable even when our bank holds different
                numbers of papers.
              </p>

              <div className="flex items-end justify-around gap-3 sm:gap-5 pt-4 pb-1 overflow-x-auto">
                {info.yearlyShares.map((b) => {
                  const barH = Math.max(26, Math.round((b.count / maxBar) * 165));
                  return (
                    <div
                      key={b.year}
                      className="flex min-w-[40px] flex-1 max-w-[78px] flex-col items-center gap-2"
                    >
                      <span className="text-sm font-bold text-white tabular-nums">
                        {b.count}
                      </span>
                      <div
                        className={`w-full rounded-t-xl bg-gradient-to-b ${b.gradient} shadow-[0_8px_24px_rgba(56,189,248,0.18)] border-t border-white/30 transition-all duration-500`}
                        style={{ height: `${barH}px` }}
                      />
                      <span className="text-xs font-medium text-slate-400 tabular-nums">
                        {b.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Stacked Bar + 24 / 25 / 26 / All Table */}
            <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] p-5 space-y-4">
              <h3 className="font-display text-2xl font-bold text-white">
                Difficulty
              </h3>

              <div className="flex h-4 w-full overflow-hidden rounded-full gap-1">
                <div
                  className="h-full rounded-l-full bg-emerald-400 transition-all"
                  style={{ width: `${info.easyShareBar}%` }}
                />
                <div
                  className="h-full bg-[#e5a319] transition-all"
                  style={{ width: `${info.modShareBar}%` }}
                />
                <div
                  className="h-full rounded-r-full bg-pink-400 transition-all"
                  style={{ width: `${info.diffShareBar}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Easy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e5a319]" /> Moderate
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-pink-400" /> Difficult
                </span>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-400">
                    <th className="py-2 text-left font-medium">Difficulty</th>
                    <th className="py-2 text-right font-medium">24</th>
                    <th className="py-2 text-right font-medium">25</th>
                    <th className="py-2 text-right font-medium">26</th>
                    <th className="py-2 text-right font-medium">All</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {info.diffRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-3 font-medium text-white">{row.label}</td>
                      <td className="py-3 text-right text-slate-200 tabular-nums">
                        {row.y24}
                      </td>
                      <td className="py-3 text-right text-slate-200 tabular-nums">
                        {row.y25}
                      </td>
                      <td className="py-3 text-right text-slate-200 tabular-nums">
                        {row.y26}
                      </td>
                      <td className="py-3 text-right font-extrabold text-white tabular-nums">
                        {row.all}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="rounded-2xl border border-slate-800 bg-[#0a0f18] overflow-hidden">
                <button
                  onClick={() => setOpenChapDiffInfo((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/[0.03]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Info className="h-4 w-4 text-slate-400" />
                    <span>How is difficulty decided?</span>
                  </span>
                  {openChapDiffInfo ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                {openChapDiffInfo && (
                  <p className="border-t border-slate-800 px-4 py-3 text-xs leading-relaxed text-slate-400">
                    Easy = direct formula or NCERT line; Moderate = 2-step concept
                    mixing; Difficult = multi-concept or lengthy calculation.
                  </p>
                )}
              </div>
            </div>

            {/* TOPICS IN THIS CHAPTER */}
            <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] p-5 space-y-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-white leading-tight">
                  Topics in {activeChap.name}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Every topic asked in {yearLabel[yearWindow]}, most asked first.
                </p>
              </div>

              <div className="text-xs text-slate-500 border-b border-slate-800 pb-2">
                Topic
              </div>

              <div className="divide-y divide-slate-800/75">
                {info.topics.map((t) => {
                  const widthPct = Math.max(
                    10,
                    Math.round((t.count / maxTopic) * 58)
                  );
                  return (
                    <div key={t.name} className="py-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[15px] font-semibold text-white leading-snug">
                          {t.name}
                        </span>
                        <span className="shrink-0 text-xs font-bold text-slate-400 tabular-nums">
                          {t.count} Qs · {t.pct}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                        <div
                          className="h-full rounded-full bg-sky-500 transition-all"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Question formats in this chapter */}
            <div className="rounded-3xl border border-slate-800/90 bg-[#0d131d] p-5 space-y-4">
              <h3 className="font-display text-xl font-bold text-white">
                Question formats in this chapter
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {info.formats.map((f) => (
                  <span
                    key={f.label}
                    className="rounded-full border border-slate-700/80 bg-[#0a0f18] px-4 py-2 text-sm text-slate-200"
                  >
                    {f.label}{" "}
                    <strong className="text-white font-bold">{f.pct}%</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Searchable All 89 Chapters Browser */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={chapterQuery}
                    onChange={(e) => setChapterQuery(e.target.value)}
                    placeholder="Browse / jump to any of 89 chapters..."
                    className="w-full rounded-xl border border-slate-700/80 bg-[#0d131d] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
                  />
                </div>
                <select
                  value={chapterSort}
                  onChange={(e) =>
                    setChapterSort(e.target.value as "weight" | "easy" | "total")
                  }
                  className="rounded-xl border border-slate-700/80 bg-[#0d131d] px-3.5 py-2.5 text-sm text-white focus:border-[#d4ff00] focus:outline-none"
                >
                  <option value="weight">Sort: Per paper</option>
                  <option value="easy">Sort: Easiest first</option>
                  <option value="total">Sort: Total PYQs</option>
                </select>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-[#0d131d] overflow-x-auto max-h-[380px] overflow-y-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="sticky top-0 bg-[#0d131d] border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Chapter (tap to open)</th>
                      <th className="px-3 py-3 text-center">Priority</th>
                      <th className="px-3 py-3 text-right">Per paper</th>
                      <th className="px-3 py-3 text-right">Easy %</th>
                      <th className="px-4 py-3 text-right">Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredChaptersForTab.map((c) => (
                      <tr
                        key={c.name}
                        onClick={() => {
                          setSubjectFilter(c.subject);
                          setSelectedChapter(c.name);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`cursor-pointer transition-colors ${
                          c.name === activeChap.name
                            ? "bg-[#d4ff00]/10"
                            : "hover:bg-white/[0.03]"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{c.name}</div>
                          <div className="text-[11px] text-slate-400">{c.subject}</div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="rounded-md bg-[#d4ff00]/15 px-2 py-0.5 text-[11px] font-bold text-[#d4ff00]">
                            P{c.priority}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-bold text-white tabular-nums">
                          {c.perPaper[yearWindow].toFixed(1)}
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-emerald-400 tabular-nums">
                          {c.easyPct.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-right text-xs whitespace-nowrap">
                          <TrendBadge trend={c.trend} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================= TAB: 2027 / 2028 PREDICTOR ================= */}
      {mainTab === "predictor" && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[#d4ff00]/30 bg-[#0d1418] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#d4ff00]">
                  Expected Paper Blueprint
                </div>
                <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                  JEE Main {predictorYear} Predictor
                </h2>
              </div>
              <div className="flex items-center rounded-full border border-slate-700 bg-slate-900 p-1">
                {([2027, 2028] as const).map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setPredictorYear(yr)}
                    className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors ${
                      predictorYear === yr
                        ? "bg-[#d4ff00] text-[#0a0f00]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-800 bg-[#080d14] p-3.5 text-center">
                <div className="text-xs text-slate-400">Questions</div>
                <div className="font-display text-2xl font-extrabold text-white">75</div>
                <div className="text-[11px] text-slate-500">25 P · 25 C · 25 M</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#080d14] p-3.5 text-center">
                <div className="text-xs text-slate-400">Expected Easy</div>
                <div className="font-display text-2xl font-extrabold text-emerald-400">
                  {predictorYear === 2027 ? "37%" : "35%"}
                </div>
                <div className="text-[11px] text-slate-500">~26–28 direct Qs</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#080d14] p-3.5 text-center">
                <div className="text-xs text-slate-400">P1 + P2 Share</div>
                <div className="font-display text-2xl font-extrabold text-[#d4ff00]">
                  {predictorYear === 2027 ? "72%" : "74%"}
                </div>
                <div className="text-[11px] text-slate-500">~54–56 Qs / paper</div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Based on the new syllabus papers (2024–2026),{" "}
              <strong>Priority 1 (19 chapters)</strong> and{" "}
              <strong>Priority 2 (30 chapters)</strong> alone are projected to generate
              over <strong>70%</strong> of your JEE Main {predictorYear} shift paper.
            </p>
          </div>
        </div>
      )}

      {/* ================= SUMMARY TABLE (always visible below!) ================= */}
      <div ref={summaryRef} className="space-y-4 pt-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
          JEE Main 2019 to 2026 PYQ analysis, in numbers
        </h2>
        <div className="rounded-3xl border border-slate-800 bg-[#0d131d] overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="px-5 py-3.5 font-medium">Subject</th>
                <th className="px-4 py-3.5 text-right font-medium">2019–2026</th>
                <th className="px-4 py-3.5 text-right font-medium">
                  2024–2026 (new syllabus)
                </th>
                <th className="px-5 py-3.5 text-right font-medium">Chapters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {SUBJECT_SUMMARY_NUMBERS.map((row) => (
                <tr key={row.subject}>
                  <td className="px-5 py-3.5 font-bold text-white">{row.subject}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-100 tabular-nums">
                    {row.all2019.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-100 tabular-nums">
                    {row.new2024.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right text-slate-400 tabular-nums">
                    {row.chapters}
                  </td>
                </tr>
              ))}
              <tr className="bg-white/[0.03] font-extrabold text-white">
                <td className="px-5 py-3.5">All questions</td>
                <td className="px-4 py-3.5 text-right tabular-nums">
                  {TOTAL_SUMMARY.all2019.toLocaleString()}
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums">
                  {TOTAL_SUMMARY.new2024.toLocaleString()}
                </td>
                <td className="px-5 py-3.5 text-right text-slate-300 tabular-nums">
                  {TOTAL_SUMMARY.papers2019} papers
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= HIGH WEIGHTAGE TOP 5 CARDS ================= */}
      <div className="space-y-4 pt-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            JEE Main 2027 &amp; 2028 high weightage chapters
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            The five chapters of each subject expected to bring the most questions in
            one 2027 / 2028 paper. An estimate from the papers since 2024.
          </p>
        </div>

        {/* Physics */}
        <div
          ref={physicsRef}
          className="rounded-3xl border border-sky-400/20 p-5 space-y-3"
          style={{
            background:
              "radial-gradient(ellipse 85% 60% at 15% 5%, rgba(14,116,164,0.22), rgba(10,16,24,0.96) 72%)",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-sky-400 leading-tight">
              JEE Main Physics weightage
            </h3>
            <span className="text-right text-xs text-slate-400 leading-tight shrink-0">
              questions a
              <br />
              paper
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {top5BySubject.Physics.map((ch) => (
              <div
                key={ch.name}
                className="flex items-center justify-between py-3 text-[15px] gap-3"
              >
                <span className="text-slate-100">{ch.name}</span>
                <span className="font-bold text-white tabular-nums shrink-0">
                  {ch.perPaper[yearWindow].toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chemistry */}
        <div
          ref={chemRef}
          className="rounded-3xl border border-emerald-400/20 p-5 space-y-3"
          style={{
            background:
              "radial-gradient(ellipse 85% 60% at 15% 5%, rgba(16,148,100,0.20), rgba(10,16,24,0.96) 72%)",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-emerald-400 leading-tight">
              JEE Main Chemistry weightage
            </h3>
            <span className="text-right text-xs text-slate-400 leading-tight shrink-0">
              questions a
              <br />
              paper
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {top5BySubject.Chemistry.map((ch) => (
              <div
                key={ch.name}
                className="flex items-center justify-between py-3 text-[15px] gap-3"
              >
                <span className="text-slate-100">{ch.name}</span>
                <span className="font-bold text-white tabular-nums shrink-0">
                  {ch.perPaper[yearWindow].toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Maths */}
        <div
          ref={mathsRef}
          className="rounded-3xl border border-violet-400/20 p-5 space-y-3"
          style={{
            background:
              "radial-gradient(ellipse 85% 60% at 15% 5%, rgba(139,92,246,0.22), rgba(10,16,24,0.96) 72%)",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-violet-400 leading-tight">
              JEE Main Maths weightage
            </h3>
            <span className="text-right text-xs text-slate-400 leading-tight shrink-0">
              questions a
              <br />
              paper
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {top5BySubject.Mathematics.map((ch) => (
              <div
                key={ch.name}
                className="flex items-center justify-between py-3 text-[15px] gap-3"
              >
                <span className="text-slate-100">{ch.name}</span>
                <span className="font-bold text-white tabular-nums shrink-0">
                  {ch.perPaper[yearWindow].toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
