import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Printer,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { RouteId, Subject } from "../types";
import { searchQuestionBank } from "../data/questionEngine";
import { getTop200PyqsForSubject, type TopPyqItem } from "../data/topPyqEngine";
import { DailyBossView } from "./DailyBossView";
import { DrillByFormatView } from "./DrillByFormatView";

interface PyqPracticeToolsViewProps {
  route: RouteId;
  isHi?: boolean;
  onAwardXp?: (xp: number) => void;
}

const DIFF_BADGE: Record<"Easy" | "Medium" | "Hard", string> = {
  Easy: "border-emerald-400/45 bg-emerald-500/15 text-emerald-300",
  Medium: "border-amber-400/45 bg-amber-500/15 text-amber-300",
  Hard: "border-rose-400/45 bg-rose-500/15 text-rose-300",
};

function getTodaySeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function MiniVisualDiagram({ kind }: { kind?: TopPyqItem["diagram"] }) {
  if (!kind || kind === "none") return null;
  if (kind === "rc-circuit") {
    return (
      <div className="rounded-xl bg-white p-3">
        <svg viewBox="0 0 320 140" className="w-full max-w-[280px] mx-auto block">
          <polyline points="35,75 35,30 108,30" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <line x1="108" y1="14" x2="108" y2="46" stroke="#0f172a" strokeWidth="3.5" />
          <line x1="118" y1="14" x2="118" y2="46" stroke="#0f172a" strokeWidth="3.5" />
          <text x="113" y="10" textAnchor="middle" fontSize="11" fontWeight="700">8 μF</text>
          <polyline points="118,30 175,30 175,75" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <line x1="35" y1="75" x2="285" y2="75" stroke="#1e293b" strokeWidth="2.2" />
          <text x="108" y="66" textAnchor="middle" fontSize="11" fontWeight="700">10 Ω</text>
          <text x="232" y="66" textAnchor="middle" fontSize="11" fontWeight="700">15 Ω</text>
          <polyline points="35,75 35,120 150,120" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <line x1="150" y1="108" x2="150" y2="132" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="158" y1="112" x2="158" y2="128" stroke="#0f172a" strokeWidth="3.8" />
          <polyline points="158,120 285,120 285,75" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <text x="154" y="138" textAnchor="middle" fontSize="10" fontWeight="700">5 V</text>
        </svg>
      </div>
    );
  }
  if (kind === "refraction") {
    return (
      <div className="rounded-xl bg-white p-3">
        <svg viewBox="0 0 320 110" className="w-full max-w-[280px] mx-auto block">
          <path d="M145,12 Q105,55 145,98 L300,98 L300,12 Z" fill="#dbeafe" opacity="0.7" />
          <path d="M145,12 Q105,55 145,98" fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
          <line x1="15" y1="55" x2="305" y2="55" stroke="#64748b" strokeDasharray="4 4" />
          <line x1="20" y1="32" x2="130" y2="32" stroke="#ca8a04" strokeWidth="2" />
          <line x1="130" y1="32" x2="265" y2="55" stroke="#ca8a04" strokeWidth="2" />
          <line x1="20" y1="78" x2="130" y2="78" stroke="#ca8a04" strokeWidth="2" />
          <line x1="130" y1="78" x2="265" y2="55" stroke="#ca8a04" strokeWidth="2" />
          <text x="50" y="24" fontSize="11" fill="#334155">μ₁ = 1.0</text>
          <text x="240" y="26" fontSize="11" fill="#1e40af">μ₂ = 1.5</text>
        </svg>
      </div>
    );
  }
  if (kind === "capacitor-dielectric") {
    return (
      <div className="rounded-xl bg-white p-3">
        <svg viewBox="0 0 280 95" className="w-full max-w-[250px] mx-auto block">
          <rect x="65" y="14" width="10" height="65" fill="#0f172a" />
          <rect x="205" y="14" width="10" height="65" fill="#0f172a" />
          <rect x="115" y="16" width="55" height="61" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
          <text x="142" y="51" textAnchor="middle" fontSize="12" fontWeight="700" fill="#78350f">K = 4</text>
          <text x="142" y="90" textAnchor="middle" fontSize="11" fill="#334155">t = d/2</text>
        </svg>
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-white p-3">
      <svg viewBox="0 0 280 85" className="w-full max-w-[250px] mx-auto block">
        <polyline points="20,66 20,22 255,22 255,66 20,66" fill="none" stroke="#0f172a" strokeWidth="2" />
        <rect x="70" y="13" width="38" height="18" fill="#fff" stroke="#0f172a" strokeWidth="2" />
        <text x="89" y="26" textAnchor="middle" fontSize="11" fontWeight="700">R</text>
        <text x="145" y="42" textAnchor="middle" fontSize="11" fontWeight="700">L</text>
        <text x="205" y="42" textAnchor="middle" fontSize="11" fontWeight="700">C</text>
      </svg>
    </div>
  );
}

export const PyqPracticeToolsView: React.FC<PyqPracticeToolsViewProps> = ({
  route,
  isHi = false,
  onAwardXp,
}) => {
  // Shared interactive states
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [worksheetCount, setWorksheetCount] = useState<10 | 15 | 25>(10);

  const dayPage = useMemo(() => (getTodaySeed() % 18) + 1, []);

  // --- TODAY'S 10 ---
  const todays10 = useMemo(() => {
    return searchQuestionBank({ subject: "All", page: dayPage, pageSize: 10 });
  }, [dayPage]);

  // --- DAILY BOSS ---
  const dailyBoss = useMemo(() => {
    return searchQuestionBank({
      subject: "All",
      exam: "advanced",
      difficulty: "Hard",
      page: dayPage,
      pageSize: 1,
    })[0];
  }, [dayPage]);

  // --- VISUAL PYQ FINDER ---
  const visualPyqs = useMemo(() => {
    const phys = getTop200PyqsForSubject("Physics");
    return phys.filter((q) => q.diagram && q.diagram !== "none");
  }, []);

  // --- HINT LADDER ---
  const hintItems = useMemo(() => {
    const sub: "Physics" | "Chemistry" | "Maths" =
      subjectFilter === "Chemistry" || subjectFilter === "Maths"
        ? subjectFilter
        : "Physics";
    return getTop200PyqsForSubject(sub).slice(0, 12);
  }, [subjectFilter]);

  // --- PRINTABLE WORKSHEET ---
  const worksheetQs = useMemo(() => {
    return searchQuestionBank({
      subject: subjectFilter,
      page: 2,
      pageSize: worksheetCount,
    });
  }, [subjectFilter, worksheetCount]);

  if (route === "todays-10") {
    const correctCount = todays10.filter(
      (q) => checkedIds[q.id] && (selectedAnswers[q.id] ?? "").trim() === q.correctAnswer
    ).length;
    const attemptedCount = todays10.filter((q) => checkedIds[q.id]).length;

    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-5 pb-24">
        <div className="rounded-3xl border border-sky-500/35 bg-gradient-to-br from-[#0e2038] to-[#0a101d] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
              {isHi ? "डेली मिक्स स्प्रिंट" : "Daily Mixed Sprint"}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Today’s 10 PYQs
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              10 fresh JEE Main & Advanced questions picked for today.
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono-num text-3xl font-extrabold text-[#c8f028]">
              {correctCount}/{attemptedCount}
            </div>
            <div className="text-[11px] text-slate-400">Score so far</div>
          </div>
        </div>

        <div className="space-y-4">
          {todays10.map((q, idx) => {
            const picked = selectedAnswers[q.id] ?? "";
            const isChecked = Boolean(checkedIds[q.id]);
            const isRight = isChecked && picked.trim() === q.correctAnswer;
            return (
              <div key={q.id} className="rounded-2xl border border-slate-800 bg-[#0b111c] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-num font-bold text-white">Q{idx + 1}.</span>
                    <span className={`rounded-full border px-2 py-0.5 font-bold ${DIFF_BADGE[q.difficulty]}`}>
                      {q.difficulty}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">
                      {q.subject} · {q.chapterName}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">{q.yearTag}</span>
                </div>

                <p className="text-sm text-slate-100 leading-relaxed">{q.text}</p>

                {q.options && q.options.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => {
                      const val = String(oi);
                      const active = picked === val;
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: val }))
                          }
                          className={`rounded-xl border px-3 py-2 text-left text-xs sm:text-sm transition-colors ${
                            active
                              ? "border-[#c8f028] bg-[#c8f028]/15 text-white"
                              : "border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          <strong className="mr-1.5 text-slate-400">
                            {String.fromCharCode(65 + oi)}.
                          </strong>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    inputMode="decimal"
                    value={picked}
                    onChange={(e) =>
                      setSelectedAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Type numerical answer..."
                    className="w-full sm:w-64 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!picked.trim()) return;
                      setCheckedIds((prev) => ({ ...prev, [q.id]: true }));
                    }}
                    className="rounded-xl bg-[#c8f028] px-4 py-2 text-xs font-extrabold text-slate-950"
                  >
                    Check Answer
                  </button>
                </div>

                {isChecked && (
                  <div
                    className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
                      isRight
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                        : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    {isRight ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                    )}
                    <div>
                      <strong>{isRight ? "Correct!" : `Correct answer: ${q.correctAnswer}`}</strong>{" "}
                      {q.solution}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (route === "daily-boss" && dailyBoss) {
    return (
      <DailyBossView
        dailyBoss={dailyBoss}
        isHi={isHi}
        onAwardXp={onAwardXp}
      />
    );
  }

  if (route === "visual-pyq-finder") {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-5 pb-24">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
            Visual PYQ Finder
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Diagram & Circuit PYQs
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Practice graph, circuit, capacitor, and ray-optics diagram problems directly.
          </p>
        </div>

        <div className="space-y-4">
          {visualPyqs.map((item) => {
            const shown = Boolean(checkedIds[item.id]);
            return (
              <div key={item.id} className="rounded-2xl border border-sky-500/30 bg-[#0b1322] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                    {item.chapterName}
                  </span>
                  <span className="text-xs text-slate-400">{item.shiftLabel}</span>
                </div>
                <div className="text-sm font-bold text-white">{item.patternTitle}</div>
                <MiniVisualDiagram kind={item.diagram} />
                <p className="text-sm text-slate-200 leading-relaxed">{item.questionText}</p>
                <button
                  type="button"
                  onClick={() =>
                    setCheckedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8f028]/50 bg-[#c8f028]/10 px-4 py-2 text-xs font-bold text-[#c8f028]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {shown ? "Hide Solution" : "Reveal Answer & Solution"}
                </button>
                {shown && (
                  <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    <strong>Answer: {item.answer} {item.unit ?? ""}</strong> — {item.solution}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (route === "hint-ladder") {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-5 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Hint Ladder
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Step-by-Step Hint Practice
            </h1>
          </div>
          <div className="flex gap-1.5">
            {(["Physics", "Chemistry", "Maths"] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  (subjectFilter === "All" ? "Physics" : subjectFilter) === sub
                    ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {hintItems.map((item) => {
            const step = hintLevels[item.id] ?? 0;
            return (
              <div key={item.id} className="rounded-2xl border border-slate-800 bg-[#0b111c] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-sky-300">{item.chapterName}</span>
                  <span className="text-slate-400">Repeated {item.repeatCount}×</span>
                </div>
                <p className="text-sm text-slate-100">{item.questionText}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHintLevels((prev) => ({
                        ...prev,
                        [item.id]: Math.min(4, (prev[item.id] ?? 0) + 1),
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {step < 3
                      ? `Climb to Hint ${step + 1}/3`
                      : step === 3
                      ? "Reveal Final Solution"
                      : "Completed Ladder"}
                  </button>
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setHintLevels((prev) => ({ ...prev, [item.id]: 0 }))
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  )}
                </div>
                {step > 0 && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2 text-xs text-slate-200">
                    {item.hints.slice(0, Math.min(3, step)).map((h, i) => (
                      <div key={i}>
                        <strong className="text-amber-300">Hint {i + 1}:</strong> {h}
                      </div>
                    ))}
                    {step >= 4 && (
                      <div className="pt-2 border-t border-slate-800 text-emerald-200">
                        <strong>Answer ({item.answer} {item.unit ?? ""}):</strong> {item.solution}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (route === "printable-worksheet") {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-5 pb-24">
        <div className="print:hidden rounded-3xl border border-slate-800 bg-[#0b111c] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Printable Worksheet
              </div>
              <h1 className="font-display text-2xl font-extrabold text-white">
                Generate Clean Practice Sheet
              </h1>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c8f028] px-4 py-2.5 text-xs font-extrabold text-slate-950"
            >
              <Printer className="h-4 w-4" />
              Print Worksheet
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Physics", "Chemistry", "Maths"] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                  subjectFilter === sub
                    ? "border-sky-400 bg-sky-500/20 text-sky-300"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {sub}
              </button>
            ))}
            {([10, 15, 25] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setWorksheetCount(n)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                  worksheetCount === n
                    ? "border-[#c8f028] bg-[#c8f028]/15 text-[#c8f028]"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {n} Qs
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowAnswerKey((v) => !v)}
              className="rounded-full border border-slate-600 px-3 py-1.5 text-xs font-bold text-white"
            >
              {showAnswerKey ? "Hide Answer Key" : "Show Answer Key"}
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 text-slate-900 space-y-5 shadow-xl">
          <div className="border-b border-slate-300 pb-3 flex items-end justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold">
                padho Learn Pro — Practice Worksheet
              </h2>
              <p className="text-xs text-slate-600">
                Subject: {subjectFilter} · {worksheetQs.length} Questions
              </p>
            </div>
            <div className="text-xs text-slate-500">Name: __________________</div>
          </div>

          <ol className="space-y-4 list-decimal list-inside">
            {worksheetQs.map((q) => (
              <li key={q.id} className="text-sm leading-relaxed space-y-1.5">
                <span className="font-medium text-slate-900">{q.text}</span>
                <span className="ml-2 text-[10px] font-bold uppercase text-slate-500">
                  [{q.difficulty} · {q.chapterName}]
                </span>
                {q.options && (
                  <div className="grid grid-cols-2 gap-1 pl-5 text-xs text-slate-700">
                    {q.options.map((opt, oi) => (
                      <div key={oi}>
                        ({String.fromCharCode(65 + oi)}) {opt}
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {showAnswerKey && (
            <div className="border-t border-slate-300 pt-4 space-y-2">
              <h3 className="text-sm font-extrabold">Answer Key</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                {worksheetQs.map((q, idx) => (
                  <div key={q.id} className="rounded bg-slate-100 px-2 py-1 font-mono-num">
                    <strong>{idx + 1}:</strong>{" "}
                    {q.options
                      ? String.fromCharCode(65 + Number(q.correctAnswer || 0))
                      : q.correctAnswer}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- DEFAULT: DRILL BY FORMAT ---
  return <DrillByFormatView isHi={isHi} onAwardXp={onAwardXp} />;
};
