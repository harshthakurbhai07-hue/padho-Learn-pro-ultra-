import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  Check,
  ChevronRight,
  ClipboardCheck,
  Dumbbell,
  Flame,
  Flower2,
  ListChecks,
  ListOrdered,
  Moon,
  Network,
  Pencil,
  PlayCircle,
  Plus,
  Repeat,
  Sun,
  Sunrise,
  Target,
  Trash2,
} from "lucide-react";
import type { AppState, RouteId } from "../types";
import { ALL_CHAPTERS } from "../data/syllabusData";
import {
  addDays,
  formatFullToday,
  formatShortDate,
  getHabitStreak,
  readPlannerData,
  savePlannerData,
  toLocalDateKey,
  type PlannerHabit,
  type PlannerMakerData,
} from "../data/plannerMakerStore";
import { NewBatchPlanModal, NewTrackerModal } from "./PlannerMakerModals";
import {
  BatchLecturesView,
  CoachingTestPlanView,
  PlannerCalendarView,
} from "./PlannerMakerSubViews";

interface PlannerMakerViewProps {
  state: AppState;
  onNavigate: (route: RouteId) => void;
}

type SubView = "hub" | "batches" | "calendar" | "tests";

function HabitIcon({ kind }: { kind: PlannerHabit["icon"] }) {
  if (kind === "moon") return <Moon className="h-4 w-4 text-amber-400" />;
  if (kind === "sun") return <Sunrise className="h-4 w-4 text-amber-300" />;
  if (kind === "dumbbell") return <Dumbbell className="h-4 w-4 text-sky-300" />;
  if (kind === "flower") return <Flower2 className="h-4 w-4 text-emerald-300" />;
  if (kind === "repeat") return <Repeat className="h-4 w-4 text-violet-300" />;
  return <Flame className="h-4 w-4 text-orange-400" />;
}

const PRESET_HABITS: {
  label: string;
  icon: PlannerHabit["icon"];
}[] = [
  { label: "Wake up at 5:00 AM", icon: "sun" },
  { label: "Exercise", icon: "dumbbell" },
  { label: "Meditation", icon: "flower" },
  { label: "Revision", icon: "repeat" },
];

export const PlannerMakerView: React.FC<PlannerMakerViewProps> = ({
  state,
  onNavigate,
}) => {
  const isHi = state.preferences.language === "hi";
  const [data, setData] = useState<PlannerMakerData>(() => readPlannerData());
  const [subView, setSubView] = useState<SubView>("hub");
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [newTrackerOpen, setNewTrackerOpen] = useState(false);
  const [newBatchOpen, setNewBatchOpen] = useState(false);
  const [activeTrackerId, setActiveTrackerId] = useState<string | null>(null);

  const trackersSectionRef = useRef<HTMLDivElement | null>(null);

  // Goals state
  const todayKey = toLocalDateKey();
  const [goalDateKey, setGoalDateKey] = useState(todayKey);
  const [goalInput, setGoalInput] = useState("");

  // Habits state
  const [habitInput, setHabitInput] = useState("");
  const [editingHabits, setEditingHabits] = useState(false);

  useEffect(() => {
    savePlannerData(data);
  }, [data]);

  // 5 date pills starting from Today
  const goalDateOptions = useMemo(() => {
    return [0, 1, 2, 3, 4].map((offset) => {
      const key = addDays(todayKey, offset);
      const label =
        offset === 0
          ? "Today"
          : offset === 1
          ? "Tomorrow"
          : formatShortDate(key);
      return { key, label };
    });
  }, [todayKey]);

  // 7-day habit dots ending Today
  const last7Days = useMemo(() => {
    return [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
      const key = addDays(todayKey, offset);
      const dayLabel = new Date(key + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "short",
      });
      return { key, dayLabel, isToday: offset === 0 };
    });
  }, [todayKey]);

  // Pull today's scheduled batch lectures for "From your plans"
  const todayPlanLectures = useMemo(() => {
    const rows: {
      batchId: string;
      batchName: string;
      lectureId: string;
      chapterName: string;
      subject: string;
      lectureNumber: number;
      totalLecturesInChapter: number;
      done: boolean;
    }[] = [];
    for (const batch of data.batches) {
      for (const lec of batch.lectures) {
        if (lec.scheduledDate === todayKey) {
          rows.push({
            batchId: batch.id,
            batchName: batch.name,
            lectureId: lec.id,
            chapterName: lec.chapterName,
            subject: lec.subject,
            lectureNumber: lec.lectureNumber,
            totalLecturesInChapter: lec.totalLecturesInChapter,
            done: lec.done,
          });
        }
      }
    }
    return rows;
  }, [data.batches, todayKey]);

  // Smart "STUDY NEXT" chapter recommendation from real syllabus status
  const studyNextChapter = useMemo(() => {
    const notDone = ALL_CHAPTERS.filter(
      (c) =>
        (c.subject === "Physics" || c.subject === "Chemistry" || c.subject === "Maths") &&
        (state.chapterStatuses[c.id] ?? "Not Done") !== "Done"
    );
    const mustDo = notDone.filter((c) => c.priority === "Must-do");
    return mustDo[0] ?? notDone[0] ?? ALL_CHAPTERS[0];
  }, [state.chapterStatuses]);

  const handleAddGoal = (presetTag?: "DPP" | "PYQs" | "Revision") => {
    const text = goalInput.trim() || (presetTag ? `${presetTag} Practice Session` : "");
    if (!text) return;
    setData((prev) => ({
      ...prev,
      goals: [
        {
          id: `g-${Date.now()}`,
          date: goalDateKey,
          text,
          tag: presetTag ?? "Custom",
          done: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.goals,
      ],
    }));
    setGoalInput("");
  };

  const handleAddHabit = (name: string, icon: PlannerHabit["icon"]) => {
    const clean = name.trim();
    if (!clean) return;
    if (data.habits.some((h) => h.name.toLowerCase() === clean.toLowerCase())) return;
    setData((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `hab-${Date.now()}`,
          name: clean,
          icon,
          completedDates: [],
        },
      ],
    }));
    setHabitInput("");
  };

  const toggleHabitToday = (habitId: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const has = h.completedDates.includes(todayKey);
        return {
          ...h,
          completedDates: has
            ? h.completedDates.filter((d) => d !== todayKey)
            : [...h.completedDates, todayKey],
        };
      }),
    }));
  };

  const toggleLecture = (batchId: string, lectureId: string) => {
    setData((prev) => ({
      ...prev,
      batches: prev.batches.map((b) =>
        b.id !== batchId
          ? b
          : {
              ...b,
              lectures: b.lectures.map((l) =>
                l.id === lectureId ? { ...l, done: !l.done } : l
              ),
            }
      ),
    }));
  };

  const markDateAllLectures = (batchId: string, dateKey: string) => {
    setData((prev) => ({
      ...prev,
      batches: prev.batches.map((b) =>
        b.id !== batchId
          ? b
          : {
              ...b,
              lectures: b.lectures.map((l) =>
                l.scheduledDate === dateKey ? { ...l, done: true } : l
              ),
            }
      ),
    }));
  };

  // --- SUB-VIEWS ---
  if (subView === "batches") {
    return (
      <>
        <BatchLecturesView
          batches={data.batches}
          selectedBatchId={selectedBatchId}
          onSelectBatch={setSelectedBatchId}
          onBackToHub={() => setSubView("hub")}
          onOpenNewBatch={() => setNewBatchOpen(true)}
          onToggleLecture={toggleLecture}
          onMarkDateAll={markDateAllLectures}
          onDeleteBatch={(id) =>
            setData((prev) => ({
              ...prev,
              batches: prev.batches.filter((b) => b.id !== id),
            }))
          }
        />
        <NewBatchPlanModal
          open={newBatchOpen}
          onClose={() => setNewBatchOpen(false)}
          onCreate={(batch) => {
            setData((prev) => ({ ...prev, batches: [batch, ...prev.batches] }));
            setSelectedBatchId(batch.id);
          }}
        />
      </>
    );
  }

  if (subView === "calendar") {
    return (
      <PlannerCalendarView
        events={data.calendarEvents}
        onBack={() => setSubView("hub")}
        onAddEvent={(ev) =>
          setData((prev) => ({
            ...prev,
            calendarEvents: [
              ...prev.calendarEvents,
              { ...ev, id: `ev-${Date.now()}`, done: false },
            ],
          }))
        }
        onToggleEvent={(id) =>
          setData((prev) => ({
            ...prev,
            calendarEvents: prev.calendarEvents.map((e) =>
              e.id === id ? { ...e, done: !e.done } : e
            ),
          }))
        }
        onDeleteEvent={(id) =>
          setData((prev) => ({
            ...prev,
            calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
          }))
        }
      />
    );
  }

  if (subView === "tests") {
    return (
      <CoachingTestPlanView
        tests={data.coachingTests}
        onBack={() => setSubView("hub")}
        onNavigate={onNavigate}
        onAddTest={(t) =>
          setData((prev) => ({
            ...prev,
            coachingTests: [t, ...prev.coachingTests],
          }))
        }
        onToggleReady={(id) =>
          setData((prev) => ({
            ...prev,
            coachingTests: prev.coachingTests.map((t) =>
              t.id === id ? { ...t, ready: !t.ready } : t
            ),
          }))
        }
        onToggleSession={(testId, sessionId) =>
          setData((prev) => ({
            ...prev,
            coachingTests: prev.coachingTests.map((t) =>
              t.id !== testId
                ? t
                : {
                    ...t,
                    sessions: (t.sessions ?? []).map((s) =>
                      s.id === sessionId ? { ...s, done: !s.done } : s
                    ),
                  }
            ),
          }))
        }
        onMarkTestDateAll={(testId, dateKey) =>
          setData((prev) => ({
            ...prev,
            coachingTests: prev.coachingTests.map((t) =>
              t.id !== testId
                ? t
                : {
                    ...t,
                    sessions: (t.sessions ?? []).map((s) =>
                      s.date === dateKey ? { ...s, done: true } : s
                    ),
                  }
            ),
          }))
        }
        onDeleteTest={(id) =>
          setData((prev) => ({
            ...prev,
            coachingTests: prev.coachingTests.filter((t) => t.id !== id),
          }))
        }
      />
    );
  }

  // --- MAIN PLANNER MAKER HUB (Matches Screenshots 080140, 080146, 080214, 080218) ---
  const visibleGoals = data.goals.filter((g) => g.date === goalDateKey);
  const habitsDoneToday = data.habits.filter((h) =>
    h.completedDates.includes(todayKey)
  ).length;
  const planDoneToday = todayPlanLectures.filter((l) => l.done).length;
  const openTracker =
    data.trackers.find((t) => t.id === activeTrackerId) ?? data.trackers[0] ?? null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-24">
      {/* Top Hero Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#c8f028]/35 bg-[#1b240e] text-[#c8f028]">
          <ClipboardCheck className="h-7 w-7" />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Plan & Focus
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Planner <span className="text-[#c8f028]">Maker</span>
          </h1>
        </div>
      </div>

      {/* Today Date Strip */}
      <div className="flex items-baseline gap-2.5">
        <span className="font-display text-2xl font-extrabold text-white">
          Today
        </span>
        <span className="text-sm text-slate-400">
          {formatFullToday(todayKey)}
        </span>
      </div>

      {/* 1. GOALS CARD */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#c8f028]/25 bg-[#1b240e] text-[#c8f028]">
            <ListChecks className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl font-extrabold text-white">
            Goals
          </h2>
        </div>

        {/* Date Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {goalDateOptions.map((opt) => {
            const active = goalDateKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setGoalDateKey(opt.key)}
                className={`rounded-full px-4 py-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[#c8f028] text-slate-950"
                    : "border border-slate-700/80 bg-[#0a1019] text-slate-200 hover:border-slate-500"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Goal Input + Lime Plus */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddGoal();
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            placeholder={
              isHi ? "जैसे: Rotation के 30 PYQs" : "e.g. 30 PYQs of Rotation"
            }
            className="flex-1 rounded-full border border-slate-700 bg-[#090f18] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c8f028] focus:outline-none"
          />
          <button
            type="submit"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#c8f028] text-slate-950 hover:brightness-105"
            aria-label="Add goal"
          >
            <Plus className="h-5 w-5 stroke-[2.8]" />
          </button>
        </form>

        {/* Quick Template Chips */}
        <div className="flex flex-wrap gap-2">
          {(["DPP", "PYQs", "Revision"] as const).map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleAddGoal(chip)}
              className="rounded-full border border-slate-700 bg-[#0b111c] px-4 py-1.5 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Goal List */}
        {visibleGoals.length > 0 && (
          <div className="space-y-2 pt-1">
            {visibleGoals.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-black/25 px-3.5 py-2.5"
              >
                <button
                  type="button"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      goals: prev.goals.map((x) =>
                        x.id === g.id ? { ...x, done: !x.done } : x
                      ),
                    }))
                  }
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      g.done
                        ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                        : "border-slate-600"
                    }`}
                  >
                    {g.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </span>
                  <span
                    className={`truncate text-sm font-medium ${
                      g.done ? "line-through text-slate-500" : "text-white"
                    }`}
                  >
                    {g.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      goals: prev.goals.filter((x) => x.id !== g.id),
                    }))
                  }
                  className="text-slate-500 hover:text-rose-400 p-1"
                  aria-label="Delete goal"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. HABITS CARD */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/15 text-orange-400">
              <Flame className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-white">
              Habits
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-orange-500/20 px-3 py-1 font-mono-num text-xs font-extrabold text-orange-300">
              {habitsDoneToday}/{data.habits.length}
            </span>
            <button
              type="button"
              onClick={() => setEditingHabits((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
              aria-label="Edit habits"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Habit Items */}
        <div className="space-y-3">
          {data.habits.map((h) => {
            const doneToday = h.completedDates.includes(todayKey);
            const streak = getHabitStreak(h.completedDates);
            return (
              <div
                key={h.id}
                className="rounded-2xl border border-slate-800 bg-black/25 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleHabitToday(h.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                        doneToday
                          ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                          : "border-slate-600 text-slate-400"
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </span>
                    <HabitIcon kind={h.icon} />
                    <span
                      className={`truncate text-sm sm:text-base font-bold ${
                        doneToday ? "text-[#c8f028]" : "text-white"
                      }`}
                    >
                      {h.name}
                    </span>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono-num">
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      {streak} days
                    </span>
                    {editingHabits && (
                      <button
                        type="button"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            habits: prev.habits.filter((x) => x.id !== h.id),
                          }))
                        }
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 7-day dot strip */}
                <div className="grid grid-cols-7 gap-1 pt-1 text-center">
                  {last7Days.map((d) => {
                    const hit = h.completedDates.includes(d.key);
                    return (
                      <div key={d.key} className="flex flex-col items-center gap-1.5">
                        <span
                          className={`h-2.5 w-2.5 rounded-full border ${
                            hit
                              ? "border-orange-400 bg-orange-400"
                              : d.isToday
                              ? "border-orange-400 bg-transparent"
                              : "border-slate-600 bg-transparent"
                          }`}
                        />
                        <span
                          className={`text-[10px] font-bold ${
                            d.isToday ? "text-orange-400" : "text-slate-500"
                          }`}
                        >
                          {d.dayLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Preset Habit Chips */}
        <div className="flex flex-wrap gap-2">
          {PRESET_HABITS.map((ph) => (
            <button
              key={ph.label}
              type="button"
              onClick={() => handleAddHabit(ph.label, ph.icon)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0b111c] px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-orange-400"
            >
              <HabitIcon kind={ph.icon} />
              {ph.label}
            </button>
          ))}
        </div>

        {/* Custom Habit Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddHabit(habitInput, "star");
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={habitInput}
            onChange={(e) => setHabitInput(e.target.value)}
            placeholder="Your own habit"
            className="flex-1 rounded-full border border-slate-700 bg-[#090f18] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-orange-400 focus:outline-none"
          />
          <button
            type="submit"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/20 text-orange-300 hover:bg-orange-500/30"
            aria-label="Add habit"
          >
            <Plus className="h-5 w-5" />
          </button>
        </form>
      </section>

      {/* 3. FROM YOUR PLANS (Synced with Batch Lectures) */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-500/15 text-sky-300">
              <Sun className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-white">
              From your plans
            </h2>
          </div>
          <span className="rounded-full bg-sky-500/20 px-3 py-1 font-mono-num text-xs font-extrabold text-sky-300">
            {planDoneToday}/{todayPlanLectures.length}
          </span>
        </div>

        {todayPlanLectures.length === 0 ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-800 p-4 text-xs text-slate-400">
            <span>No batch lectures scheduled for today yet.</span>
            <button
              type="button"
              onClick={() => setSubView("batches")}
              className="shrink-0 font-bold text-[#c8f028] hover:underline"
            >
              + Make batch plan
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {todayPlanLectures.map((row) => {
              const subColor =
                row.subject === "Physics"
                  ? "text-sky-400"
                  : row.subject === "Chemistry"
                  ? "text-emerald-400"
                  : "text-violet-400";
              return (
                <div
                  key={row.lectureId}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-black/25 px-3.5 py-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleLecture(row.batchId, row.lectureId)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                        row.done
                          ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                          : "border-slate-600 text-slate-400"
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`truncate text-sm font-extrabold ${
                          row.done ? "line-through text-slate-500" : "text-white"
                        }`}
                      >
                        {row.chapterName}
                      </div>
                      <div className="text-xs text-slate-400">
                        <span className={`font-semibold ${subColor}`}>
                          Lecture {row.lectureNumber}/{row.totalLecturesInChapter}
                        </span>{" "}
                        · {row.batchName}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("mind-maps")}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Network className="h-3.5 w-3.5" />
                    Map
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. STUDY NEXT CARD */}
      <section className="rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-[#0e2a21] via-[#0b1520] to-[#0a1019] p-5 space-y-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
          Study Next · {studyNextChapter.subject}
        </div>
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
            {studyNextChapter.name}
          </h3>
          <div className="mt-1.5 text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-bold text-amber-400">
              <Flame className="h-3.5 w-3.5" />
              {studyNextChapter.priority} chapter
            </span>
            <span className="text-slate-400">
              {studyNextChapter.topics.length} core topics JEE keeps repeating
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("mind-maps")}
            className="inline-flex items-center gap-2 rounded-full bg-[#c8f028] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:brightness-105"
          >
            <Network className="h-4 w-4" />
            Revise with Mind Map
          </button>
          <button
            type="button"
            onClick={() => onNavigate("top-200-pyqs")}
            className="rounded-full border border-slate-600 bg-black/30 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:border-[#c8f028]"
          >
            Practise PYQs
          </button>
        </div>
      </section>

      {/* 5. CALENDAR + 2x2 HUB CARDS */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          onClick={() => setSubView("calendar")}
          className="flex w-full items-start justify-between gap-3 rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-5 text-left hover:border-teal-400/50 transition-colors"
        >
          <div className="space-y-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-teal-500/30 bg-teal-500/15 text-teal-300">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold text-white">
                Calendar
              </div>
              <div className="text-xs sm:text-sm text-slate-400">
                Tasks, classes and tests, by day and hour
              </div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-slate-500 mt-1 shrink-0" />
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              trackersSectionRef.current?.scrollIntoView({ behavior: "smooth" })
            }
            className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-4 text-left space-y-3 hover:border-[#c8f028]/50 transition-colors"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c8f028]/25 bg-[#1b240e] text-[#c8f028]">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold text-white leading-snug">
                Chapter tracker
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Every subtopic: theory, PYQs, module
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedBatchId(null);
              setSubView("batches");
            }}
            className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-4 text-left space-y-3 hover:border-sky-400/50 transition-colors"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-500/15 text-sky-300">
              <ListOrdered className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold text-white leading-snug">
                Batch lectures
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                {data.batches.length}{" "}
                {data.batches.length === 1 ? "batch" : "batches"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubView("tests")}
            className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-4 text-left space-y-3 hover:border-amber-400/50 transition-colors"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold text-white leading-snug">
                Coaching test plan
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Get ready for the weekly test
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("one-shot-planner")}
            className="rounded-3xl border border-slate-800 bg-[#0d1420]/95 p-4 text-left space-y-3 hover:border-violet-400/50 transition-colors"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
              <PlayCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold text-white leading-snug">
                One Shot Planner
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                One shots up to your exam
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* 6. CHAPTER TRACKERS SECTION */}
      <div ref={trackersSectionRef} className="space-y-4 pt-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Chapter trackers
          </h2>
          {data.trackers.length > 0 && (
            <button
              type="button"
              onClick={() => setNewTrackerOpen(true)}
              className="rounded-full bg-[#c8f028] px-4 py-2 text-xs font-extrabold text-slate-950"
            >
              + New tracker
            </button>
          )}
        </div>

        {data.trackers.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#c8f028]/35 bg-gradient-to-br from-[#0e1410] via-[#12180c] to-[#1e260e] p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c8f028]/35 bg-[#1b240e] text-[#c8f028]">
              <ClipboardCheck className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <div className="font-display text-2xl font-extrabold text-white">
                Make your first tracker
              </div>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xs mx-auto">
                Pick chapters from the JEE syllabus. Takes a minute.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewTrackerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#c8f028] px-7 py-3 text-sm font-extrabold text-slate-950 shadow-[0_0_24px_rgba(200,240,40,0.3)] hover:brightness-105"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              New tracker
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Tracker Selector Pills */}
            {data.trackers.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {data.trackers.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setActiveTrackerId(tr.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                      openTracker?.id === tr.id
                        ? "bg-[#c8f028] text-slate-950"
                        : "border border-slate-700 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {tr.name}
                  </button>
                ))}
              </div>
            )}

            {openTracker && (
              <div className="rounded-3xl border border-slate-800 bg-[#0d1420] p-4 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-white">
                      {openTracker.name}
                    </h3>
                    <div className="text-xs text-slate-400">
                      Target: {formatShortDate(openTracker.targetDate)} ·{" "}
                      {openTracker.chapters.length} chapters
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        trackers: prev.trackers.filter((x) => x.id !== openTracker.id),
                      }))
                    }
                    className="text-slate-500 hover:text-rose-400 p-1"
                    aria-label="Delete tracker"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Scrollable stage checkbox table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-3 font-bold">Chapter</th>
                        {openTracker.stages.map((st) => (
                          <th
                            key={st.id}
                            className="py-2 px-2 text-center font-bold whitespace-nowrap"
                          >
                            {st.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {openTracker.chapters.map((ch) => (
                        <tr key={ch.id}>
                          <td className="py-2.5 pr-3 font-semibold text-slate-100 whitespace-nowrap">
                            {ch.name}
                          </td>
                          {openTracker.stages.map((st) => {
                            const checked = Boolean(ch.stagesDone[st.id]);
                            return (
                              <td key={st.id} className="py-2 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setData((prev) => ({
                                      ...prev,
                                      trackers: prev.trackers.map((tr) =>
                                        tr.id !== openTracker.id
                                          ? tr
                                          : {
                                              ...tr,
                                              chapters: tr.chapters.map((row) =>
                                                row.id !== ch.id
                                                  ? row
                                                  : {
                                                      ...row,
                                                      stagesDone: {
                                                        ...row.stagesDone,
                                                        [st.id]: !row.stagesDone[st.id],
                                                      },
                                                    }
                                              ),
                                            }
                                      ),
                                    }))
                                  }
                                  className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
                                    checked
                                      ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                                      : "border-slate-600 bg-slate-900/70"
                                  }`}
                                  aria-label={`${ch.name} - ${st.name}`}
                                >
                                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <NewTrackerModal
        open={newTrackerOpen}
        onClose={() => setNewTrackerOpen(false)}
        onCreate={(tr) => {
          setData((prev) => ({ ...prev, trackers: [tr, ...prev.trackers] }));
          setActiveTrackerId(tr.id);
        }}
      />

      <NewBatchPlanModal
        open={newBatchOpen}
        onClose={() => setNewBatchOpen(false)}
        onCreate={(batch) => {
          setData((prev) => ({ ...prev, batches: [batch, ...prev.batches] }));
          setSelectedBatchId(batch.id);
          setSubView("batches");
        }}
      />
    </div>
  );
};
