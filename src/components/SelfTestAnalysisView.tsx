import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  Check,
  Download,
  Plus,
  Save,
  Trash2,
  TrendingUp,
} from "lucide-react";
import type { RouteId } from "../types";

const STORAGE_KEY = "padho_self_test_sheets_v1";

type SubKey = "physics" | "chemistry" | "maths";

interface SubjectStatsInput {
  total: string;
  attempted: string;
  correct: string;
  wrong: string;
  marksOverride: string;
}

interface WeakAreaRow {
  subject: "" | "Physics" | "Chemistry" | "Maths";
  chapterTopic: string;
  reason: string;
  plannedAction: string;
}

export interface SelfTestSheet {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  maxMarks: string;
  markPlus: string;
  markMinus: string;
  subjects: Record<SubKey, SubjectStatsInput>;
  // Section 2: Wrong answers
  wrongCalc: string;
  wrongConfused: string;
  wrongUnknown: string;
  // Section 3: Unattempted questions
  unattTime: string;
  unattConfused: string;
  unattUnknown: string;
  // Section 4: Error pattern summary (question numbers)
  errCalcNums: string;
  errConfusedNums: string;
  errKnowledgeNums: string;
  errTimeNums: string;
  // Section 5: Behaviour / Decision check
  changedAnswer: "" | "yes" | "no";
  changedObservation: string;
  timeSplitNote: string;
  // Section 6: Weak areas to improve (5 rows)
  weakAreas: WeakAreaRow[];
  // Section 7: Action plan for the next test
  planConcepts: string;
  planQuestionTypes: string;
  planAccuracy: string;
  planTimeMgmt: string;
  planRetest: string;
  updatedAt: string;
}

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function emptySub(): SubjectStatsInput {
  return { total: "", attempted: "", correct: "", wrong: "", marksOverride: "" };
}

function createBlankSheet(): SelfTestSheet {
  return {
    id: `sta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: "",
    date: todayISO(),
    startTime: "",
    endTime: "",
    maxMarks: "300",
    markPlus: "4",
    markMinus: "1",
    subjects: {
      physics: emptySub(),
      chemistry: emptySub(),
      maths: emptySub(),
    },
    wrongCalc: "0",
    wrongConfused: "0",
    wrongUnknown: "0",
    unattTime: "0",
    unattConfused: "0",
    unattUnknown: "0",
    errCalcNums: "",
    errConfusedNums: "",
    errKnowledgeNums: "",
    errTimeNums: "",
    changedAnswer: "",
    changedObservation: "",
    timeSplitNote: "",
    weakAreas: Array.from({ length: 5 }, () => ({
      subject: "",
      chapterTopic: "",
      reason: "",
      plannedAction: "",
    })),
    planConcepts: "",
    planQuestionTypes: "",
    planAccuracy: "",
    planTimeMgmt: "",
    planRetest: "",
    updatedAt: new Date().toISOString(),
  };
}

function readSheets(): SelfTestSheet[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSheets(sheets: SelfTestSheet[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sheets));
  } catch {
    // ignore quota error
  }
}

function num(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function computeSheet(sheet: SelfTestSheet) {
  const plus = num(sheet.markPlus || "4");
  const minus = num(sheet.markMinus || "1");
  const maxMarks = num(sheet.maxMarks);

  const subCalc = (s: SubjectStatsInput) => {
    const hasAny =
      s.total.trim() !== "" ||
      s.attempted.trim() !== "" ||
      s.correct.trim() !== "" ||
      s.wrong.trim() !== "" ||
      s.marksOverride.trim() !== "";
    const total = num(s.total);
    const correct = num(s.correct);
    const wrong = num(s.wrong);
    const attempted =
      s.attempted.trim() !== "" ? num(s.attempted) : correct + wrong;
    const unattempted =
      total > 0 ? Math.max(0, total - attempted) : 0;
    const autoMarks = correct * plus - wrong * minus;
    const marks =
      s.marksOverride.trim() !== "" ? num(s.marksOverride) : autoMarks;
    return { hasAny, total, attempted, correct, wrong, unattempted, autoMarks, marks };
  };

  const physics = subCalc(sheet.subjects.physics);
  const chemistry = subCalc(sheet.subjects.chemistry);
  const maths = subCalc(sheet.subjects.maths);

  const totalQ = physics.total + chemistry.total + maths.total;
  const totalAttempted = physics.attempted + chemistry.attempted + maths.attempted;
  const totalCorrect = physics.correct + chemistry.correct + maths.correct;
  const totalWrong = physics.wrong + chemistry.wrong + maths.wrong;
  const totalUnatt = physics.unattempted + chemistry.unattempted + maths.unattempted;
  const totalMarks = physics.marks + chemistry.marks + maths.marks;
  const hasMarksData =
    physics.hasAny || chemistry.hasAny || maths.hasAny;

  const strikeRate =
    totalAttempted > 0 ? (totalCorrect / totalAttempted) * 100 : null;
  const percentage =
    totalQ > 0 ? (totalCorrect / totalQ) * 100 : null;
  const scorePct =
    maxMarks > 0 && hasMarksData ? (totalMarks / maxMarks) * 100 : null;
  const negLost = totalWrong * minus;

  const wCalc = num(sheet.wrongCalc);
  const wConf = num(sheet.wrongConfused);
  const wUnk = num(sheet.wrongUnknown);
  const uTime = num(sheet.unattTime);
  const uConf = num(sheet.unattConfused);
  const uUnk = num(sheet.unattUnknown);
  const totalLostReasons = wCalc + wConf + wUnk + uTime + uConf + uUnk;

  return {
    physics,
    chemistry,
    maths,
    totalQ,
    totalAttempted,
    totalCorrect,
    totalWrong,
    totalUnatt,
    totalMarks,
    maxMarks,
    hasMarksData,
    strikeRate,
    percentage,
    scorePct,
    negLost,
    lostBreakdown: [
      { label: "Calculation / silly", count: wCalc, color: "bg-orange-400" },
      { label: "Wrong (confused)", count: wConf, color: "bg-violet-400" },
      { label: "Wrong (concept gap)", count: wUnk, color: "bg-rose-400" },
      { label: "Left (time shortage)", count: uTime, color: "bg-sky-400" },
      { label: "Left (confused)", count: uConf, color: "bg-amber-400" },
      { label: "Left (didn't know)", count: uUnk, color: "bg-slate-400" },
    ],
    totalLostReasons,
  };
}

function fmtDate(iso: string): string {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

interface SelfTestAnalysisViewProps {
  onNavigate: (route: RouteId) => void;
  isHi?: boolean;
}

const SUB_META: { key: SubKey; label: string; colorClass: string; barHex: string }[] = [
  { key: "physics", label: "PHYSICS", colorClass: "text-sky-400", barHex: "#38bdf8" },
  { key: "chemistry", label: "CHEMISTRY", colorClass: "text-rose-400", barHex: "#fb7185" },
  { key: "maths", label: "MATHS", colorClass: "text-emerald-400", barHex: "#34d399" },
];

export const SelfTestAnalysisView: React.FC<SelfTestAnalysisViewProps> = ({
  onNavigate,
  isHi = false,
}) => {
  const [sheets, setSheets] = useState<SelfTestSheet[]>(() => readSheets());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SelfTestSheet | null>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedPulse, setSavedPulse] = useState(false);

  const openNewSheet = () => {
    const fresh = createBlankSheet();
    setDraft(fresh);
    setActiveId(fresh.id);
    setDirty(false);
    setConfirmDelete(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openExisting = (s: SelfTestSheet) => {
    setDraft(JSON.parse(JSON.stringify(s)));
    setActiveId(s.id);
    setDirty(false);
    setConfirmDelete(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateDraft = (patch: Partial<SelfTestSheet>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setDirty(true);
    setConfirmDelete(false);
  };

  const updateSubField = (
    sub: SubKey,
    field: keyof SubjectStatsInput,
    value: string
  ) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subjects: {
          ...prev.subjects,
          [sub]: { ...prev.subjects[sub], [field]: value },
        },
      };
    });
    setDirty(true);
    setConfirmDelete(false);
  };

  const updateWeakArea = (
    idx: number,
    patch: Partial<WeakAreaRow>
  ) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = prev.weakAreas.map((row, i) =>
        i === idx ? { ...row, ...patch } : row
      );
      return { ...prev, weakAreas: next };
    });
    setDirty(true);
  };

  const handleSave = () => {
    if (!draft) return;
    const stamped: SelfTestSheet = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    setSheets((prev) => {
      const exists = prev.some((x) => x.id === stamped.id);
      const next = exists
        ? prev.map((x) => (x.id === stamped.id ? stamped : x))
        : [stamped, ...prev];
      writeSheets(next);
      return next;
    });
    setDraft(stamped);
    setDirty(false);
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 1600);
  };

  const handleDeleteCurrent = () => {
    if (!draft) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSheets((prev) => {
      const next = prev.filter((x) => x.id !== draft.id);
      writeSheets(next);
      return next;
    });
    setDraft(null);
    setActiveId(null);
    setDirty(false);
    setConfirmDelete(false);
  };

  const handleDeleteFromList = (id: string) => {
    setSheets((prev) => {
      const next = prev.filter((x) => x.id !== id);
      writeSheets(next);
      return next;
    });
  };

  const handleDownloadPdf = () => {
    try {
      window.print();
    } catch {
      // ignore print errors in sandboxed frames
    }
  };

  // --- OVERVIEW CHARTS ---
  const chartData = useMemo(() => {
    return [...sheets]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((s, idx) => {
        const c = computeSheet(s);
        return {
          id: s.id,
          label: s.name.trim() || `Mock ${idx + 1}`,
          date: fmtDate(s.date),
          totalMarks: c.totalMarks,
          maxMarks: c.maxMarks || 300,
          physics: c.physics.marks,
          chemistry: c.chemistry.marks,
          maths: c.maths.marks,
          strikeRate: c.strikeRate ?? 0,
          hasMarks: c.hasMarksData,
        };
      })
      .filter((d) => d.hasMarks);
  }, [sheets]);

  const maxScoreAxis = useMemo(() => {
    if (chartData.length === 0) return 300;
    return Math.max(
      ...chartData.map((d) => Math.max(d.maxMarks, d.totalMarks, 10))
    );
  }, [chartData]);

  const maxSubAxis = useMemo(() => {
    if (chartData.length === 0) return 100;
    return Math.max(
      ...chartData.map((d) => Math.max(d.physics, d.chemistry, d.maths, 10))
    );
  }, [chartData]);

  // --- TOP TOGGLE BAR ---
  const topTabBar = (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        onClick={() => onNavigate("mistakes-journal")}
        className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-full border border-slate-700/80 bg-[#0d131d] px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500 transition-colors"
      >
        <BookMarked className="h-4 w-4 text-slate-300" />
        <span>{isHi ? "Mistakes Journal" : "Mistakes Journal"}</span>
      </button>
      <button
        onClick={() => {
          setDraft(null);
          setActiveId(null);
        }}
        className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-full bg-[#d4ff00] px-4 py-2.5 text-sm font-bold text-[#0a0f00] shadow-[0_6px_24px_rgba(212,255,0,0.18)]"
      >
        <TrendingUp className="h-4 w-4 stroke-[2.5]" />
        <span>{isHi ? "Self-Test Analysis" : "Self-Test Analysis"}</span>
      </button>
    </div>
  );

  // ================= VIEW A: OVERVIEW / ALL TESTS =================
  if (!activeId || !draft) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-24">
        {topTabBar}

        <div className="pt-1">
          <h1 className="font-display text-4xl sm:text-[42px] font-bold tracking-tight text-white leading-tight">
            Self-Test{" "}
            <span className="text-[#d4ff00]">Analysis</span>
          </h1>
          <p className="mt-1.5 text-[15px] text-slate-400">
            {isHi
              ? "हर मॉक की एक शीट। बाकी चार्ट हम खुद बना देंगे।"
              : "One sheet per mock. We chart the rest."}
          </p>
        </div>

        <div className="flex flex-col items-start gap-3">
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-full border border-amber-500/60 bg-amber-500/[0.06] px-5 py-2.5 text-sm font-bold text-amber-400 hover:bg-amber-500/15 transition-colors print:hidden"
          >
            <Download className="h-4 w-4" />
            <span>{isHi ? "PDF डाउनलोड करें" : "Download PDF"}</span>
          </button>

          <button
            onClick={openNewSheet}
            className="inline-flex items-center gap-2 rounded-full bg-[#d4ff00] px-6 py-3 text-[15px] font-extrabold text-[#0a0f00] shadow-[0_6px_24px_rgba(212,255,0,0.2)] hover:brightness-95 transition-all print:hidden"
          >
            <Plus className="h-5 w-5 stroke-[2.6]" />
            <span>{isHi ? "New test analysis" : "New test analysis"}</span>
          </button>
        </div>

        {/* Trend Card 1: Score (marks) */}
        <div
          className="rounded-3xl border border-[#d4ff00]/15 p-5 sm:p-6 overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 80% 75% at 88% 15%, rgba(180,220,0,0.16), rgba(11,15,22,0.95) 68%)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-[#d4ff00]" />
            <h2 className="font-display text-lg font-bold text-white">
              Score (marks)
            </h2>
          </div>

          {chartData.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Add marks to your sheets to see this.
            </div>
          ) : (
            <div className="mt-5 flex items-end gap-3 overflow-x-auto pb-2 min-h-[160px]">
              {chartData.map((d) => {
                const h = Math.max(8, Math.round((Math.max(0, d.totalMarks) / maxScoreAxis) * 115));
                return (
                  <div key={d.id} className="flex min-w-[60px] flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs font-bold tabular-nums text-[#d4ff00]">
                      {d.totalMarks}
                    </span>
                    <div className="flex h-[120px] w-full max-w-[44px] items-end rounded-t-xl bg-white/[0.04] overflow-hidden">
                      <div
                        className="w-full rounded-t-xl bg-[#d4ff00] transition-all"
                        style={{ height: `${h}px` }}
                      />
                    </div>
                    <span className="max-w-[78px] truncate text-[11px] font-medium text-slate-300">
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Trend Card 2: Marks by subject */}
        <div
          className="rounded-3xl border border-violet-400/15 p-5 sm:p-6 overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 80% 75% at 88% 15%, rgba(167,139,250,0.18), rgba(11,15,22,0.95) 68%)",
          }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-violet-400" />
              <h2 className="font-display text-lg font-bold text-white">
                Marks by subject
              </h2>
            </div>
            {chartData.length > 0 && (
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="text-sky-400">● Physics</span>
                <span className="text-rose-400">● Chemistry</span>
                <span className="text-emerald-400">● Maths</span>
              </div>
            )}
          </div>

          {chartData.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Add marks to your sheets to see this.
            </div>
          ) : (
            <div className="mt-5 flex items-end gap-4 overflow-x-auto pb-2 min-h-[160px]">
              {chartData.map((d) => {
                const hp = Math.max(4, Math.round((Math.max(0, d.physics) / maxSubAxis) * 110));
                const hc = Math.max(4, Math.round((Math.max(0, d.chemistry) / maxSubAxis) * 110));
                const hm = Math.max(4, Math.round((Math.max(0, d.maths) / maxSubAxis) * 110));
                return (
                  <div key={d.id} className="flex min-w-[74px] flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-[116px] items-end gap-1">
                      <div className="w-3 rounded-t bg-sky-400" style={{ height: `${hp}px` }} title={`Physics: ${d.physics}`} />
                      <div className="w-3 rounded-t bg-rose-400" style={{ height: `${hc}px` }} title={`Chemistry: ${d.chemistry}`} />
                      <div className="w-3 rounded-t bg-emerald-400" style={{ height: `${hm}px` }} title={`Maths: ${d.maths}`} />
                    </div>
                    <span className="max-w-[78px] truncate text-[11px] font-medium text-slate-300">
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Trend Card 3: Accuracy (strike rate) */}
        <div
          className="rounded-3xl border border-sky-400/15 p-5 sm:p-6 overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 80% 75% at 88% 15%, rgba(56,189,248,0.18), rgba(11,15,22,0.95) 68%)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-sky-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Accuracy (strike rate)
            </h2>
          </div>

          {chartData.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Add marks to your sheets to see this.
            </div>
          ) : (
            <div className="mt-5 flex items-end gap-3 overflow-x-auto pb-2 min-h-[160px]">
              {chartData.map((d) => {
                const h = Math.max(8, Math.round((Math.min(100, Math.max(0, d.strikeRate)) / 100) * 115));
                return (
                  <div key={d.id} className="flex min-w-[60px] flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs font-bold tabular-nums text-sky-400">
                      {Math.round(d.strikeRate)}%
                    </span>
                    <div className="flex h-[120px] w-full max-w-[44px] items-end rounded-t-xl bg-white/[0.04] overflow-hidden">
                      <div
                        className="w-full rounded-t-xl bg-sky-400 transition-all"
                        style={{ height: `${h}px` }}
                      />
                    </div>
                    <span className="max-w-[78px] truncate text-[11px] font-medium text-slate-300">
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved sheets list */}
        {sheets.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Saved test sheets ({sheets.length})
            </h3>
            {sheets.map((s) => {
              const c = computeSheet(s);
              return (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0d131d] px-4 py-3.5 hover:border-slate-700 transition-colors"
                >
                  <button
                    onClick={() => openExisting(s)}
                    className="flex-1 min-w-[180px] text-left"
                  >
                    <div className="font-display text-base font-bold text-white">
                      {s.name.trim() || "Untitled Mock Test"}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      {fmtDate(s.date)}
                      {c.hasMarksData ? ` · ${c.totalMarks}/${c.maxMarks || "—"} marks` : ""}
                      {c.strikeRate !== null ? ` · ${Math.round(c.strikeRate)}% accuracy` : ""}
                    </div>
                  </button>
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={() => openExisting(s)}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#d4ff00]/60 hover:text-[#d4ff00]"
                    >
                      Open
                    </button>
                    <button
                      onClick={() => handleDeleteFromList(s.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-rose-400 hover:bg-rose-500/15"
                      aria-label="Delete sheet"
                    >
                      <Trash2 className="h-4 w-4" />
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

  // ================= VIEW B: TEST REVIEW & ANALYSIS EDITOR =================
  const calc = computeSheet(draft);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-5 sm:px-6 pb-24">
      <div className="pt-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Test review &amp;{" "}
          <span className="text-[#d4ff00]">analysis</span>
        </h1>
      </div>

      {/* Sticky Action Bar */}
      <div className="sticky top-0 z-20 -mx-4 px-4 py-2.5 bg-[#070b12]/95 backdrop-blur-md border-y border-slate-800/80 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setDraft(null);
              setActiveId(null);
              setConfirmDelete(false);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All tests</span>
          </button>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            {dirty ? (
              <span className="text-amber-300">Unsaved</span>
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>{savedPulse ? "Saved!" : "Saved"}</span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#d4ff00] px-4 py-2 text-sm font-extrabold text-[#0a0f00] hover:brightness-95"
          >
            <Save className="h-4 w-4 stroke-[2.5]" />
            <span>Save</span>
          </button>
          <button
            onClick={openNewSheet}
            className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:border-slate-500"
          >
            <Plus className="h-4 w-4" />
            <span>New</span>
          </button>
          <button
            onClick={handleDeleteCurrent}
            className={`flex h-9 items-center justify-center rounded-full px-2.5 text-xs font-bold transition-colors ${
              confirmDelete
                ? "bg-rose-500 text-white"
                : "text-rose-400 hover:bg-rose-500/15"
            }`}
            title={confirmDelete ? "Tap again to delete" : "Delete sheet"}
            aria-label="Delete sheet"
          >
            <Trash2 className="h-4 w-4" />
            {confirmDelete && <span className="ml-1">Sure?</span>}
          </button>
        </div>
      </div>

      {/* Meta Form Card */}
      <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            TEST NAME / CODE
          </label>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => updateDraft({ name: e.target.value })}
            placeholder="e.g. JEE Main Mock 12"
            className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              DATE
            </label>
            <input
              type="date"
              value={draft.date}
              onChange={(e) => updateDraft({ date: e.target.value })}
              className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              MAX MARKS
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={draft.maxMarks}
              onChange={(e) => updateDraft({ maxMarks: e.target.value })}
              placeholder="300"
              className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              START TIME
            </label>
            <input
              type="time"
              value={draft.startTime}
              onChange={(e) => updateDraft({ startTime: e.target.value })}
              className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              END TIME
            </label>
            <input
              type="time"
              value={draft.endTime}
              onChange={(e) => updateDraft({ endTime: e.target.value })}
              className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live SCORE Summary Card */}
      <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          SCORE
        </div>
        <div className="font-display text-3xl font-bold text-[#d4ff00] tabular-nums">
          {calc.hasMarksData ? `${calc.totalMarks} / ${calc.maxMarks || "—"}` : "—"}
        </div>
        <div className="text-sm text-slate-400">
          {calc.scorePct !== null
            ? `${calc.scorePct.toFixed(1)}% of max marks`
            : "Add max marks above"}
        </div>
        <div className="pt-2 text-xs text-slate-400">Strike rate</div>
        <div className="font-display text-lg font-bold text-white tabular-nums">
          {calc.strikeRate !== null ? `${calc.strikeRate.toFixed(1)}%` : "—"}
        </div>
      </div>

      {/* Questions by subject Stacked Bars */}
      <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">
          Questions by subject
        </h2>
        <div className="space-y-4">
          {SUB_META.map((m) => {
            const st = calc[m.key];
            const denom = Math.max(1, st.total || st.correct + st.wrong + st.unattempted);
            const cPct = st.total > 0 || st.correct > 0 ? (st.correct / denom) * 100 : 0;
            const wPct = st.total > 0 || st.wrong > 0 ? (st.wrong / denom) * 100 : 0;
            const uPct = Math.max(0, 100 - cPct - wPct);
            const showEmpty = st.total === 0 && st.correct === 0 && st.wrong === 0;
            return (
              <div key={m.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-semibold capitalize ${m.colorClass}`}>
                    {m.key === "physics" ? "Physics" : m.key === "chemistry" ? "Chemistry" : "Maths"}
                  </span>
                  <span className="text-xs font-medium text-slate-300 tabular-nums">
                    {st.correct} ✓ · {st.wrong} × · {st.unattempted} left
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  {!showEmpty && (
                    <>
                      <div className="h-full bg-emerald-400 transition-all" style={{ width: `${cPct}%` }} />
                      <div className="h-full bg-rose-500 transition-all" style={{ width: `${wPct}%` }} />
                      <div className="h-full bg-slate-600/70 transition-all" style={{ width: `${uPct}%` }} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Correct
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Wrong
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> Unattempted
          </span>
        </div>
      </div>

      {/* Why marks were lost */}
      <div className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-white">
          Why marks were lost
        </h2>
        {calc.totalLostReasons === 0 ? (
          <p className="text-sm text-slate-400">
            Fill in sections 2 and 3 to see this.
          </p>
        ) : (
          <div className="space-y-2.5 pt-1">
            {calc.lostBreakdown
              .filter((r) => r.count > 0)
              .map((r) => {
                const pct = Math.round((r.count / calc.totalLostReasons) * 100);
                return (
                  <div key={r.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium">{r.label}</span>
                      <span className="text-slate-400 tabular-nums">
                        {r.count} Qs ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div className={`h-full rounded-full ${r.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* SECTION 1: Test analysis */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-5">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            1
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Test analysis
          </h2>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[520px] border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="text-left pb-1 pr-3">PARAMETER</th>
                <th className="text-center pb-1 px-1.5 text-sky-400">PHYSICS</th>
                <th className="text-center pb-1 px-1.5 text-rose-400">CHEMISTRY</th>
                <th className="text-center pb-1 px-1.5 text-emerald-400">MATHS</th>
                <th className="text-center pb-1 pl-1.5 text-amber-300">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  { key: "total", label: "Total questions", totalVal: calc.totalQ },
                  { key: "attempted", label: "Attempted", totalVal: calc.totalAttempted },
                  { key: "correct", label: "Correct", totalVal: calc.totalCorrect },
                  { key: "wrong", label: "Wrong", totalVal: calc.totalWrong },
                ] as { key: keyof SubjectStatsInput; label: string; totalVal: number }[]
              ).map((row) => (
                <tr key={row.key}>
                  <td className="pr-3 font-medium text-slate-100 whitespace-nowrap">
                    {row.label}
                  </td>
                  {SUB_META.map((m) => (
                    <td key={m.key} className="px-1.5">
                      <input
                        type="number"
                        inputMode="numeric"
                        value={draft.subjects[m.key][row.key]}
                        onChange={(e) => updateSubField(m.key, row.key, e.target.value)}
                        className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-3 py-2 text-center text-sm text-white tabular-nums focus:border-[#d4ff00] focus:outline-none"
                      />
                    </td>
                  ))}
                  <td className="pl-1.5 text-center font-bold text-slate-200 tabular-nums">
                    {calc.hasMarksData ? row.totalVal : "—"}
                  </td>
                </tr>
              ))}

              {/* Unattempted auto row */}
              <tr>
                <td className="pr-3 py-1.5">
                  <div className="font-medium text-slate-100">Unattempted</div>
                  <div className="text-[11px] text-slate-500">(auto)</div>
                </td>
                {SUB_META.map((m) => (
                  <td key={m.key} className="px-1.5 text-center font-semibold text-slate-300 tabular-nums">
                    {calc[m.key].hasAny ? calc[m.key].unattempted : "—"}
                  </td>
                ))}
                <td className="pl-1.5 text-center font-bold text-slate-200 tabular-nums">
                  {calc.hasMarksData ? calc.totalUnatt : "—"}
                </td>
              </tr>

              {/* Marks scored row */}
              <tr>
                <td className="pr-3 py-1.5">
                  <div className="font-medium text-slate-100">Marks scored</div>
                  <div className="text-[11px] text-slate-500">(auto if blank)</div>
                </td>
                {SUB_META.map((m) => (
                  <td key={m.key} className="px-1.5">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={draft.subjects[m.key].marksOverride}
                      onChange={(e) => updateSubField(m.key, "marksOverride", e.target.value)}
                      placeholder={
                        calc[m.key].hasAny ? String(calc[m.key].autoMarks) : ""
                      }
                      className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-3 py-2 text-center text-sm text-white placeholder:text-slate-500 tabular-nums focus:border-[#d4ff00] focus:outline-none"
                    />
                  </td>
                ))}
                <td className="pl-1.5 text-center font-extrabold text-[#d4ff00] tabular-nums">
                  {calc.hasMarksData ? calc.totalMarks : "—"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Marking scheme */}
        <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
          <div className="text-sm text-slate-300">Marking scheme: +</div>
          <input
            type="number"
            inputMode="numeric"
            value={draft.markPlus}
            onChange={(e) => updateDraft({ markPlus: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-2.5 text-center text-sm font-bold text-white tabular-nums focus:border-[#d4ff00] focus:outline-none"
          />
          <div className="text-sm text-slate-300">per correct, −</div>
          <input
            type="number"
            inputMode="numeric"
            value={draft.markMinus}
            onChange={(e) => updateDraft({ markMinus: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-2.5 text-center text-sm font-bold text-white tabular-nums focus:border-[#d4ff00] focus:outline-none"
          />
          <div className="text-sm text-slate-300">per wrong</div>
        </div>

        {/* 3 Computed KPI Cards */}
        <div className="space-y-3 pt-2">
          <div className="rounded-2xl border border-slate-800 bg-[#080c13] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              STRIKE RATE
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-[#d4ff00] tabular-nums">
              {calc.strikeRate !== null ? `${calc.strikeRate.toFixed(1)}%` : "—"}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Correct ÷ attempted × 100
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#080c13] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              PERCENTAGE
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-[#d4ff00] tabular-nums">
              {calc.percentage !== null ? `${calc.percentage.toFixed(1)}%` : "—"}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Correct ÷ total questions × 100
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#080c13] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              MARKS LOST TO NEGATIVES
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-rose-400 tabular-nums">
              {calc.hasMarksData ? `−${calc.negLost}` : "—"}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Wrong × marks cut per wrong
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Wrong answers */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            2
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Wrong answers
          </h2>
        </div>

        {(
          [
            {
              key: "wrongCalc" as const,
              title: "Knew the concept, made a calculation / silly mistake",
              hint: "→ Recheck steps, units, signs and arithmetic",
            },
            {
              key: "wrongConfused" as const,
              title: "Knew the concept but got confused",
              hint: "→ Revise the concept and practise similar questions",
            },
            {
              key: "wrongUnknown" as const,
              title: "Didn't know the concept / couldn't solve it even after the test",
              hint: "→ Learn the topic again from the basics",
            },
          ]
        ).map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 py-1">
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium text-slate-100 leading-snug">
                {item.title}
              </div>
              <div className="mt-1 text-xs text-slate-400">{item.hint}</div>
            </div>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={draft[item.key]}
              onChange={(e) => updateDraft({ [item.key]: e.target.value })}
              className="w-20 shrink-0 rounded-xl border border-slate-700/80 bg-[#080c13] px-3 py-3 text-center text-base font-bold text-white tabular-nums focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
        ))}
      </section>

      {/* SECTION 3: Unattempted questions */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            3
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Unattempted questions
          </h2>
        </div>

        {(
          [
            {
              key: "unattTime" as const,
              title: "Knew it, but ran out of time",
              hint: "→ Improve speed and question selection",
            },
            {
              key: "unattConfused" as const,
              title: "Knew it, but got confused",
              hint: "→ Strengthen concepts and decision-making",
            },
            {
              key: "unattUnknown" as const,
              title: "Didn't know it / couldn't solve it even after the test",
              hint: "→ Add the topic to your revision list",
            },
          ]
        ).map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 py-1">
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium text-slate-100 leading-snug">
                {item.title}
              </div>
              <div className="mt-1 text-xs text-slate-400">{item.hint}</div>
            </div>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={draft[item.key]}
              onChange={(e) => updateDraft({ [item.key]: e.target.value })}
              className="w-20 shrink-0 rounded-xl border border-slate-700/80 bg-[#080c13] px-3 py-3 text-center text-base font-bold text-white tabular-nums focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
        ))}
      </section>

      {/* SECTION 4: Error pattern summary */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            4
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Error pattern summary
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          Write the question numbers in each group, e.g. 4, 17, 23.
        </p>

        {(
          [
            {
              key: "errCalcNums" as const,
              label: "Calculation / silly",
              dot: "bg-orange-400",
              sub: "Accuracy problem",
            },
            {
              key: "errConfusedNums" as const,
              label: "Conceptual confusion",
              dot: "bg-violet-400",
              sub: "Concept-clarity problem",
            },
            {
              key: "errKnowledgeNums" as const,
              label: "Knowledge gap",
              dot: "bg-rose-400",
              sub: "Revision / learning problem",
            },
            {
              key: "errTimeNums" as const,
              label: "Time shortage",
              dot: "bg-sky-400",
              sub: "Speed / time-management problem",
            },
          ]
        ).map((item) => (
          <div key={item.key} className="space-y-1.5">
            <div className="flex items-center gap-2 text-[15px] font-semibold text-white">
              <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
              <span>{item.label}</span>
            </div>
            <input
              type="text"
              value={draft[item.key]}
              onChange={(e) => updateDraft({ [item.key]: e.target.value })}
              placeholder="Question numbers"
              className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
            />
            <div className="text-xs text-slate-500">{item.sub}</div>
          </div>
        ))}
      </section>

      {/* SECTION 5: Behaviour & decision reflection */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            5
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Decision &amp; time check
          </h2>
        </div>

        <div className="space-y-1.5">
          <div className="text-sm font-medium text-slate-200">
            Time split across subjects / paper order
          </div>
          <input
            type="text"
            value={draft.timeSplitNote}
            onChange={(e) => updateDraft({ timeSplitNote: e.target.value })}
            placeholder="e.g. Chem 35m → Phy 65m → Maths 80m"
            className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
          />
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="text-[15px] font-medium text-slate-100">
            Did I change a correct answer for no good reason?
          </div>
          <div className="flex items-center gap-2">
            {(["yes", "no"] as const).map((val) => {
              const active = draft.changedAnswer === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => updateDraft({ changedAnswer: val })}
                  className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "border-[#d4ff00] bg-[#d4ff00] text-[#0a0f00]"
                      : "border-slate-700 bg-[#080c13] text-slate-200 hover:border-slate-500"
                  }`}
                >
                  {val === "yes" ? "Yes" : "No"}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={draft.changedObservation}
            onChange={(e) => updateDraft({ changedObservation: e.target.value })}
            placeholder="Your observation"
            className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
          />
        </div>
      </section>

      {/* SECTION 6: Weak areas to improve */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            6
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Weak areas to improve
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          Write the exact chapter, sub-topic or skill, not just the subject.
        </p>

        <div className="space-y-4">
          {draft.weakAreas.map((row, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-800/90 bg-[#080c13]/70 p-4 space-y-3"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-extrabold text-white">
                {idx + 1}
              </span>
              <select
                value={row.subject}
                onChange={(e) =>
                  updateWeakArea(idx, {
                    subject: e.target.value as WeakAreaRow["subject"],
                  })
                }
                className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-3.5 py-2.5 text-sm text-white focus:border-[#d4ff00] focus:outline-none"
              >
                <option value="">Subject</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Maths">Maths</option>
              </select>
              <input
                type="text"
                value={row.chapterTopic}
                onChange={(e) =>
                  updateWeakArea(idx, { chapterTopic: e.target.value })
                }
                placeholder="Chapter / topic"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
              />
              <input
                type="text"
                value={row.reason}
                onChange={(e) => updateWeakArea(idx, { reason: e.target.value })}
                placeholder="Reason"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
              />
              <input
                type="text"
                value={row.plannedAction}
                onChange={(e) =>
                  updateWeakArea(idx, { plannedAction: e.target.value })
                }
                placeholder="Planned action"
                className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 7: Action plan for the next test */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d4ff00] text-sm font-extrabold text-[#0a0f00]">
            7
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Action plan for the next test
          </h2>
        </div>

        {(
          [
            {
              key: "planConcepts" as const,
              label: "Concepts to revise before the next test",
            },
            {
              key: "planQuestionTypes" as const,
              label: "Question types to practise",
            },
            {
              key: "planAccuracy" as const,
              label: "Calculation / accuracy improvement",
            },
            {
              key: "planTimeMgmt" as const,
              label: "Time-management strategy",
            },
            {
              key: "planRetest" as const,
              label: "Topics to re-test / re-practise",
            },
          ]
        ).map((item) => (
          <div key={item.key} className="space-y-1.5">
            <label className="block text-[15px] font-medium text-slate-100">
              {item.label}
            </label>
            <input
              type="text"
              value={draft[item.key]}
              onChange={(e) => updateDraft({ [item.key]: e.target.value })}
              placeholder="Target / plan"
              className="w-full rounded-xl border border-slate-700/80 bg-[#080c13] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#d4ff00] focus:outline-none"
            />
          </div>
        ))}
      </section>
    </div>
  );
};
