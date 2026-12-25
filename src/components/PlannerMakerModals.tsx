import React, { useMemo, useState } from "react";
import {
  Atom,
  Calendar,
  Check,
  Columns3,
  FlaskConical,
  Layers,
  ListOrdered,
  Minus,
  Plus,
  Search,
  Shuffle,
  Sigma,
  X,
} from "lucide-react";
import {
  STAGE_COLOR_CYCLE,
  addDays,
  estimateLecturesForChapter,
  generateBatchSchedule,
  getAllCatalogChapters,
  toLocalDateKey,
  type BatchPlan,
  type ChapterTracker,
  type PlannerSubjectTab,
  type TrackerStage,
} from "../data/plannerMakerStore";

const STAGE_STYLE: Record<
  TrackerStage["color"],
  { border: string; bg: string; badge: string }
> = {
  sky: {
    border: "border-sky-400/60",
    bg: "bg-sky-500/15",
    badge: "bg-sky-400 text-slate-950",
  },
  violet: {
    border: "border-violet-400/60",
    bg: "bg-violet-500/15",
    badge: "bg-violet-400 text-slate-950",
  },
  amber: {
    border: "border-amber-400/60",
    bg: "bg-amber-500/15",
    badge: "bg-amber-400 text-slate-950",
  },
  emerald: {
    border: "border-emerald-400/60",
    bg: "bg-emerald-500/15",
    badge: "bg-emerald-400 text-slate-950",
  },
  pink: {
    border: "border-pink-400/60",
    bg: "bg-pink-500/15",
    badge: "bg-pink-400 text-slate-950",
  },
  lime: {
    border: "border-lime-400/60",
    bg: "bg-lime-500/15",
    badge: "bg-lime-400 text-slate-950",
  },
};

const SUBJECT_TABS: {
  id: PlannerSubjectTab;
  label: string;
  activeClass: string;
  textClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "Physics",
    label: "Physics",
    activeClass: "bg-sky-400 text-slate-950",
    textClass: "text-sky-400",
    icon: Atom,
  },
  {
    id: "Chemistry",
    label: "Chemistry",
    activeClass: "bg-emerald-400 text-slate-950",
    textClass: "text-emerald-400",
    icon: FlaskConical,
  },
  {
    id: "Maths",
    label: "Maths",
    activeClass: "bg-violet-400 text-slate-950",
    textClass: "text-violet-400",
    icon: Sigma,
  },
  {
    id: "Other",
    label: "Other",
    activeClass: "bg-amber-400 text-slate-950",
    textClass: "text-amber-400",
    icon: Layers,
  },
];

// --- NEW TRACKER MODAL (Matches Screenshots 080442 & 080452) ---
interface NewTrackerModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (tracker: ChapterTracker) => void;
}

export const NewTrackerModal: React.FC<NewTrackerModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const catalog = useMemo(() => getAllCatalogChapters(), []);
  const [name, setName] = useState("");
  const [targetDate, setTargetDate] = useState(() => addDays(toLocalDateKey(), 90));
  const [stages, setStages] = useState<TrackerStage[]>([
    { id: "st-theory", name: "Theory", color: "sky" },
    { id: "st-dpp", name: "DPP", color: "violet" },
    { id: "st-pyqs", name: "PYQs", color: "amber" },
    { id: "st-rev1", name: "Revision 1", color: "emerald" },
    { id: "st-rev2", name: "Revision 2", color: "pink" },
  ]);
  const [newStage, setNewStage] = useState("");
  const [subTab, setSubTab] = useState<PlannerSubjectTab>("Physics");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [customInput, setCustomInput] = useState("");
  const [customChapters, setCustomChapters] = useState<
    { id: string; name: string; subject: PlannerSubjectTab; classLevel: 11 | 12 | "Basic" }[]
  >([]);

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((c) => {
      if (subTab !== "Other" && c.subject !== subTab) return false;
      if (subTab === "Other") return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q);
    });
  }, [catalog, subTab, search]);

  if (!open) return null;

  const addStageByName = (label: string) => {
    const clean = label.trim();
    if (!clean) return;
    if (stages.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
    const color = STAGE_COLOR_CYCLE[stages.length % STAGE_COLOR_CYCLE.length];
    setStages((prev) => [
      ...prev,
      { id: `st-${Date.now()}-${prev.length}`, name: clean, color },
    ]);
    setNewStage("");
  };

  const bulkToggle = (predicate: (c: (typeof catalog)[number]) => boolean) => {
    const matches = catalog.filter((c) => c.subject === subTab && predicate(c));
    setSelectedIds((prev) => {
      const next = { ...prev };
      for (const m of matches) next[m.id] = true;
      return next;
    });
  };

  const handleAddCustom = () => {
    const lines = customInput
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const items = lines.map((l, idx) => ({
      id: `cust-tr-${Date.now()}-${idx}`,
      name: l,
      subject: subTab,
      classLevel: "Basic" as const,
    }));
    setCustomChapters((prev) => [...prev, ...items]);
    setSelectedIds((prev) => {
      const next = { ...prev };
      items.forEach((it) => {
        next[it.id] = true;
      });
      return next;
    });
    setCustomInput("");
  };

  const handleCreate = () => {
    const allPool = [
      ...catalog.map((c) => ({
        id: c.id,
        name: c.name,
        subject: c.subject,
        classLevel: c.classLevel,
      })),
      ...customChapters,
    ];
    const picked = allPool.filter((c) => selectedIds[c.id]);
    const finalChapters =
      picked.length > 0
        ? picked
        : catalog.filter((c) => c.subject === "Physics").slice(0, 6);

    const tracker: ChapterTracker = {
      id: `tr-${Date.now()}`,
      name: name.trim() || "JEE Main 2027 full syllabus",
      targetDate: targetDate || addDays(toLocalDateKey(), 90),
      stages: stages.length > 0 ? stages : [{ id: "st-1", name: "Theory", color: "sky" }],
      chapters: finalChapters.map((c) => ({
        id: c.id,
        name: c.name,
        subject: c.subject,
        classLevel: c.classLevel,
        stagesDone: {},
      })),
      createdAt: new Date().toISOString(),
    };
    onCreate(tracker);
    setName("");
    setSelectedIds({});
    setCustomChapters([]);
    onClose();
  };

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-700/80 bg-[#0b1019] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-gradient-to-r from-[#1c260b] to-[#0b1019] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#c8f028] text-slate-950">
              <ListOrdered className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-white">
              New tracker
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="JEE Main 2027 full syllabus"
              className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c8f028] focus:outline-none"
            />
          </div>

          {/* Target Date */}
          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              Target Date
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-4 py-3 text-sm text-white focus:border-[#c8f028] focus:outline-none"
            />
          </div>

          {/* Stage Columns */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                <Columns3 className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Stage Columns
              </span>
              <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-xs font-bold text-violet-300">
                {stages.length}
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <div className="flex flex-wrap gap-2">
              {stages.map((st, idx) => {
                const c = STAGE_STYLE[st.color];
                return (
                  <span
                    key={st.id}
                    className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 text-xs font-bold text-white ${c.border} ${c.bg}`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${c.badge}`}
                    >
                      {idx + 1}
                    </span>
                    <span>{st.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setStages((prev) => prev.filter((x) => x.id !== st.id))
                      }
                      className="text-slate-300 hover:text-white pr-1"
                      aria-label={`Remove ${st.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addStageByName(newStage);
                  }
                }}
                placeholder="Add stage"
                className="flex-1 rounded-full border border-dashed border-slate-600 bg-[#0e1522] px-4 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#c8f028] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addStageByName(newStage)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 hover:border-[#c8f028]"
                aria-label="Add stage"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {["Notes", "Module", "Mock test", "Revision 3"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addStageByName(preset)}
                  className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-[#c8f028] hover:text-white"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Add Chapters */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
                <Atom className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Add Chapters ({selectedCount} selected)
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0d1422] p-3.5 space-y-3">
              {/* Subject Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_TABS.map((t) => {
                  const Icon = t.icon;
                  const active = subTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSubTab(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? t.activeClass
                          : `bg-transparent ${t.textClass} hover:bg-slate-800/70`
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {subTab === "Other" ? (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Your own chapters, one per line"
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1019] p-3 text-xs text-white placeholder:text-slate-500 focus:border-[#c8f028] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustom}
                    className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300"
                  >
                    + Add custom chapters
                  </button>
                </div>
              ) : (
                <>
                  {/* Search */}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sky-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={`Search ${subTab} chapters`}
                      className="w-full rounded-xl border border-slate-700 bg-[#0b1019] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  {/* Quick Add Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => bulkToggle((c) => c.classLevel === "Basic")}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400"
                    >
                      + Basics
                    </button>
                    <button
                      type="button"
                      onClick={() => bulkToggle((c) => c.classLevel === 11)}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400"
                    >
                      + All Class 11
                    </button>
                    <button
                      type="button"
                      onClick={() => bulkToggle((c) => c.classLevel === 12)}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400"
                    >
                      + All Class 12
                    </button>
                    <button
                      type="button"
                      onClick={() => bulkToggle((c) => c.priority === "High")}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-rose-400"
                    >
                      + High priority
                    </button>
                    <button
                      type="button"
                      onClick={() => bulkToggle((c) => c.priority === "Medium")}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400"
                    >
                      + Medium priority
                    </button>
                    <button
                      type="button"
                      onClick={() => bulkToggle((c) => c.priority === "Low")}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-slate-400"
                    >
                      + Low priority
                    </button>
                  </div>

                  {/* Checklist */}
                  <div className="max-h-52 overflow-y-auto divide-y divide-slate-800/70 pr-1">
                    {filteredChapters.map((c) => {
                      const checked = Boolean(selectedIds[c.id]);
                      const dotColor =
                        c.classLevel === "Basic"
                          ? "bg-slate-400"
                          : c.priority === "High"
                          ? "bg-rose-400"
                          : c.priority === "Medium"
                          ? "bg-amber-400"
                          : "bg-slate-500";
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setSelectedIds((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                          }
                          className="flex w-full items-center justify-between gap-2 py-2.5 text-left hover:bg-slate-800/40 px-1.5 rounded-lg"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                                  : "border-slate-600"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
                            <span className="truncate text-xs sm:text-sm text-slate-100">
                              {c.name}
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                            {c.classLevel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-slate-800 bg-[#090d16] px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-slate-700 bg-slate-900 py-3 text-sm font-bold text-slate-200 hover:border-slate-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="flex-[1.5] rounded-2xl bg-[#c8f028] py-3 text-sm font-extrabold text-slate-950 hover:brightness-105"
          >
            Create tracker
          </button>
        </div>
      </div>
    </div>
  );
};

// --- NEW BATCH PLAN MODAL (Matches Screenshots 080515 & 080521) ---
interface NewBatchPlanModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (batch: BatchPlan) => void;
}

const WEEK_DAYS = [
  { label: "Mon", dow: 1 },
  { label: "Tue", dow: 2 },
  { label: "Wed", dow: 3 },
  { label: "Thu", dow: 4 },
  { label: "Fri", dow: 5 },
  { label: "Sat", dow: 6 },
  { label: "Sun", dow: 0 },
];

export const NewBatchPlanModal: React.FC<NewBatchPlanModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const catalog = useMemo(() => getAllCatalogChapters(), []);
  const [batchName, setBatchName] = useState("");
  const [startDate, setStartDate] = useState(() => toLocalDateKey());
  const [finishBy, setFinishBy] = useState(() => addDays(toLocalDateKey(), 60));
  const [lecturesPerDay, setLecturesPerDay] = useState(2);
  const [classDays, setClassDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [orderMode, setOrderMode] = useState<"subjects-together" | "chapter-by-chapter">(
    "subjects-together"
  );
  const [subTab, setSubTab] = useState<PlannerSubjectTab>("Physics");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [customLines, setCustomLines] = useState("");

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((c) => {
      if (subTab === "Other" || c.subject !== subTab) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q);
    });
  }, [catalog, subTab, search]);

  const parsedCustomChapters = useMemo(() => {
    return customLines
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((name, idx) => ({
        id: `custom-ch-${idx}-${name.toLowerCase().replace(/\s+/g, "-")}`,
        name,
        subject: subTab,
        lecturesCount: estimateLecturesForChapter(name),
      }));
  }, [customLines, subTab]);

  const totalSelectedLectures = useMemo(() => {
    const fromCatalog = catalog
      .filter((c) => selectedIds[c.id])
      .reduce((acc, c) => acc + estimateLecturesForChapter(c.name), 0);
    const fromCustom = parsedCustomChapters.reduce((acc, c) => acc + c.lecturesCount, 0);
    return fromCatalog + fromCustom;
  }, [catalog, selectedIds, parsedCustomChapters]);

  if (!open) return null;

  const toggleDay = (dow: number) => {
    setClassDays((prev) =>
      prev.includes(dow)
        ? prev.length > 1
          ? prev.filter((d) => d !== dow)
          : prev
        : [...prev, dow]
    );
  };

  const bulkAdd = (pred: (c: (typeof catalog)[number]) => boolean) => {
    const hits = catalog.filter((c) => c.subject === subTab && pred(c));
    setSelectedIds((prev) => {
      const next = { ...prev };
      hits.forEach((h) => {
        next[h.id] = true;
      });
      return next;
    });
  };

  const handleCreate = () => {
    const picked = [
      ...catalog
        .filter((c) => selectedIds[c.id])
        .map((c) => ({ id: c.id, name: c.name, subject: c.subject })),
      ...parsedCustomChapters.map((c) => ({
        id: c.id,
        name: c.name,
        subject: c.subject,
        lecturesCount: c.lecturesCount,
      })),
    ];

    const finalList =
      picked.length > 0
        ? picked
        : catalog
            .filter((c) => c.classLevel === 11)
            .slice(0, 6)
            .map((c) => ({ id: c.id, name: c.name, subject: c.subject }));

    const lectures = generateBatchSchedule({
      selectedChapters: finalList,
      startDate,
      lecturesPerDay,
      classDays,
      orderMode,
    });

    const lastDate =
      lectures[lectures.length - 1]?.scheduledDate ?? finishBy ?? addDays(startDate, 30);

    onCreate({
      id: `batch-${Date.now()}`,
      name: batchName.trim() || "Arjuna JEE Batch",
      startDate,
      finishBy: finishBy || lastDate,
      lecturesPerDay,
      classDays,
      orderMode,
      lectures,
      createdAt: new Date().toISOString(),
    });
    setBatchName("");
    setSelectedIds({});
    setCustomLines("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-700/80 bg-[#0b1019] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-gradient-to-r from-[#1c260b] to-[#0b1019] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#c8f028] text-slate-950">
              <ListOrdered className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-white truncate">
              New batch plan
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-300 tabular-nums">
              {totalSelectedLectures} lectures
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Batch Name
            </label>
            <input
              type="text"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="e.g. Allen Enthusiast 2027"
              className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c8f028] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                Start
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-3 py-2.5 text-xs sm:text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                Finish By
              </label>
              <input
                type="date"
                value={finishBy}
                onChange={(e) => setFinishBy(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-3 py-2.5 text-xs sm:text-sm text-white"
              />
            </div>
          </div>

          {/* Lectures per day */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Lectures a class day
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setLecturesPerDay((n) => Math.max(1, n - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 hover:border-[#c8f028]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono-num text-2xl font-extrabold text-[#c8f028] w-8 text-center">
                {lecturesPerDay}
              </span>
              <button
                type="button"
                onClick={() => setLecturesPerDay((n) => Math.min(8, n + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 hover:border-[#c8f028]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Class Days */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Class Days
            </div>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((wd) => {
                const active = classDays.includes(wd.dow);
                return (
                  <button
                    key={wd.label}
                    type="button"
                    onClick={() => toggleDay(wd.dow)}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border text-xs font-extrabold transition-colors ${
                      active
                        ? "border-sky-400 bg-sky-400 text-slate-950"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    {wd.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Order Mode */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setOrderMode("subjects-together")}
              className={`rounded-2xl border p-3.5 text-left transition-colors flex items-start gap-2.5 ${
                orderMode === "subjects-together"
                  ? "border-violet-400/70 bg-violet-500/15"
                  : "border-slate-800 bg-[#0d1422]"
              }`}
            >
              <Shuffle className="h-4 w-4 shrink-0 text-violet-300 mt-1" />
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-white">
                  Subjects together
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  P, C, M in turn
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setOrderMode("chapter-by-chapter")}
              className={`rounded-2xl border p-3.5 text-left transition-colors flex items-start gap-2.5 ${
                orderMode === "chapter-by-chapter"
                  ? "border-violet-400/70 bg-violet-500/15"
                  : "border-slate-800 bg-[#0d1422]"
              }`}
            >
              <ListOrdered className="h-4 w-4 shrink-0 text-sky-300 mt-1" />
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-white">
                  Chapter by chapter
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  In your order
                </div>
              </div>
            </button>
          </div>

          {/* Chapter Picker */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1422] p-3.5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {SUBJECT_TABS.map((t) => {
                const Icon = t.icon;
                const active = subTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSubTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                      active
                        ? t.activeClass
                        : `bg-transparent ${t.textClass} hover:bg-slate-800/70`
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {subTab !== "Other" && (
              <>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sky-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${subTab}`}
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1019] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => bulkAdd((c) => c.classLevel === "Basic")}
                    className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200"
                  >
                    + Basics
                  </button>
                  <button
                    type="button"
                    onClick={() => bulkAdd((c) => c.classLevel === 11)}
                    className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200"
                  >
                    + All Class 11
                  </button>
                  <button
                    type="button"
                    onClick={() => bulkAdd((c) => c.classLevel === 12)}
                    className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-200"
                  >
                    + All Class 12
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/70 pr-1">
                  {filteredChapters.map((c) => {
                    const checked = Boolean(selectedIds[c.id]);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setSelectedIds((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                        }
                        className="flex w-full items-center justify-between gap-2 py-2.5 px-1.5 text-left hover:bg-slate-800/40 rounded-lg"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              checked
                                ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                                : "border-slate-600"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span className="truncate text-xs sm:text-sm text-slate-100">
                            {c.name}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                          {c.classLevel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <textarea
              rows={2}
              value={customLines}
              onChange={(e) => setCustomLines(e.target.value)}
              placeholder="Your own chapters, one per line"
              className="w-full rounded-xl border border-slate-700 bg-[#0b1019] p-3 text-xs text-white placeholder:text-slate-500 focus:border-[#c8f028] focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-slate-800 bg-[#090d16] px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-slate-700 bg-slate-900 py-3 text-sm font-bold text-slate-200 hover:border-slate-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="flex-[1.5] rounded-2xl bg-[#c8f028] py-3 text-sm font-extrabold text-slate-950 hover:brightness-105"
          >
            Make my plan
          </button>
        </div>
      </div>
    </div>
  );
};
