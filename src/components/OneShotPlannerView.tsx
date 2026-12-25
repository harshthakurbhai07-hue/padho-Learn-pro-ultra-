import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Flag,
  Play,
} from "lucide-react";
import type { RouteId } from "../types";
import { ALL_CHAPTERS } from "../data/syllabusData";
import { addDays, formatShortDate, toLocalDateKey } from "../data/plannerMakerStore";

interface OneShotPlannerViewProps {
  onNavigate: (route: RouteId) => void;
}

type SeriesId = "manzil" | "longest" | "shortest";
type ChapterMode = "oneshot" | "full" | "pyqs";
type SubjectKey = "Physics" | "Chemistry" | "Maths";

interface OneShotProgress {
  series: SeriesId;
  hoursPerDay: number;
  subjects: SubjectKey[];
  mode: ChapterMode;
  includeLeftOut: boolean;
  finishBy: string;
  watchedParts: Record<string, boolean>;
}

const STORAGE_KEY = "padho_one_shot_planner_v1";

const LEFT_OUT_NAMES = new Set([
  "Units, Dimensions & Errors",
  "Units & Dimensions",
  "Mechanical Properties of Solids",
  "Kinetic Theory of Gases",
  "Magnetism & Matter",
  "Electromagnetic Waves",
  "Nuclei",
  "Experimental Physics",
  "Redox Reactions",
  "Salt Analysis & Practical Chemistry",
  "Biomolecules",
  "Purification & Organic Practical",
  "Sets & Relations",
  "Statistics",
  "Inverse Trigonometric Functions",
  "Differentiation",
  "Hyperbola",
]);

const TEACHER_MAP: Record<SubjectKey, Record<SeriesId, string>> = {
  Physics: {
    manzil: "Saleem Sir (PW)",
    longest: "ABJ Sir (Mohit Tyagi)",
    shortest: "Eduniti (Mohit Sir)",
  },
  Chemistry: {
    manzil: "Faisal Sir (PW)",
    longest: "Alk / NS Sir",
    shortest: "DexterChem Quick",
  },
  Maths: {
    manzil: "Sachin Jakhar Sir (PW)",
    longest: "Mohit Tyagi Sir",
    shortest: "MathonGo (Anup Sir)",
  },
};

function formatDurationHM(totalMinutes: number) {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function readState(): OneShotProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        series: "manzil",
        hoursPerDay: 3,
        subjects: ["Physics", "Chemistry", "Maths"],
        mode: "oneshot",
        includeLeftOut: false,
        finishBy: "",
        watchedParts: {},
      };
    }
    const p = JSON.parse(raw) as Partial<OneShotProgress>;
    return {
      series: p.series === "longest" || p.series === "shortest" ? p.series : "manzil",
      hoursPerDay:
        typeof p.hoursPerDay === "number" ? Math.max(1, Math.min(10, p.hoursPerDay)) : 3,
      subjects:
        Array.isArray(p.subjects) && p.subjects.length > 0
          ? p.subjects
          : ["Physics", "Chemistry", "Maths"],
      mode: p.mode === "full" || p.mode === "pyqs" ? p.mode : "oneshot",
      includeLeftOut: Boolean(p.includeLeftOut),
      finishBy: typeof p.finishBy === "string" ? p.finishBy : "",
      watchedParts: p.watchedParts ?? {},
    };
  } catch {
    return {
      series: "manzil",
      hoursPerDay: 3,
      subjects: ["Physics", "Chemistry", "Maths"],
      mode: "oneshot",
      includeLeftOut: false,
      finishBy: "",
      watchedParts: {},
    };
  }
}

export const OneShotPlannerView: React.FC<OneShotPlannerViewProps> = ({
  onNavigate,
}) => {
  const [cfg, setCfg] = useState<OneShotProgress>(() => readState());
  const [visibleDaysCount, setVisibleDaysCount] = useState(7);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore storage quota errors
    }
  }, [cfg]);

  const baseChapters = useMemo(
    () =>
      ALL_CHAPTERS.filter(
        (c) =>
          (c.subject === "Physics" ||
            c.subject === "Chemistry" ||
            c.subject === "Maths") &&
          cfg.subjects.includes(c.subject as SubjectKey)
      ),
    [cfg.subjects]
  );

  const leftOutChapters = useMemo(
    () => baseChapters.filter((c) => LEFT_OUT_NAMES.has(c.name)),
    [baseChapters]
  );

  const includedChapters = useMemo(() => {
    const raw = cfg.includeLeftOut
      ? baseChapters
      : baseChapters.filter((c) => !LEFT_OUT_NAMES.has(c.name));
    // Interleave Physics, Chemistry, Maths just like screenshots 080630 & 080634
    const bySub: Record<SubjectKey, typeof raw> = {
      Physics: [],
      Chemistry: [],
      Maths: [],
    };
    raw.forEach((c) => bySub[c.subject as SubjectKey].push(c));
    const ordered: typeof raw = [];
    let pushed = true;
    while (pushed) {
      pushed = false;
      for (const s of ["Physics", "Chemistry", "Maths"] as const) {
        if (bySub[s].length > 0) {
          ordered.push(bySub[s].shift()!);
          pushed = true;
        }
      }
    }
    return ordered;
  }, [baseChapters, cfg.includeLeftOut]);

  // Estimate duration per chapter (minutes) based on series & mode
  const chapterPlans = useMemo(() => {
    const seriesMult =
      cfg.series === "longest" ? 1.45 : cfg.series === "shortest" ? 0.45 : 1;
    const modeMult = cfg.mode === "full" ? 1.55 : cfg.mode === "pyqs" ? 0.42 : 1;
    return includedChapters.map((ch) => {
      const baseMins =
        ch.priority === "Must-do" ? 420 : ch.priority === "High-value" ? 360 : 280;
      const totalMins = Math.max(90, Math.round(baseMins * seriesMult * modeMult));
      return {
        id: ch.id,
        name: ch.name,
        subject: ch.subject as SubjectKey,
        totalMins,
        teacher: TEACHER_MAP[ch.subject as SubjectKey][cfg.series],
      };
    });
  }, [includedChapters, cfg.series, cfg.mode]);

  // Build day-by-day split schedule at hoursPerDay
  const scheduleDays = useMemo(() => {
    const dailyCapMins = Math.max(60, Math.round(cfg.hoursPerDay * 60));
    const todayKey = toLocalDateKey();
    const days: {
      dayIndex: number;
      dateKey: string;
      totalMins: number;
      primarySubject: SubjectKey;
      segments: {
        partId: string;
        chapterId: string;
        chapterName: string;
        subject: SubjectKey;
        teacher: string;
        partNum: number;
        totalParts: number;
        minutes: number;
        isLastPart: boolean;
      }[];
    }[] = [];

    let curDateIdx = 0;
    let remainingToday = dailyCapMins;
    let currentDay: (typeof days)[number] | null = null;

    const ensureDay = (sub: SubjectKey) => {
      if (!currentDay || remainingToday <= 0) {
        currentDay = {
          dayIndex: curDateIdx + 1,
          dateKey: addDays(todayKey, curDateIdx),
          totalMins: 0,
          primarySubject: sub,
          segments: [],
        };
        days.push(currentDay);
        curDateIdx++;
        remainingToday = dailyCapMins;
      }
      return currentDay;
    };

    for (const ch of chapterPlans) {
      const estParts = Math.max(1, Math.ceil(ch.totalMins / dailyCapMins));
      let left = ch.totalMins;
      let pNum = 1;
      while (left > 0) {
        const d = ensureDay(ch.subject);
        const take = Math.min(left, remainingToday);
        const isLast = take >= left;
        d.segments.push({
          partId: `${ch.id}-p${pNum}`,
          chapterId: ch.id,
          chapterName: ch.name,
          subject: ch.subject,
          teacher: ch.teacher,
          partNum: pNum,
          totalParts: Math.max(estParts, pNum),
          minutes: take,
          isLastPart: isLast,
        });
        d.totalMins += take;
        remainingToday -= take;
        left -= take;
        pNum++;
      }
    }

    // Backfill exact totalParts per chapter
    const maxPartByChapter: Record<string, number> = {};
    for (const d of days) {
      for (const s of d.segments) {
        maxPartByChapter[s.chapterId] = Math.max(
          maxPartByChapter[s.chapterId] ?? 0,
          s.partNum
        );
      }
    }
    for (const d of days) {
      for (const s of d.segments) {
        s.totalParts = maxPartByChapter[s.chapterId] ?? s.totalParts;
      }
    }

    return days;
  }, [chapterPlans, cfg.hoursPerDay]);

  const subjectStats = useMemo(() => {
    const map: Record<SubjectKey, { count: number; mins: number }> = {
      Physics: { count: 0, mins: 0 },
      Chemistry: { count: 0, mins: 0 },
      Maths: { count: 0, mins: 0 },
    };
    for (const ch of chapterPlans) {
      map[ch.subject].count++;
      map[ch.subject].mins += ch.totalMins;
    }
    return map;
  }, [chapterPlans]);

  const totalMinutesAll = useMemo(
    () => chapterPlans.reduce((s, c) => s + c.totalMins, 0),
    [chapterPlans]
  );

  const watchedMinutes = useMemo(() => {
    let sum = 0;
    for (const d of scheduleDays) {
      for (const seg of d.segments) {
        if (cfg.watchedParts[seg.partId]) sum += seg.minutes;
      }
    }
    return sum;
  }, [scheduleDays, cfg.watchedParts]);

  const watchedChaptersCount = useMemo(() => {
    const doneByChapter: Record<string, boolean> = {};
    for (const d of scheduleDays) {
      for (const seg of d.segments) {
        if (seg.isLastPart && cfg.watchedParts[seg.partId]) {
          doneByChapter[seg.chapterId] = true;
        }
      }
    }
    return Object.keys(doneByChapter).length;
  }, [scheduleDays, cfg.watchedParts]);

  const leftMinutes = Math.max(0, totalMinutesAll - watchedMinutes);
  const overallPct =
    chapterPlans.length > 0
      ? Math.round((watchedChaptersCount / chapterPlans.length) * 100)
      : 0;
  const daysCount = scheduleDays.length;
  const finishKey = scheduleDays[daysCount - 1]?.dateKey ?? toLocalDateKey();
  const finishDateFormatted = new Date(finishKey + "T12:00:00").toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "short", year: "numeric" }
  );

  const toggleSubject = (sub: SubjectKey) => {
    setCfg((prev) => {
      const has = prev.subjects.includes(sub);
      if (has && prev.subjects.length === 1) return prev;
      return {
        ...prev,
        subjects: has ? prev.subjects.filter((x) => x !== sub) : [...prev.subjects, sub],
      };
    });
  };

  const toggleWatched = (partId: string) => {
    setCfg((prev) => ({
      ...prev,
      watchedParts: { ...prev.watchedParts, [partId]: !prev.watchedParts[partId] },
    }));
  };

  const ringCirc = 2 * Math.PI * 28;
  const ringOffset = ringCirc - (overallPct / 100) * ringCirc;

  const totalBarMins = Math.max(1, totalMinutesAll);
  const phyPct = (subjectStats.Physics.mins / totalBarMins) * 100;
  const chemPct = (subjectStats.Chemistry.mins / totalBarMins) * 100;
  const mathPct = (subjectStats.Maths.mins / totalBarMins) * 100;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-24">
      {/* Top Back Pill */}
      <button
        type="button"
        onClick={() => onNavigate("planner-maker")}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1420] px-4 py-2 text-xs font-bold text-slate-200 hover:border-[#c8f028]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Chapter Roadmap
      </button>

      {/* Title */}
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          One Shot <span className="text-[#c8f028]">Planner</span>
        </h1>
        <p className="text-sm text-slate-400">
          Your series, your hours. We lay out the days.
        </p>
      </div>

      {/* Config Card (Matches Screenshot 080617) */}
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-b from-[#171d0d] via-[#0c121b] to-[#0a0f18] p-5 space-y-5">
        {/* Series */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Series
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: "manzil",
                  title: "PW Manzil",
                  sub: "Full one shots",
                  bar: "bg-amber-400",
                  active: "border-amber-400/70 bg-amber-500/12",
                },
                {
                  id: "longest",
                  title: "Longest",
                  sub: "Learn from zero",
                  bar: "bg-violet-400",
                  active: "border-violet-400/70 bg-violet-500/12",
                },
                {
                  id: "shortest",
                  title: "Shortest",
                  sub: "Quick revision",
                  bar: "bg-teal-400",
                  active: "border-teal-400/70 bg-teal-500/12",
                },
              ] as const
            ).map((s) => {
              const isAct = cfg.series === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCfg((prev) => ({ ...prev, series: s.id }))}
                  className={`rounded-2xl border p-3 text-left transition-colors space-y-2 ${
                    isAct
                      ? s.active
                      : "border-slate-800 bg-[#0b1019] hover:border-slate-600"
                  }`}
                >
                  <span className={`block h-1.5 w-8 rounded-full ${s.bar}`} />
                  <div className="font-display text-xs sm:text-sm font-extrabold text-white">
                    {s.title}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-400 leading-tight">
                    {s.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hours a day Slider */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Hours a day
            </span>
            <span className="font-mono-num text-lg font-extrabold text-[#c8f028]">
              {cfg.hoursPerDay}h
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={cfg.hoursPerDay}
            onChange={(e) =>
              setCfg((prev) => ({ ...prev, hoursPerDay: Number(e.target.value) }))
            }
            className="w-full h-2.5 rounded-full appearance-none cursor-pointer bg-slate-700 accent-[#c8f028]"
            style={{
              background: `linear-gradient(to right, #c8f028 0%, #c8f028 ${((cfg.hoursPerDay - 1) / 9) * 100}%, #334155 ${((cfg.hoursPerDay - 1) / 9) * 100}%, #334155 100%)`,
            }}
          />
        </div>

        {/* Subjects Pills */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Subjects
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                {
                  id: "Physics",
                  on: "bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.35)]",
                },
                {
                  id: "Chemistry",
                  on: "bg-emerald-400 text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.35)]",
                },
                {
                  id: "Maths",
                  on: "bg-violet-400 text-slate-950 shadow-[0_0_16px_rgba(167,139,250,0.35)]",
                },
              ] as const
            ).map((s) => {
              const active = cfg.subjects.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSubject(s.id)}
                  className={`rounded-full px-5 py-2 text-xs sm:text-sm font-extrabold transition-all ${
                    active
                      ? s.on
                      : "border border-slate-700 bg-[#0b1019] text-slate-400"
                  }`}
                >
                  {s.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chapters Mode Pills */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Chapters
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "oneshot", label: "One shot", on: "bg-[#c8f028] text-slate-950" },
                { id: "full", label: "Full lectures", on: "bg-rose-400 text-slate-950" },
                { id: "pyqs", label: "PYQs only", on: "bg-sky-400 text-slate-950" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCfg((prev) => ({ ...prev, mode: m.id }))}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition-colors ${
                  cfg.mode === m.id
                    ? m.on
                    : "border border-slate-700 bg-[#0b1019] text-slate-200 hover:border-slate-500"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Left Out */}
        {leftOutChapters.length > 0 && (
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">
              {cfg.includeLeftOut ? "Included all:" : "Left out:"}
            </strong>{" "}
            {leftOutChapters.map((c) => c.name).join(", ")}.{" "}
            <button
              type="button"
              onClick={() =>
                setCfg((prev) => ({ ...prev, includeLeftOut: !prev.includeLeftOut }))
              }
              className="font-bold text-[#c8f028] border-b border-dotted border-[#c8f028]"
            >
              {cfg.includeLeftOut ? "Skip minor chapters" : "Add them all"}
            </button>
          </p>
        )}

        {/* Finish By Optional */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Finish by (optional)
          </label>
          <input
            type="date"
            value={cfg.finishBy}
            onChange={(e) => setCfg((prev) => ({ ...prev, finishBy: e.target.value }))}
            className="w-full sm:w-64 rounded-xl border border-slate-700 bg-[#0b1019] px-4 py-2.5 text-sm text-white focus:border-[#c8f028] focus:outline-none"
          />
        </div>
      </section>

      {/* Summary KPI Cards (Matches Screenshot 080625) */}
      <div className="space-y-3">
        <div className="flex items-center gap-4 rounded-3xl border border-slate-800 bg-[#0d1420] p-5">
          <div className="relative flex h-16 w-16 items-center justify-center shrink-0">
            <svg viewBox="0 0 68 68" className="h-16 w-16 -rotate-90">
              <circle
                cx="34"
                cy="34"
                r="28"
                fill="none"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="6"
              />
              <circle
                cx="34"
                cy="34"
                r="28"
                fill="none"
                stroke="#c8f028"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="absolute font-mono-num text-xs font-extrabold text-white">
              {overallPct}%
            </span>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-extrabold text-white">
              <span className="text-[#c8f028]">{watchedChaptersCount}</span>/
              {chapterPlans.length}
            </div>
            <div className="text-xs text-slate-400">chapters watched</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl border border-sky-500/25 bg-gradient-to-br from-[#0e2038] to-[#0b1019] p-4 space-y-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
              <Clock className="h-4 w-4" />
            </div>
            <div className="font-mono-num text-xl font-extrabold text-white">
              {formatDurationHM(leftMinutes)}
            </div>
            <div className="text-xs text-slate-400">left to watch</div>
          </div>

          <div className="rounded-3xl border border-violet-500/25 bg-gradient-to-br from-[#1f1638] to-[#0b1019] p-4 space-y-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <Calendar className="h-4 w-4" />
            </div>
            <div className="font-mono-num text-xl font-extrabold text-white">
              {daysCount} days
            </div>
            <div className="text-xs text-slate-400">at {cfg.hoursPerDay}h a day</div>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-[#0d261d] to-[#0b1019] p-5 space-y-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <Flag className="h-4 w-4" />
          </div>
          <div className="font-display text-2xl font-extrabold text-white">
            {finishDateFormatted}
          </div>
          <div className="text-xs text-slate-400">you finish on</div>
        </div>

        {/* Horizontal Stacked Subject Breakdown Bar */}
        <div className="rounded-3xl border border-slate-800 bg-[#0d1420] p-5 space-y-3.5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
            {phyPct > 0 && <div className="bg-sky-400" style={{ width: `${phyPct}%` }} />}
            {chemPct > 0 && <div className="bg-emerald-400" style={{ width: `${chemPct}%` }} />}
            {mathPct > 0 && <div className="bg-violet-400" style={{ width: `${mathPct}%` }} />}
          </div>
          <div className="space-y-1.5 text-xs">
            {(
              [
                { id: "Physics", dot: "bg-sky-400", text: "text-sky-400" },
                { id: "Chemistry", dot: "bg-emerald-400", text: "text-emerald-400" },
                { id: "Maths", dot: "bg-violet-400", text: "text-violet-400" },
              ] as const
            )
              .filter((s) => subjectStats[s.id].count > 0)
              .map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
                  <span className={`font-bold ${s.text}`}>{s.id}</span>
                  <span className="text-slate-400 font-mono-num">
                    {subjectStats[s.id].count} lectures ·{" "}
                    {formatDurationHM(subjectStats[s.id].mins)}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Day-by-Day Vertical Timeline (Matches Screenshots 080630 & 080634) */}
      <div className="relative pl-7 space-y-4">
        <div className="pointer-events-none absolute left-[11px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-[#c8f028] via-sky-400/70 to-violet-400/70" />

        {scheduleDays.slice(0, visibleDaysCount).map((day) => {
          const isToday = day.dayIndex === 1;
          const nodeBorder = isToday
            ? "border-[#c8f028] bg-[#1b240e]"
            : day.primarySubject === "Physics"
            ? "border-sky-400 bg-[#0d1f33]"
            : day.primarySubject === "Chemistry"
            ? "border-emerald-400 bg-[#0d241c]"
            : "border-violet-400 bg-[#1c1433]";

          return (
            <div key={day.dateKey} className="relative">
              {/* Bullseye node dot */}
              <span
                className={`absolute -left-7 top-5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${nodeBorder}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isToday
                      ? "bg-[#c8f028]"
                      : day.primarySubject === "Physics"
                      ? "bg-sky-400"
                      : day.primarySubject === "Chemistry"
                      ? "bg-emerald-400"
                      : "bg-violet-400"
                  }`}
                />
              </span>

              <div
                className={`rounded-3xl border p-4 space-y-3 ${
                  isToday
                    ? "border-[#c8f028]/35 bg-gradient-to-br from-[#19220b] to-[#0c121b]"
                    : "border-slate-800 bg-[#0d1420]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-xs font-extrabold uppercase tracking-wider ${
                      isToday
                        ? "text-[#c8f028]"
                        : day.primarySubject === "Physics"
                        ? "text-sky-400"
                        : day.primarySubject === "Chemistry"
                        ? "text-emerald-400"
                        : "text-violet-400"
                    }`}
                  >
                    {isToday ? "Today" : `Day ${day.dayIndex}`}
                  </span>
                  <span className="font-display text-base font-extrabold text-white">
                    {formatShortDate(day.dateKey)}
                  </span>
                  <span className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-bold text-slate-300 font-mono-num">
                    {formatDurationHM(day.totalMins)}
                  </span>
                </div>

                <div className="space-y-2">
                  {day.segments.map((seg) => {
                    const barColor =
                      seg.subject === "Physics"
                        ? "bg-sky-400"
                        : seg.subject === "Chemistry"
                        ? "bg-emerald-400"
                        : "bg-violet-400";
                    const watched = Boolean(cfg.watchedParts[seg.partId]);
                    const ytHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(
                      `${seg.chapterName} JEE ${cfg.series === "manzil" ? "PW Manzil" : "One Shot"} ${seg.subject}`
                    )}`;

                    return (
                      <div
                        key={seg.partId}
                        className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-800/80 bg-black/30 px-3 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span className={`h-8 w-1 rounded-full shrink-0 ${barColor}`} />
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-bold leading-snug ${
                                watched ? "line-through text-slate-500" : "text-white"
                              }`}
                            >
                              {seg.chapterName}{" "}
                              <span className="text-xs font-normal text-slate-400">
                                part {seg.partNum}/{seg.totalParts}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {seg.teacher} · {formatDurationHM(seg.minutes)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={ytHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c8f028] text-slate-950 shadow-[0_0_16px_rgba(200,240,40,0.3)] hover:brightness-105"
                            aria-label={`Watch ${seg.chapterName}`}
                          >
                            <Play className="h-4 w-4 fill-current ml-0.5" />
                          </a>
                          {seg.isLastPart && (
                            <button
                              type="button"
                              onClick={() => toggleWatched(seg.partId)}
                              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                                watched
                                  ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                                  : "border-slate-600 text-slate-400 hover:border-[#c8f028]"
                              }`}
                              aria-label={`Mark ${seg.chapterName} watched`}
                            >
                              <Check className="h-4 w-4 stroke-[2.5]" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination button */}
      {scheduleDays.length > visibleDaysCount && (
        <button
          type="button"
          onClick={() => setVisibleDaysCount((v) => v + 14)}
          className="rounded-full border border-slate-700 bg-[#0d1420] px-6 py-3 text-sm font-bold text-slate-200 hover:border-[#c8f028]"
        >
          Show more days ({scheduleDays.length - visibleDaysCount} left)
        </button>
      )}
    </div>
  );
};
