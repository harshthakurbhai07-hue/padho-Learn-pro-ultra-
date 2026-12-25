import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Lightbulb,
  X,
  XCircle,
} from "lucide-react";
import {
  getTop200PyqsForSubject,
  getTopPyqSubjectSummaries,
  type TopPyqDiagramKind,
  type TopPyqItem,
} from "../data/topPyqEngine";
import { ALL_CHAPTERS } from "../data/syllabusData";

type SubjectKey = "Physics" | "Chemistry" | "Maths";
type StatusFilter = "all" | "unsolved" | "wrong" | "marked";

interface PyqProgressStore {
  solved: Record<string, boolean>;
  wrong: Record<string, boolean>;
  marked: Record<string, boolean>;
}

const PROGRESS_KEY = "padho_top_200_pyq_progress_v1";
const ALL_YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

function readProgress(): PyqProgressStore {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { solved: {}, wrong: {}, marked: {} };
    const parsed = JSON.parse(raw) as Partial<PyqProgressStore>;
    return {
      solved: parsed.solved ?? {},
      wrong: parsed.wrong ?? {},
      marked: parsed.marked ?? {},
    };
  } catch {
    return { solved: {}, wrong: {}, marked: {} };
  }
}

function DiagramSvg({ kind }: { kind?: TopPyqDiagramKind }) {
  if (!kind || kind === "none") return null;

  if (kind === "rc-circuit") {
    return (
      <div className="rounded-xl bg-white p-3.5 text-slate-900">
        <svg viewBox="0 0 320 205" className="w-full max-w-[300px] mx-auto block">
          {/* Top capacitor branch */}
          <polyline points="40,95 40,42 108,42" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <line x1="108" y1="22" x2="108" y2="62" stroke="#0f172a" strokeWidth="3.5" />
          <line x1="118" y1="22" x2="118" y2="62" stroke="#0f172a" strokeWidth="3.5" />
          <text x="113" y="16" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0f172a">
            8 μF
          </text>
          <polyline points="118,42 175,42 175,95" fill="none" stroke="#1e293b" strokeWidth="2.2" />

          {/* Middle resistor 10Ω */}
          <line x1="40" y1="95" x2="88" y2="95" stroke="#1e293b" strokeWidth="2.2" />
          <polyline
            points="88,95 94,85 102,105 110,85 118,105 126,85 134,105 140,95"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <text x="114" y="79" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0f172a">
            10 Ω
          </text>
          <line x1="140" y1="95" x2="210" y2="95" stroke="#1e293b" strokeWidth="2.2" />

          {/* Right resistor 15Ω */}
          <polyline
            points="210,95 216,85 224,105 232,85 240,105 248,85 256,105 262,95"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <text x="236" y="79" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0f172a">
            15 Ω
          </text>
          <line x1="262" y1="95" x2="290" y2="95" stroke="#1e293b" strokeWidth="2.2" />

          {/* Bottom loop with 5V battery */}
          <polyline points="40,95 40,162 150,162" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <line x1="150" y1="144" x2="150" y2="180" stroke="#0f172a" strokeWidth="2.6" />
          <line x1="158" y1="152" x2="158" y2="172" stroke="#0f172a" strokeWidth="3.8" />
          <text x="154" y="196" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0f172a">
            5 V
          </text>
          <polyline points="158,162 290,162 290,95" fill="none" stroke="#1e293b" strokeWidth="2.2" />
        </svg>
      </div>
    );
  }

  if (kind === "refraction") {
    return (
      <div className="rounded-xl bg-white p-3 text-slate-900">
        <svg viewBox="0 0 320 120" className="w-full max-w-[300px] mx-auto block">
          <path d="M150,15 Q110,60 150,105 L300,105 L300,15 Z" fill="#dbeafe" opacity="0.7" />
          <path d="M150,15 Q110,60 150,105" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
          <line x1="15" y1="60" x2="305" y2="60" stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.5" />
          <line x1="20" y1="36" x2="132" y2="36" stroke="#ca8a04" strokeWidth="2.2" />
          <line x1="132" y1="36" x2="270" y2="60" stroke="#ca8a04" strokeWidth="2.2" />
          <line x1="20" y1="84" x2="132" y2="84" stroke="#ca8a04" strokeWidth="2.2" />
          <line x1="132" y1="84" x2="270" y2="60" stroke="#ca8a04" strokeWidth="2.2" />
          <circle cx="182" cy="60" r="3" fill="#0f172a" />
          <text x="182" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">C (R=50)</text>
          <circle cx="270" cy="60" r="3.2" fill="#dc2626" />
          <text x="270" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">I</text>
          <text x="55" y="26" fontSize="11" fill="#334155">μ₁ = 1.0</text>
          <text x="245" y="30" fontSize="11" fill="#1e40af">μ₂ = 1.5</text>
        </svg>
      </div>
    );
  }

  if (kind === "capacitor-dielectric") {
    return (
      <div className="rounded-xl bg-white p-3 text-slate-900">
        <svg viewBox="0 0 280 105" className="w-full max-w-[260px] mx-auto block">
          <rect x="65" y="18" width="10" height="70" fill="#0f172a" />
          <rect x="205" y="18" width="10" height="70" fill="#0f172a" />
          <rect x="115" y="20" width="55" height="66" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
          <text x="142" y="57" textAnchor="middle" fontSize="13" fontWeight="700" fill="#78350f">K = 4</text>
          <text x="142" y="99" textAnchor="middle" fontSize="11" fill="#334155">t = d/2</text>
          <text x="95" y="56" textAnchor="middle" fontSize="11" fill="#64748b">air</text>
          <text x="188" y="56" textAnchor="middle" fontSize="11" fill="#64748b">air</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white p-3 text-slate-900">
      <svg viewBox="0 0 280 95" className="w-full max-w-[260px] mx-auto block">
        <polyline points="20,75 20,25 75,25" fill="none" stroke="#0f172a" strokeWidth="2" />
        <rect x="75" y="16" width="38" height="18" fill="none" stroke="#0f172a" strokeWidth="2" />
        <text x="94" y="30" textAnchor="middle" fontSize="11" fontWeight="700">R</text>
        <line x1="113" y1="25" x2="138" y2="25" stroke="#0f172a" strokeWidth="2" />
        <path d="M138,25 q6,-14 12,0 q6,-14 12,0 q6,-14 12,0" fill="none" stroke="#0f172a" strokeWidth="2" />
        <text x="156" y="42" textAnchor="middle" fontSize="11" fontWeight="700">L</text>
        <line x1="174" y1="25" x2="205" y2="25" stroke="#0f172a" strokeWidth="2" />
        <line x1="205" y1="12" x2="205" y2="38" stroke="#0f172a" strokeWidth="3" />
        <line x1="213" y1="12" x2="213" y2="38" stroke="#0f172a" strokeWidth="3" />
        <text x="209" y="52" textAnchor="middle" fontSize="11" fontWeight="700">C</text>
        <polyline points="213,25 255,25 255,75 20,75" fill="none" stroke="#0f172a" strokeWidth="2" />
        <circle cx="140" cy="75" r="12" fill="#fff" stroke="#0f172a" strokeWidth="2" />
        <text x="140" y="79" textAnchor="middle" fontSize="12" fontWeight="700">~</text>
      </svg>
    </div>
  );
}

const SUBJECT_STYLES: Record<
  SubjectKey,
  {
    cardClass: string;
    accentText: string;
    badgeBg: string;
    barColor: string;
    title: string;
  }
> = {
  Physics: {
    cardClass:
      "border-sky-500/35 bg-gradient-to-br from-[#0e2038] via-[#0b1526] to-[#0a101d]",
    accentText: "text-sky-400",
    badgeBg: "border-lime-400/45 bg-lime-400/15 text-lime-300",
    barColor: "bg-sky-400",
    title: "Physics",
  },
  Chemistry: {
    cardClass:
      "border-emerald-500/35 bg-gradient-to-br from-[#0e2f24] via-[#0b1b1c] to-[#09121a]",
    accentText: "text-emerald-400",
    badgeBg: "border-lime-400/45 bg-lime-400/15 text-lime-300",
    barColor: "bg-emerald-400",
    title: "Chemistry",
  },
  Maths: {
    cardClass:
      "border-violet-500/35 bg-gradient-to-br from-[#231842] via-[#121226] to-[#0a0f1d]",
    accentText: "text-violet-400",
    badgeBg: "border-lime-400/45 bg-lime-400/15 text-lime-300",
    barColor: "bg-violet-400",
    title: "Maths",
  },
};

export interface TopPYQsViewProps {
  isHi?: boolean;
  defaultClassFilter?: "All" | 11 | 12;
  heading?: string;
  subheading?: string;
}

export const TopPYQsView: React.FC<TopPYQsViewProps> = ({
  isHi = false,
  defaultClassFilter = "All",
  heading,
  subheading,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectKey | null>(null);
  const [classFilter, setClassFilter] = useState<"All" | 11 | 12>(defaultClassFilter);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [chapterFilter, setChapterFilter] = useState<string>("All");
  const [chapterSheetOpen, setChapterSheetOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, "correct" | "wrong">>({});
  const [hintStep, setHintStep] = useState<Record<string, number>>({});
  const [faqOpen, setFaqOpen] = useState(true);
  const [progress, setProgress] = useState<PyqProgressStore>(() => readProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  const summaries = useMemo(() => getTopPyqSubjectSummaries(), []);

  const subjectQuestions = useMemo<TopPyqItem[]>(() => {
    if (!selectedSubject) return [];
    const all = getTop200PyqsForSubject(selectedSubject);
    if (classFilter === "All") return all;
    return all.filter((q) => q.classLevel === classFilter);
  }, [selectedSubject, classFilter]);

  // All chapters for the currently selected subject (alphabetical, with exact counts in parentheses)
  const chapterOptions = useMemo(() => {
    if (!selectedSubject) return [];
    const subChapters = ALL_CHAPTERS.filter((c) => {
      if (c.subject !== selectedSubject) return false;
      if (classFilter !== "All" && c.classLevel !== classFilter) return false;
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));

    const counts: Record<string, number> = {};
    for (const q of subjectQuestions) {
      counts[q.chapterName] = (counts[q.chapterName] ?? 0) + 1;
    }

    return subChapters.map((c) => ({
      name: c.name,
      classLevel: c.classLevel,
      count: counts[c.name] ?? 0,
    }));
  }, [selectedSubject, classFilter, subjectQuestions]);

  const countsByStatus = useMemo(() => {
    const total = subjectQuestions.length;
    let solved = 0;
    let wrong = 0;
    let marked = 0;
    for (const q of subjectQuestions) {
      if (progress.solved[q.id]) solved++;
      if (progress.wrong[q.id]) wrong++;
      if (progress.marked[q.id]) marked++;
    }
    return {
      all: total,
      unsolved: Math.max(0, total - solved),
      wrong,
      marked,
    };
  }, [subjectQuestions, progress]);

  const visibleQuestions = useMemo(() => {
    return subjectQuestions.filter((q) => {
      if (chapterFilter !== "All" && q.chapterName !== chapterFilter) return false;
      if (statusFilter === "unsolved" && progress.solved[q.id]) return false;
      if (statusFilter === "wrong" && !progress.wrong[q.id]) return false;
      if (statusFilter === "marked" && !progress.marked[q.id]) return false;
      return true;
    });
  }, [subjectQuestions, chapterFilter, statusFilter, progress]);

  const handleCheckAnswer = (item: TopPyqItem) => {
    const raw = (inputs[item.id] ?? "").trim();
    if (!raw) return;
    const val = Number(raw);
    const isCorrect =
      Number.isFinite(val) && Math.abs(val - item.answer) <= Math.max(0.05, item.tolerance);
    setFeedback((prev) => ({ ...prev, [item.id]: isCorrect ? "correct" : "wrong" }));
    setProgress((prev) => ({
      ...prev,
      solved: isCorrect ? { ...prev.solved, [item.id]: true } : prev.solved,
      wrong: isCorrect
        ? Object.fromEntries(Object.entries(prev.wrong).filter(([k]) => k !== item.id))
        : { ...prev.wrong, [item.id]: true },
    }));
  };

  const handleToggleMark = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      marked: { ...prev.marked, [id]: !prev.marked[id] },
    }));
  };

  const handleToggleSign = (id: string) => {
    setInputs((prev) => {
      const cur = prev[id] ?? "";
      if (cur.startsWith("-")) return { ...prev, [id]: cur.slice(1) };
      return { ...prev, [id]: "-" + cur };
    });
  };

  // --- SUBJECT OVERVIEW CARDS (Physics -> Chemistry -> Maths) ---
  if (!selectedSubject) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-20">
        {/* Top Subject Pills (matches Screenshot 074449) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedSubject(null)}
            className="rounded-full bg-[#c8f028] px-5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 whitespace-nowrap"
          >
            All
          </button>
          {(["Physics", "Chemistry", "Maths"] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => {
                setSelectedSubject(sub);
                setChapterFilter("All");
                setStatusFilter("all");
                const subQs = getTop200PyqsForSubject(sub);
                const first =
                  classFilter === "All"
                    ? subQs[0]
                    : subQs.find((q) => q.classLevel === classFilter);
                setExpandedId(first?.id ?? null);
                try {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } catch {
                  window.scrollTo(0, 0);
                }
              }}
              className="rounded-full border border-slate-700/80 bg-[#0d1320] px-5 py-2 text-xs sm:text-sm font-bold text-slate-100 hover:border-[#c8f028] whitespace-nowrap transition-colors"
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight text-white">
            {heading ?? (
              <>
                Top 200{" "}
                <span className="text-[#c8f028]">Most Repeated</span> JEE Main PYQs
              </>
            )}
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            {subheading ??
              (isHi
                ? "जो NTA ने बार-बार पूछा, 2019–26। Physics, Chemistry या Maths चुनें।"
                : "What NTA asked again and again, 2019–26.")}
          </p>
        </div>

        {/* Class 11th & 12th Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "All", label: `All (${ALL_CHAPTERS.length} Ch)` },
              {
                id: 11,
                label: `Class 11th (${ALL_CHAPTERS.filter((c) => c.classLevel === 11).length} Ch)`,
              },
              {
                id: 12,
                label: `Class 12th (${ALL_CHAPTERS.filter((c) => c.classLevel === 12).length} Ch)`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={String(tab.id)}
              type="button"
              onClick={() => setClassFilter(tab.id)}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                classFilter === tab.id
                  ? "border-sky-400 bg-sky-500/20 text-sky-300"
                  : "border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Stacked Subject Cards */}
        <div className="space-y-5">
          {summaries.map((sum) => {
            const st = SUBJECT_STYLES[sum.subject];
            const subQs = getTop200PyqsForSubject(sum.subject);
            const filteredQs =
              classFilter === "All"
                ? subQs
                : subQs.filter((q) => q.classLevel === classFilter);
            const solvedCount = filteredQs.filter((q) => progress.solved[q.id]).length;
            const visibleChapters = ALL_CHAPTERS.filter(
              (c) =>
                c.subject === sum.subject &&
                (classFilter === "All" || c.classLevel === classFilter)
            ).length;
            const pct = Math.min(
              100,
              Math.round((solvedCount / Math.max(1, filteredQs.length)) * 100)
            );

            return (
              <button
                key={sum.subject}
                type="button"
                onClick={() => {
                  setSelectedSubject(sum.subject);
                  setChapterFilter("All");
                  setStatusFilter("all");
                  const first = filteredQs[0];
                  setExpandedId(first?.id ?? null);
                  try {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  } catch {
                    window.scrollTo(0, 0);
                  }
                }}
                className={`w-full rounded-3xl border p-5 sm:p-6 text-left transition-transform active:scale-[0.99] hover:brightness-105 ${st.cardClass}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {st.title}
                  </h2>
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>

                <div className={`mt-3 font-mono-num text-2xl sm:text-3xl font-bold ${st.accentText}`}>
                  {sum.freqRange}
                </div>
                <div className="mt-1 text-xs sm:text-sm text-slate-300">
                  times each was asked · {visibleChapters} chapters
                </div>

                {/* Progress bar */}
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${st.barColor}`}
                      style={{ width: `${Math.max(0, pct)}%` }}
                    />
                  </div>
                  <div className="font-mono-num text-xs text-slate-300">
                    {solvedCount} / {filteredQs.length} solved
                  </div>
                </div>

                {/* Top 5 Repeated Patterns */}
                <ul className="mt-4 space-y-3">
                  {sum.topPatterns.map((pat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-100 leading-snug">
                      <span
                        className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${st.badgeBg}`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {pat.count}×
                      </span>
                      <span className="line-clamp-2">{pat.label}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* Bottom Info FAQ (matches Screenshot 074458) */}
        <section className="space-y-3 pt-3">
          <div className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
            QUESTIONS
          </div>
          <h3 className="font-display text-2xl font-bold text-white">
            Top 200 PYQs: what students ask
          </h3>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
            <button
              type="button"
              onClick={() => setFaqOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-white"
            >
              <span>How are the Top 200 PYQs chosen?</span>
              {faqOpen ? (
                <X className="h-4 w-4 text-lime-400 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-lime-400 shrink-0" />
              )}
            </button>
            {faqOpen && (
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Every JEE Main PYQ from 2019 to 2026 is grouped by its core solving pattern across all{" "}
                <strong className="text-white">{ALL_CHAPTERS.length}</strong> Class 11 & 12 chapters. The most frequently repeated concepts per subject are ranked here with progressive hints, year tags, and instant answer checking.
              </p>
            )}
          </div>
        </section>
      </div>
    );
  }

  // --- SELECTED SUBJECT DRILL VIEW ---
  const st = SUBJECT_STYLES[selectedSubject];
  const solvedTotal = countsByStatus.all - countsByStatus.unsolved;
  const subPct = Math.round((solvedTotal / Math.max(1, countsByStatus.all)) * 100);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setSelectedSubject(null);
            setChapterSheetOpen(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Subjects
        </button>
        <div className="text-right">
          <div className={`font-display text-lg font-bold ${st.accentText}`}>
            {selectedSubject} · Top {countsByStatus.all}
          </div>
          <div className="text-[11px] font-mono-num text-slate-400">
            {solvedTotal}/{countsByStatus.all} solved ({subPct}%)
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-lime-400 transition-all"
          style={{ width: `${Math.max(1, subPct)}%` }}
        />
      </div>

      {/* Status Filter Chips (All 200 | Unsolved | Wrong | Marked) */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: `All ${countsByStatus.all}` },
            { id: "unsolved", label: `Unsolved ${countsByStatus.unsolved}` },
            { id: "wrong", label: `Wrong ${countsByStatus.wrong}` },
            { id: "marked", label: `Marked ${countsByStatus.marked}` },
          ] as { id: StatusFilter; label: string }[]
        ).map((chip) => {
          const active = statusFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                active
                  ? "border-sky-400 bg-sky-500/20 text-sky-300"
                  : "border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Chapter Dropdown Trigger ("All chapters") */}
      <button
        type="button"
        onClick={() => setChapterSheetOpen(true)}
        className="flex w-full items-center justify-between gap-2 rounded-2xl border border-slate-700 bg-[#0b1019] px-4 py-3.5 text-sm font-semibold text-white hover:border-sky-400 transition-colors"
      >
        <span className="truncate">
          {chapterFilter === "All"
            ? `All chapters (${chapterOptions.length})`
            : chapterFilter}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
      </button>

      {/* Expandable Numbered Question Cards */}
      {visibleQuestions.length === 0 ? (
        <div className="card-surface rounded-3xl p-8 text-center text-sm text-slate-400">
          No questions match this filter right now. Try switching back to All chapters.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleQuestions.slice(0, 60).map((item) => {
            const isOpen = expandedId === item.id;
            const fb = feedback[item.id];
            const isSolved = Boolean(progress.solved[item.id]);
            const isMarked = Boolean(progress.marked[item.id]);
            const hStep = hintStep[item.id] ?? 0;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-sky-500/45 bg-[#0c1524]"
                    : "border-slate-800 bg-[#0b111c] hover:border-slate-700"
                }`}
              >
                {/* Header Row */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 font-mono-num text-xs font-bold ${
                        isSolved
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-200"
                      }`}
                    >
                      #{item.number}
                    </span>
                    <div className="min-w-0 space-y-2">
                      <div className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                        {item.patternTitle}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-lime-400/45 bg-lime-400/15 px-2.5 py-0.5 text-[11px] font-bold text-lime-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Repeated {item.repeatCount}× in NTA (2019–26)
                        </span>
                        <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                          {item.chapterName}
                        </span>
                        <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-300">
                          {item.shiftLabel}
                        </span>
                        <span className="rounded-full border border-lime-400/40 bg-lime-500/10 px-2 py-0.5 text-[10px] font-bold text-lime-300">
                          Free
                        </span>
                      </div>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                  )}
                </button>

                {/* Expanded Interactive Body */}
                {isOpen && (
                  <div className="border-t border-slate-800/80 p-4 space-y-4">
                    {/* Year pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_YEARS.map((yr) => {
                        const hit = item.yearsAppeared.includes(yr);
                        return (
                          <span
                            key={yr}
                            className={`rounded-lg px-2.5 py-1 font-mono-num text-[11px] font-bold ${
                              hit
                                ? "bg-[#c8f028] text-slate-950"
                                : "bg-slate-800/80 text-slate-500"
                            }`}
                          >
                            ’{String(yr).slice(2)}
                          </span>
                        );
                      })}
                    </div>

                    {/* Question text */}
                    <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">
                      {item.questionText}
                    </p>

                    {/* Circuit / Optics Diagram if applicable */}
                    <DiagramSvg kind={item.diagram} />

                    {/* Answer Input + ± toggle */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={inputs[item.id] ?? ""}
                        onChange={(e) =>
                          setInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder={`Your answer${item.unit ? ` (${item.unit})` : ""}`}
                        className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-lime-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleSign(item.id)}
                        className="flex h-10 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-sm font-bold text-slate-200 hover:border-slate-500"
                        aria-label="Toggle minus sign"
                      >
                        ±
                      </button>
                    </div>

                    {/* Check & Mark for later */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleCheckAnswer(item)}
                        className="rounded-xl bg-[#b4e01b] px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:brightness-105"
                      >
                        Check
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleMark(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isMarked
                            ? "border-amber-400 bg-amber-400/15 text-amber-300"
                            : "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isMarked ? "fill-current" : ""}`} />
                        {isMarked ? "Marked" : "Mark for later"}
                      </button>
                    </div>

                    {/* Instant Result */}
                    {fb === "correct" && (
                      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                        <div>
                          <strong>Correct!</strong> Answer: {item.answer}{item.unit ? ` ${item.unit}` : ""}.{" "}
                          {item.solution}
                        </div>
                      </div>
                    )}
                    {fb === "wrong" && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                        <div>
                          <strong>Not quite.</strong> Try again or reveal a hint below!
                        </div>
                      </div>
                    )}

                    {/* Reveal Hints 1..3 + Full Solution */}
                    <button
                      type="button"
                      onClick={() =>
                        setHintStep((prev) => ({
                          ...prev,
                          [item.id]: Math.min(4, (prev[item.id] ?? 0) + 1),
                        }))
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/10 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/15"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {hStep < 3
                        ? `Stuck? Reveal Hint ${hStep + 1} of 3`
                        : hStep === 3
                        ? "Reveal Full Solution"
                        : "Solution Revealed"}
                    </button>

                    {hStep > 0 && (
                      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">
                        {item.hints.slice(0, Math.min(3, hStep)).map((h, i) => (
                          <div key={i}>
                            <strong className="text-amber-300">Hint {i + 1}:</strong> {h}
                          </div>
                        ))}
                        {hStep >= 4 && (
                          <div className="pt-2 border-t border-slate-800 text-emerald-200">
                            <strong className="text-emerald-400">
                              Answer ({item.answer}{item.unit ? ` ${item.unit}` : ""}):
                            </strong>{" "}
                            {item.solution}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {visibleQuestions.length > 60 && (
            <div className="text-center text-xs text-slate-400 py-2">
              Showing first 60 of {visibleQuestions.length} matching questions — pick a chapter from{" "}
              <strong className="text-white">All chapters</strong> to drill any chapter directly.
            </div>
          )}
        </div>
      )}

      {/* White Radio-List Chapter Picker Sheet (exact match to Screenshots 074518, 074523, 074527) */}
      {chapterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
          onClick={() => setChapterSheetOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[82vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 shadow-2xl divide-y divide-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* All chapters row */}
            <button
              type="button"
              onClick={() => {
                setChapterFilter("All");
                setChapterSheetOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50"
            >
              <span className="text-base font-medium text-slate-900">
                All chapters
              </span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  chapterFilter === "All"
                    ? "border-sky-700"
                    : "border-slate-500"
                }`}
              >
                {chapterFilter === "All" && (
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-700" />
                )}
              </span>
            </button>

            {chapterOptions.map((ch) => {
              const active = chapterFilter === ch.name;
              return (
                <button
                  key={ch.name}
                  type="button"
                  onClick={() => {
                    setChapterFilter(ch.name);
                    setChapterSheetOpen(false);
                    const firstMatch = subjectQuestions.find((q) => q.chapterName === ch.name);
                    if (firstMatch) setExpandedId(firstMatch.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50"
                >
                  <span className="text-base font-medium text-slate-900 leading-snug">
                    {ch.name} ({ch.count})
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      active ? "border-sky-700" : "border-slate-500"
                    }`}
                  >
                    {active && (
                      <span className="h-2.5 w-2.5 rounded-full bg-sky-700" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
