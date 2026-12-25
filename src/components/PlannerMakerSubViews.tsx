import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Atom,
  Calendar,
  CalendarPlus,
  Check,
  ChevronRight,
  Flag,
  FlaskConical,
  Layers,
  ListOrdered,
  Minus,
  Pencil,
  Plus,
  Search,
  Sigma,
  Sun,
  Target,
  Trash2,
  TrendingDown,
  X,
} from "lucide-react";
import type { RouteId } from "../types";
import {
  addDays,
  formatShortDate,
  generateCoachingTestSessions,
  getAllCatalogChapters,
  toLocalDateKey,
  type BatchPlan,
  type CalendarEventItem,
  type CoachingTestItem,
  type PlannerSubjectTab,
} from "../data/plannerMakerStore";

function ProgressRing({ pct, size = 76 }: { pct: number; size?: number }) {
  const stroke = size >= 70 ? 7 : 6;
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, pct)) / 100) * circ;
  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90 w-full h-full">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#c8f028"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute font-mono-num text-sm font-extrabold text-[#c8f028]">
        {pct}%
      </span>
    </div>
  );
}

// --- BATCH LECTURES LIST & DETAIL (Matches Screenshots 080510, 080537, 080542, 080545, 080550) ---
interface BatchLecturesViewProps {
  batches: BatchPlan[];
  selectedBatchId: string | null;
  onSelectBatch: (id: string | null) => void;
  onBackToHub: () => void;
  onOpenNewBatch: () => void;
  onToggleLecture: (batchId: string, lectureId: string) => void;
  onMarkDateAll: (batchId: string, dateKey: string) => void;
  onDeleteBatch: (batchId: string) => void;
}

export const BatchLecturesView: React.FC<BatchLecturesViewProps> = ({
  batches,
  selectedBatchId,
  onSelectBatch,
  onBackToHub,
  onOpenNewBatch,
  onToggleLecture,
  onMarkDateAll,
  onDeleteBatch,
}) => {
  const [detailTab, setDetailTab] = useState<"plan" | "today" | "chapters">("plan");
  const todayKey = toLocalDateKey();

  const activeBatch = useMemo(
    () => batches.find((b) => b.id === selectedBatchId) ?? null,
    [batches, selectedBatchId]
  );

  // --- BATCH DETAIL VIEW ---
  if (activeBatch) {
    const total = activeBatch.lectures.length;
    const done = activeBatch.lectures.filter((l) => l.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const missedCount = activeBatch.lectures.filter(
      (l) => !l.done && l.scheduledDate < todayKey
    ).length;
    const todayLectures = activeBatch.lectures.filter(
      (l) => l.scheduledDate === todayKey
    );
    const remaining = Math.max(0, total - done);
    const daysToFinishAtPace = Math.ceil(
      remaining / Math.max(1, activeBatch.lecturesPerDay)
    );
    const finishAtPaceKey = addDays(todayKey, daysToFinishAtPace);
    const planEndKey =
      activeBatch.lectures[total - 1]?.scheduledDate ?? activeBatch.finishBy;

    const groupedByDate = (() => {
      const map: Record<string, typeof activeBatch.lectures> = {};
      const list =
        detailTab === "today"
          ? activeBatch.lectures.filter((l) => l.scheduledDate >= todayKey)
          : activeBatch.lectures;
      for (const lec of list) {
        if (!map[lec.scheduledDate]) map[lec.scheduledDate] = [];
        map[lec.scheduledDate].push(lec);
      }
      return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
    })();

    const chaptersMap = (() => {
      const m: Record<string, { name: string; subject: string; total: number; done: number }> = {};
      for (const lec of activeBatch.lectures) {
        if (!m[lec.chapterId]) {
          m[lec.chapterId] = {
            name: lec.chapterName,
            subject: lec.subject,
            total: 0,
            done: 0,
          };
        }
        m[lec.chapterId].total++;
        if (lec.done) m[lec.chapterId].done++;
      }
      return Object.values(m);
    })();

    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-5 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectBatch(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All batches
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
            >
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              Today’s goals
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteBatch(activeBatch.id);
                onSelectBatch(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Hero Summary Card */}
        <section className="rounded-3xl border border-[#c8f028]/25 bg-gradient-to-br from-[#19220a] via-[#0c121d] to-[#0a0f18] p-5 space-y-4">
          <div className="flex items-center gap-4">
            <ProgressRing pct={pct} size={82} />
            <div className="min-w-0 space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white truncate">
                {activeBatch.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-800/90 px-3 py-1 text-xs font-mono-num font-bold text-slate-200">
                  {done}/{total} lectures
                </span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
                  {activeBatch.lecturesPerDay}/day ·{" "}
                  {activeBatch.classDays.length === 7
                    ? "every day"
                    : `${activeBatch.classDays.length}d/wk`}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-rose-500/25 bg-gradient-to-br from-[#231015] to-[#0d121a] p-3.5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <TrendingDown className="h-4 w-4" />
              </div>
              <div className="font-mono-num text-lg font-extrabold text-rose-300">
                {missedCount > 0 ? `${missedCount} behind` : "On track"}
              </div>
              <div className="text-[11px] text-slate-400">lectures vs plan</div>
            </div>

            <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-[#0d2134] to-[#0d121a] p-3.5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="font-mono-num text-lg font-extrabold text-sky-300">
                {todayLectures.length}
              </div>
              <div className="text-[11px] text-slate-400">lectures today</div>
            </div>

            <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-[#1b1431] to-[#0d121a] p-3.5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <Flag className="h-4 w-4" />
              </div>
              <div className="font-mono-num text-lg font-extrabold text-violet-300">
                {formatShortDate(finishAtPaceKey)}
              </div>
              <div className="text-[11px] text-slate-400">finish at this pace</div>
            </div>

            <div className="rounded-2xl border border-[#c8f028]/25 bg-gradient-to-br from-[#1a220b] to-[#0d121a] p-3.5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c8f028]/15 text-[#c8f028]">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="font-mono-num text-lg font-extrabold text-[#c8f028]">
                {formatShortDate(planEndKey)}
              </div>
              <div className="text-[11px] text-slate-400">batch plan ends</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>
              On time for {formatShortDate(activeBatch.finishBy)}. Need{" "}
              {activeBatch.lecturesPerDay}/class day.
            </span>
          </div>
        </section>

        {/* Sub-tabs */}
        <div className="inline-flex rounded-full border border-slate-800 bg-[#0d1420] p-1">
          {(
            [
              { id: "plan", label: "Batch plan" },
              { id: "today", label: "From today" },
              { id: "chapters", label: "Chapters" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDetailTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition-colors ${
                detailTab === t.id
                  ? "bg-[#c8f028] text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Chapters Breakdown */}
        {detailTab === "chapters" ? (
          <div className="space-y-2.5">
            {chaptersMap.map((ch) => (
              <div
                key={ch.name}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0d1420] p-4"
              >
                <div>
                  <div className="text-sm font-bold text-white">{ch.name}</div>
                  <div className="text-xs text-slate-400">{ch.subject}</div>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 font-mono-num text-xs font-bold text-[#c8f028]">
                  {ch.done}/{ch.total}
                </span>
              </div>
            ))}
          </div>
        ) : (
          /* Glowing Vertical Timeline Rail + Bullseye Dots (Matches 080542, 080545, 080550) */
          <div className="relative pl-7 space-y-4">
            <div className="pointer-events-none absolute left-[11px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-rose-400/75 via-[#c8f028] to-sky-400/70" />

            {groupedByDate.slice(0, 35).map(([dateKey, items], groupIdx) => {
              const isMissed = dateKey < todayKey && items.some((i) => !i.done);
              const isToday = dateKey === todayKey;
              const weekdayShort = new Date(dateKey + "T12:00:00")
                .toLocaleDateString("en-US", { weekday: "short" })
                .toUpperCase();

              const nodeBorder = isMissed
                ? "border-rose-400 bg-[#231015]"
                : isToday
                ? "border-[#c8f028] bg-[#1a220b]"
                : groupIdx % 2 === 0
                ? "border-violet-400 bg-[#1a1430]"
                : "border-emerald-400 bg-[#0f221b]";

              const dotColor = isMissed
                ? "bg-rose-400"
                : isToday
                ? "bg-[#c8f028]"
                : groupIdx % 2 === 0
                ? "bg-violet-400"
                : "bg-emerald-400";

              return (
                <div key={dateKey} className="relative">
                  <span
                    className={`absolute -left-7 top-5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${nodeBorder}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                  </span>

                  <div
                    className={`rounded-3xl border p-4 space-y-3 ${
                      isMissed
                        ? "border-rose-500/35 bg-[#150f16]"
                        : isToday
                        ? "border-[#c8f028]/40 bg-[#12190c]"
                        : "border-slate-800 bg-[#0d1420]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-extrabold uppercase tracking-wider ${
                            isMissed
                              ? "text-rose-400"
                              : isToday
                              ? "text-[#c8f028]"
                              : groupIdx % 2 === 0
                              ? "text-violet-300"
                              : "text-emerald-300"
                          }`}
                        >
                          {isMissed ? "Missed" : isToday ? "Today" : weekdayShort}
                        </span>
                        <span className="font-display text-base font-extrabold text-white">
                          {formatShortDate(dateKey)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onMarkDateAll(activeBatch.id, dateKey)}
                        className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#c8f028]"
                      >
                        ✓ All
                      </button>
                    </div>

                    <div className="space-y-2">
                      {items.map((lec) => {
                        const barColor =
                          lec.subject === "Physics"
                            ? "bg-sky-400"
                            : lec.subject === "Chemistry"
                            ? "bg-emerald-400"
                            : lec.subject === "Maths"
                            ? "bg-violet-400"
                            : "bg-amber-400";
                        return (
                          <button
                            key={lec.id}
                            type="button"
                            onClick={() => onToggleLecture(activeBatch.id, lec.id)}
                            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-black/30 px-3 py-3 text-left hover:border-slate-600"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className={`h-8 w-1 rounded-full shrink-0 ${barColor}`} />
                              <div className="min-w-0">
                                <div
                                  className={`text-sm font-bold leading-snug ${
                                    lec.done ? "line-through text-slate-400" : "text-white"
                                  }`}
                                >
                                  {lec.chapterName}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono-num">
                                  <span
                                    className={
                                      lec.subject === "Physics"
                                        ? "text-sky-400 font-bold"
                                        : lec.subject === "Chemistry"
                                        ? "text-emerald-400 font-bold"
                                        : "text-violet-400 font-bold"
                                    }
                                  >
                                    L{lec.lectureNumber}
                                  </span>
                                  /{lec.totalLecturesInChapter}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                lec.done
                                  ? "border-[#c8f028] bg-[#c8f028] text-slate-950 shadow-[0_0_16px_rgba(200,240,40,0.35)]"
                                  : "border-slate-600 text-slate-400"
                              }`}
                            >
                              <Check className="h-4 w-4 stroke-[2.8]" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- BATCH LIST VIEW ---
  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-24">
      <button
        type="button"
        onClick={onBackToHub}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Planner Maker
      </button>

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-sky-400/35 bg-sky-500/15 text-sky-300">
          <ListOrdered className="h-7 w-7" />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Plan & Focus
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Batch <span className="text-[#c8f028]">Lectures</span>
          </h1>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenNewBatch}
        className="inline-flex items-center gap-2 rounded-full bg-[#c8f028] px-6 py-3 text-sm font-extrabold text-slate-950 shadow-[0_0_24px_rgba(200,240,40,0.3)] hover:brightness-105"
      >
        <Plus className="h-4 w-4 stroke-[3]" />
        New batch plan
      </button>

      {batches.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-[#0b111d] p-8 text-center space-y-2">
          <div className="font-display text-lg font-extrabold text-white">
            No batch plans yet
          </div>
          <p className="text-xs text-slate-400">
            Tap <strong>+ New batch plan</strong> to auto-schedule your coaching or online batch lectures!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {batches.map((b) => {
            const total = b.lectures.length;
            const done = b.lectures.filter((l) => l.done).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const behind = b.lectures.filter(
              (l) => !l.done && l.scheduledDate < todayKey
            ).length;
            const endKey = b.lectures[total - 1]?.scheduledDate ?? b.finishBy;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBatch(b.id)}
                className="flex w-full items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0e1522] to-[#0a0f18] p-5 text-left hover:border-[#c8f028]/50 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <ProgressRing pct={pct} size={68} />
                  <div className="min-w-0 space-y-1.5">
                    <div className="font-display text-xl font-extrabold text-white truncate">
                      {b.name}
                    </div>
                    <div className="text-xs text-slate-400 font-mono-num">
                      {done}/{total} lectures · ends {formatShortDate(endKey)}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        behind > 0
                          ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                          : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {behind > 0 ? (
                        <>
                          <TrendingDown className="h-3 w-3" />
                          {behind} behind
                        </>
                      ) : (
                        "On track"
                      )}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// --- CALENDAR VIEW ---
interface PlannerCalendarViewProps {
  events: CalendarEventItem[];
  onBack: () => void;
  onAddEvent: (ev: Omit<CalendarEventItem, "id" | "done">) => void;
  onToggleEvent: (id: string) => void;
  onDeleteEvent: (id: string) => void;
}

export const PlannerCalendarView: React.FC<PlannerCalendarViewProps> = ({
  events,
  onBack,
  onAddEvent,
  onToggleEvent,
  onDeleteEvent,
}) => {
  const [date, setDate] = useState(() => toLocalDateKey());
  const [hour, setHour] = useState("06:00");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<CalendarEventItem["kind"]>("task");

  const dayEvents = events
    .filter((e) => e.date === date)
    .sort((a, b) => a.hour.localeCompare(b.hour));

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-24">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Planner Maker
      </button>

      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-teal-300">
          Calendar
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Tasks, classes and tests by hour
        </h1>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-[#0d1420] p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#0b1019] px-3 py-2 text-xs text-white"
          />
          <input
            type="time"
            value={hour}
            onChange={(e) => setHour(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#0b1019] px-3 py-2 text-xs text-white"
          />
        </div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Physics Class / Electrostatics PYQs"
          className="w-full rounded-xl border border-slate-700 bg-[#0b1019] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(["task", "class", "test"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                  kind === k
                    ? "bg-[#c8f028] text-slate-950"
                    : "border border-slate-700 text-slate-300"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!title.trim()) return;
              onAddEvent({ date, hour, title: title.trim(), kind });
              setTitle("");
            }}
            className="rounded-full bg-[#c8f028] px-5 py-2 text-xs font-extrabold text-slate-950"
          >
            + Add slot
          </button>
        </div>
      </div>

      {dayEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
          No slots scheduled for {formatShortDate(date)} yet.
        </div>
      ) : (
        <div className="space-y-2">
          {dayEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0d1420] px-4 py-3"
            >
              <button
                type="button"
                onClick={() => onToggleEvent(ev.id)}
                className="flex items-center gap-3 min-w-0 flex-1 text-left"
              >
                <span className="font-mono-num text-xs font-bold text-[#c8f028] w-12 shrink-0">
                  {ev.hour}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-sm font-bold truncate ${
                      ev.done ? "line-through text-slate-500" : "text-white"
                    }`}
                  >
                    {ev.title}
                  </div>
                  <div className="text-[11px] uppercase text-slate-400">{ev.kind}</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onDeleteEvent(ev.id)}
                className="text-slate-500 hover:text-rose-400 p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- COACHING TEST PLAN VIEW (Matches Screenshots 080650, 080656, 080728) ---
const OFF_DAYS = [
  { label: "Mon", dow: 1 },
  { label: "Tue", dow: 2 },
  { label: "Wed", dow: 3 },
  { label: "Thu", dow: 4 },
  { label: "Fri", dow: 5 },
  { label: "Sat", dow: 6 },
  { label: "Sun", dow: 0 },
];

interface CoachingTestPlanViewProps {
  tests: CoachingTestItem[];
  onBack: () => void;
  onNavigate?: (route: RouteId) => void;
  onAddTest: (t: CoachingTestItem) => void;
  onToggleReady: (id: string) => void;
  onToggleSession: (testId: string, sessionId: string) => void;
  onMarkTestDateAll: (testId: string, dateKey: string) => void;
  onDeleteTest: (id: string) => void;
}

export const CoachingTestPlanView: React.FC<CoachingTestPlanViewProps> = ({
  tests,
  onBack,
  onNavigate,
  onAddTest,
  onToggleSession,
  onMarkTestDateAll,
  onDeleteTest,
}) => {
  const catalog = useMemo(() => getAllCatalogChapters(), []);
  const todayKey = toLocalDateKey();
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Modal fields (Matches Screenshot 080656)
  const [testName, setTestName] = useState("Weekly test");
  const [testDate, setTestDate] = useState(() => addDays(todayKey, 7));
  const [startDate, setStartDate] = useState(todayKey);
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [daysOff, setDaysOff] = useState<number[]>([]);
  const [subTab, setSubTab] = useState<PlannerSubjectTab>("Physics");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((c) => {
      if (subTab === "Other" || c.subject !== subTab) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q);
    });
  }, [catalog, subTab, search]);

  const studyDaysCount = useMemo(() => {
    let cursor = startDate || todayKey;
    const end = testDate >= cursor ? testDate : cursor;
    let count = 0;
    let guard = 0;
    while (cursor <= end && guard < 120) {
      const dow = new Date(cursor + "T12:00:00").getDay();
      if (!daysOff.includes(dow)) count++;
      cursor = addDays(cursor, 1);
      guard++;
    }
    return Math.max(1, count);
  }, [startDate, testDate, daysOff, todayKey]);

  const selectedChapters = useMemo(
    () => catalog.filter((c) => selectedIds[c.id]),
    [catalog, selectedIds]
  );

  const openCreateModal = (nextWeekPreset = false) => {
    setTestName(nextWeekPreset ? "Next week's test" : "Weekly test");
    setStartDate(todayKey);
    setTestDate(addDays(todayKey, nextWeekPreset ? 14 : 7));
    setSelectedIds({});
    setModalOpen(true);
  };

  const handleCreate = () => {
    const chosen =
      selectedChapters.length > 0
        ? selectedChapters
        : catalog.filter((c) => c.subject === "Physics").slice(0, 2);

    const sessions = generateCoachingTestSessions({
      startDate,
      testDate,
      hoursPerDay,
      daysOff,
      chapters: chosen.map((c) => ({ name: c.name, subject: c.subject })),
    });

    const newItem: CoachingTestItem = {
      id: `ct-${Date.now()}`,
      title: testName.trim() || "Weekly test",
      date: testDate,
      startDate,
      hoursPerDay,
      daysOff,
      chapterNames: chosen.map((c) => c.name),
      sessions,
      syllabus: chosen.map((c) => c.name).join(" · "),
      targetMarks: 210,
      ready: false,
    };
    onAddTest(newItem);
    setSelectedTestId(newItem.id);
    setModalOpen(false);
  };

  const activeTest = tests.find((t) => t.id === selectedTestId) ?? null;

  // --- TEST PLAN DETAIL VIEW (Matches Screenshot 080728) ---
  if (activeTest) {
    const sessions = activeTest.sessions ?? [];
    const total = sessions.length;
    const done = sessions.filter((s) => s.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const daysToGo = Math.max(
      0,
      Math.ceil(
        (new Date(activeTest.date + "T12:00:00").getTime() -
          new Date(todayKey + "T12:00:00").getTime()) /
          86400000
      )
    );

    const byDate: Record<string, typeof sessions> = {};
    for (const s of sessions) {
      if (!byDate[s.date]) byDate[s.date] = [];
      byDate[s.date].push(s);
    }
    const grouped = Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b));

    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-5 pb-24">
        {/* Top Action Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTestId(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All tests
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
          >
            <Sun className="h-3.5 w-3.5 text-amber-400" />
            Today
          </button>
          <button
            type="button"
            onClick={() => {
              onDeleteTest(activeTest.id);
              setSelectedTestId(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-rose-400"
          >
            <Pencil className="h-3.5 w-3.5" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => openCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c8f028]/60 bg-[#1a220b] px-4 py-2 text-xs font-bold text-[#c8f028] hover:brightness-110"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Make next week’s plan
          </button>
        </div>

        {/* Hero Summary Card */}
        <section className="rounded-3xl border border-[#c8f028]/25 bg-gradient-to-br from-[#19220a] via-[#0c131d] to-[#0a0f18] p-5 flex items-center gap-5">
          <ProgressRing pct={pct} size={86} />
          <div className="min-w-0 space-y-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white truncate">
              {activeTest.title}
            </h1>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                {formatShortDate(activeTest.date)} · {daysToGo} days to go
              </span>
              <span className="rounded-full bg-slate-800 px-3 py-1 font-mono-num text-xs font-bold text-slate-200">
                {done}/{total} done
              </span>
              <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-300">
                {activeTest.hoursPerDay ?? 4} h/day
              </span>
            </div>
          </div>
        </section>

        {/* Daily Cards */}
        <div className="space-y-3">
          {grouped.map(([dateKey, items]) => {
            const isToday = dateKey === todayKey;
            const label = new Date(dateKey + "T12:00:00").toLocaleDateString("en-IN", {
              weekday: "short",
              day: "numeric",
              month: "short",
            });
            return (
              <div
                key={dateKey}
                className="rounded-3xl border border-slate-800 bg-[#0d1420] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-base font-extrabold text-white">
                      {label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isToday
                          ? "bg-[#c8f028]/20 text-[#c8f028]"
                          : "bg-sky-500/15 text-sky-300"
                      }`}
                    >
                      {isToday ? "Today" : `${activeTest.hoursPerDay ?? 4} h`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMarkTestDateAll(activeTest.id, dateKey)}
                    className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#c8f028]"
                  >
                    ✓ All
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((s) => {
                    const barColor =
                      s.subject === "Physics"
                        ? "bg-sky-400"
                        : s.subject === "Chemistry"
                        ? "bg-emerald-400"
                        : "bg-violet-400";
                    return (
                      <div
                        key={s.id}
                        className="rounded-2xl border border-slate-800/80 bg-black/30 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className={`h-11 w-1 rounded-full shrink-0 mt-0.5 ${barColor}`} />
                          <div className="min-w-0 space-y-1.5">
                            <div
                              className={`text-sm font-extrabold leading-snug ${
                                s.done ? "line-through text-slate-400" : "text-white"
                              }`}
                            >
                              {s.chapterName}
                            </div>
                            <div className="text-xs text-slate-400">
                              <span
                                className={
                                  s.subject === "Physics"
                                    ? "text-sky-400 font-semibold"
                                    : s.subject === "Chemistry"
                                    ? "text-emerald-400 font-semibold"
                                    : "text-violet-400 font-semibold"
                                }
                              >
                                {s.kind}
                              </span>{" "}
                              · {s.minutes} min
                            </div>
                            <div className="flex flex-wrap gap-3 pt-0.5">
                              <button
                                type="button"
                                onClick={() => onNavigate?.("short-notes")}
                                className="inline-flex items-center gap-0.5 text-xs font-bold text-sky-400 hover:underline"
                              >
                                Notes <ArrowUpRight className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onNavigate?.("formula-sheets")}
                                className="inline-flex items-center gap-0.5 text-xs font-bold text-sky-400 hover:underline"
                              >
                                Formula sheet <ArrowUpRight className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSession(activeTest.id, s.id)}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            s.done
                              ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                              : "border-slate-600 text-slate-400"
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[2.8]" />
                        </button>
                      </div>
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

  // --- LIST / EMPTY STATE (Matches Screenshot 080650) ---
  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-24">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Planner Maker
      </button>

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-amber-400">
          <Target className="h-7 w-7" />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Plan & Focus
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Coaching <span className="text-[#c8f028]">Test Plan</span>
          </h1>
        </div>
      </div>

      {tests.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-[#0d1420]/90 p-10 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/12 text-amber-400">
            <Target className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <div className="font-display text-2xl font-extrabold text-white">
              Weekly test coming?
            </div>
            <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
              Test date, chapters, hours a day. We lay out the days.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreateModal(false)}
            className="inline-flex items-center gap-2 rounded-full bg-[#c8f028] px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-[0_0_24px_rgba(200,240,40,0.35)] hover:brightness-105"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            New test plan
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => openCreateModal(false)}
            className="inline-flex items-center gap-2 rounded-full bg-[#c8f028] px-6 py-3 text-sm font-extrabold text-slate-950"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            New test plan
          </button>
          {tests.map((t) => {
            const total = t.sessions?.length ?? 0;
            const done = t.sessions?.filter((s) => s.done).length ?? 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTestId(t.id)}
                className="flex w-full items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-[#0d1420] p-5 text-left hover:border-[#c8f028]/50 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <ProgressRing pct={pct} size={64} />
                  <div className="min-w-0 space-y-1">
                    <div className="font-display text-lg font-extrabold text-white truncate">
                      {t.title}
                    </div>
                    <div className="text-xs text-slate-400">
                      {formatShortDate(t.date)} · {done}/{total} sessions ·{" "}
                      {t.hoursPerDay ?? 4} h/day
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {/* --- COACHING TEST PLAN MODAL (Matches Screenshot 080656) --- */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-700/80 bg-[#0b1019] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-gradient-to-r from-[#1c260b] to-[#0b1019] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c8f028] text-slate-950">
                  <Target className="h-5 w-5" />
                </div>
                <h2 className="font-display text-xl font-extrabold text-white">
                  Coaching test plan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Test Name
                </label>
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="Weekly test"
                  className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-4 py-3 text-sm text-white focus:border-[#c8f028] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Target className="h-3.5 w-3.5 text-amber-400" />
                    Test Date
                  </label>
                  <input
                    type="date"
                    value={testDate}
                    onChange={(e) => setTestDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-3 py-2.5 text-xs sm:text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-[#c8f028]" />
                    Start From
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#0e1522] px-3 py-2.5 text-xs sm:text-sm text-white"
                  />
                </div>
              </div>

              {/* Self-study hours a day */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Self-study hours a day
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setHoursPerDay((h) => Math.max(1, h - 1))}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 hover:border-[#c8f028]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono-num text-2xl font-extrabold text-[#c8f028] w-8 text-center">
                    {hoursPerDay}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHoursPerDay((h) => Math.min(12, h + 1))}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 hover:border-[#c8f028]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Days off */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Days off
                </div>
                <div className="flex flex-wrap gap-2">
                  {OFF_DAYS.map((wd) => {
                    const active = daysOff.includes(wd.dow);
                    return (
                      <button
                        key={wd.label}
                        type="button"
                        onClick={() =>
                          setDaysOff((prev) =>
                            prev.includes(wd.dow)
                              ? prev.filter((x) => x !== wd.dow)
                              : [...prev, wd.dow]
                          )
                        }
                        className={`flex h-11 w-11 items-center justify-center rounded-full border text-xs font-extrabold transition-colors ${
                          active
                            ? "border-rose-400 bg-rose-500/20 text-rose-300"
                            : "border-slate-700 bg-slate-900 text-slate-200"
                        }`}
                      >
                        {wd.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chapters in the test */}
              <div className="rounded-2xl border border-slate-800 bg-[#0d1422] p-3.5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Chapters in the test
                </div>
                <div className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-[#0a0f18] p-1">
                  {(
                    [
                      { id: "Physics", icon: Atom, on: "bg-sky-400 text-slate-950", off: "text-sky-400" },
                      { id: "Chemistry", icon: FlaskConical, on: "bg-emerald-400 text-slate-950", off: "text-emerald-400" },
                      { id: "Maths", icon: Sigma, on: "bg-violet-400 text-slate-950", off: "text-violet-400" },
                      { id: "Other", icon: Layers, on: "bg-amber-400 text-slate-950", off: "text-amber-400" },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSubTab(t.id)}
                        className={`flex h-9 w-11 items-center justify-center rounded-full transition-colors ${
                          subTab === t.id ? t.on : t.off
                        }`}
                        aria-label={t.id}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>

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
                        className="flex w-full items-center gap-3 py-2.5 px-1.5 text-left hover:bg-slate-800/40 rounded-lg"
                      >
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
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-800 bg-[#090d16] px-5 py-3.5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Check className="h-3.5 w-3.5 text-[#c8f028]" />
                <span>
                  {studyDaysCount} study days · {selectedChapters.length} chapters
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-2xl border border-slate-700 bg-slate-900 py-3 text-sm font-bold text-slate-200"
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
        </div>
      )}
    </div>
  );
};
