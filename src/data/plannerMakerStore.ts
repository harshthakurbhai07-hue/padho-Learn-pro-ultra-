import { ALL_CHAPTERS } from "./syllabusData";

export type PlannerSubjectTab = "Physics" | "Chemistry" | "Maths" | "Other";

export interface PlannerGoal {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  tag?: "DPP" | "PYQs" | "Revision" | "Custom";
  done: boolean;
  createdAt: string;
}

export interface PlannerHabit {
  id: string;
  name: string;
  icon: "moon" | "sun" | "dumbbell" | "flower" | "repeat" | "star";
  completedDates: string[]; // YYYY-MM-DD
}

export interface TrackerStage {
  id: string;
  name: string;
  color: "sky" | "violet" | "amber" | "emerald" | "pink" | "lime";
}

export interface TrackerChapterRow {
  id: string;
  name: string;
  subject: PlannerSubjectTab;
  classLevel: 11 | 12 | "Basic";
  stagesDone: Record<string, boolean>; // stageId -> boolean
}

export interface ChapterTracker {
  id: string;
  name: string;
  targetDate: string;
  stages: TrackerStage[];
  chapters: TrackerChapterRow[];
  createdAt: string;
}

export interface BatchLectureItem {
  id: string;
  chapterId: string;
  chapterName: string;
  subject: PlannerSubjectTab;
  lectureNumber: number;
  totalLecturesInChapter: number;
  scheduledDate: string; // YYYY-MM-DD
  done: boolean;
}

export interface BatchPlan {
  id: string;
  name: string;
  startDate: string;
  finishBy: string;
  lecturesPerDay: number;
  classDays: number[]; // 0=Sun..6=Sat
  orderMode: "subjects-together" | "chapter-by-chapter";
  lectures: BatchLectureItem[];
  createdAt: string;
}

export interface CoachingTestSession {
  id: string;
  date: string; // YYYY-MM-DD
  chapterName: string;
  subject: PlannerSubjectTab;
  kind: "Theory" | "PYQs" | "Revision";
  minutes: number;
  done: boolean;
}

export interface CoachingTestItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (test date)
  startDate?: string; // YYYY-MM-DD
  hoursPerDay?: number;
  daysOff?: number[]; // 0=Sun..6=Sat
  chapterNames?: string[];
  sessions?: CoachingTestSession[];
  syllabus: string;
  targetMarks: number;
  ready: boolean;
}

export function generateCoachingTestSessions(params: {
  startDate: string;
  testDate: string;
  hoursPerDay: number;
  daysOff: number[];
  chapters: { name: string; subject: PlannerSubjectTab }[];
}): CoachingTestSession[] {
  const { startDate, testDate, hoursPerDay, daysOff, chapters } = params;
  const startKey = startDate || toLocalDateKey();
  const endKey = testDate >= startKey ? testDate : addDays(startKey, 7);
  const studyDays: string[] = [];
  let cursor = startKey;
  let guard = 0;
  while (cursor <= endKey && guard < 120) {
    const dow = new Date(cursor + "T12:00:00").getDay();
    if (!daysOff.includes(dow)) studyDays.push(cursor);
    cursor = addDays(cursor, 1);
    guard++;
  }
  if (studyDays.length === 0) studyDays.push(startKey);

  const chosen =
    chapters.length > 0
      ? chapters
      : [{ name: "Units and Dimensions", subject: "Physics" as PlannerSubjectTab }];
  const minsPerDay = Math.max(60, Math.round(hoursPerDay * 60));

  const sessions: CoachingTestSession[] = [];
  studyDays.forEach((d, idx) => {
    const ch = chosen[idx % chosen.length];
    const progress = idx / Math.max(1, studyDays.length);
    const kind: CoachingTestSession["kind"] =
      progress < 0.55 ? "Theory" : progress < 0.85 ? "PYQs" : "Revision";
    sessions.push({
      id: `cts-${d}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      date: d,
      chapterName: ch.name,
      subject: ch.subject,
      kind,
      minutes: minsPerDay,
      done: false,
    });
  });
  return sessions;
}

export interface CalendarEventItem {
  id: string;
  date: string; // YYYY-MM-DD
  hour: string; // e.g. "06:00"
  title: string;
  kind: "task" | "class" | "test";
  done: boolean;
}

export interface PlannerMakerData {
  goals: PlannerGoal[];
  habits: PlannerHabit[];
  trackers: ChapterTracker[];
  batches: BatchPlan[];
  coachingTests: CoachingTestItem[];
  calendarEvents: CalendarEventItem[];
}

export const PLANNER_MAKER_KEY = "padho_planner_maker_v1";

export const BASICS_CHAPTERS: {
  id: string;
  name: string;
  subject: PlannerSubjectTab;
  classLevel: "Basic";
}[] = [
  { id: "basic-maths-phy", name: "Basic Maths for Physics", subject: "Physics", classLevel: "Basic" },
  { id: "basic-vectors-phy", name: "Vectors (Basics)", subject: "Physics", classLevel: "Basic" },
  { id: "basic-mole-chem", name: "Mole & Stoichiometry Basics", subject: "Chemistry", classLevel: "Basic" },
  { id: "basic-iupac-chem", name: "IUPAC & GOC Foundations", subject: "Chemistry", classLevel: "Basic" },
  { id: "basic-logs-math", name: "Basic Maths & Logarithms", subject: "Maths", classLevel: "Basic" },
  { id: "basic-ineq-math", name: "Wavy Curve & Inequalities", subject: "Maths", classLevel: "Basic" },
];

export const STAGE_COLOR_CYCLE: TrackerStage["color"][] = [
  "sky",
  "violet",
  "amber",
  "emerald",
  "pink",
  "lime",
];

export function toLocalDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(dateKey: string, offset: number): string {
  const d = new Date(dateKey + "T12:00:00");
  if (!Number.isFinite(d.getTime())) return toLocalDateKey();
  d.setDate(d.getDate() + offset);
  return toLocalDateKey(d);
}

export function formatShortDate(dateKey: string): string {
  const d = new Date(dateKey + "T12:00:00");
  if (!Number.isFinite(d.getTime())) return dateKey;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatFullToday(dateKey: string): string {
  const d = new Date(dateKey + "T12:00:00");
  if (!Number.isFinite(d.getTime())) return dateKey;
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getHabitStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const today = toLocalDateKey();
  let cur = set.has(today) ? today : addDays(today, -1);
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (set.has(cur)) {
      streak++;
      cur = addDays(cur, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function getDefaultPlannerData(): PlannerMakerData {
  return {
    goals: [],
    habits: [
      {
        id: "habit-sleep-11",
        name: "Sleep by 11:00 PM",
        icon: "moon",
        completedDates: [],
      },
    ],
    trackers: [],
    batches: [],
    coachingTests: [],
    calendarEvents: [],
  };
}

export function readPlannerData(): PlannerMakerData {
  try {
    const raw = window.localStorage.getItem(PLANNER_MAKER_KEY);
    if (!raw) return getDefaultPlannerData();
    const parsed = JSON.parse(raw) as Partial<PlannerMakerData>;
    return {
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      habits:
        Array.isArray(parsed.habits) && parsed.habits.length > 0
          ? parsed.habits
          : getDefaultPlannerData().habits,
      trackers: Array.isArray(parsed.trackers) ? parsed.trackers : [],
      batches: Array.isArray(parsed.batches) ? parsed.batches : [],
      coachingTests: Array.isArray(parsed.coachingTests) ? parsed.coachingTests : [],
      calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : [],
    };
  } catch {
    return getDefaultPlannerData();
  }
}

export function savePlannerData(data: PlannerMakerData) {
  try {
    window.localStorage.setItem(PLANNER_MAKER_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

// Estimate lecture count per chapter realistically for JEE syllabus
export function estimateLecturesForChapter(name: string): number {
  const lower = name.toLowerCase();
  if (lower.includes("basic") || lower.includes("unit") || lower.includes("error")) return 3;
  if (
    lower.includes("electrostat") ||
    lower.includes("rotation") ||
    lower.includes("bonding") ||
    lower.includes("integration") ||
    lower.includes("optics") ||
    lower.includes("thermodyn") ||
    lower.includes("equilibrium")
  ) {
    return 8;
  }
  if (lower.includes("coordination") || lower.includes("goc") || lower.includes("motion")) {
    return 6;
  }
  return 5;
}

export function generateBatchSchedule(params: {
  selectedChapters: {
    id: string;
    name: string;
    subject: PlannerSubjectTab;
    lecturesCount?: number;
  }[];
  startDate: string;
  lecturesPerDay: number;
  classDays: number[];
  orderMode: "subjects-together" | "chapter-by-chapter";
}): BatchLectureItem[] {
  const { selectedChapters, startDate, lecturesPerDay, classDays, orderMode } = params;
  if (selectedChapters.length === 0) return [];
  const activeDays = classDays.length > 0 ? classDays : [1, 2, 3, 4, 5, 6];
  const perDay = Math.max(1, lecturesPerDay);

  // Build chapter lecture queues
  const expandedByChapter = selectedChapters.map((ch) => {
    const count = Math.max(1, ch.lecturesCount ?? estimateLecturesForChapter(ch.name));
    const items: Omit<BatchLectureItem, "scheduledDate">[] = [];
    for (let i = 1; i <= count; i++) {
      items.push({
        id: `lec-${ch.id}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        chapterId: ch.id,
        chapterName: ch.name,
        subject: ch.subject,
        lectureNumber: i,
        totalLecturesInChapter: count,
        done: false,
      });
    }
    return items;
  });

  const ordered: Omit<BatchLectureItem, "scheduledDate">[] = [];
  if (orderMode === "chapter-by-chapter") {
    for (const q of expandedByChapter) ordered.push(...q);
  } else {
    // Interleave Physics, Chemistry, Maths, Other in round-robin order
    const buckets: Record<PlannerSubjectTab, Omit<BatchLectureItem, "scheduledDate">[]> = {
      Physics: [],
      Chemistry: [],
      Maths: [],
      Other: [],
    };
    expandedByChapter.forEach((q) => {
      if (q[0]) buckets[q[0].subject].push(...q);
    });
    const keys: PlannerSubjectTab[] = ["Physics", "Chemistry", "Maths", "Other"];
    let added = true;
    while (added) {
      added = false;
      for (const k of keys) {
        if (buckets[k].length > 0) {
          ordered.push(buckets[k].shift()!);
          added = true;
        }
      }
    }
  }

  // Assign scheduledDate respecting classDays and lecturesPerDay
  let cursor = startDate || toLocalDateKey();
  let guard = 0;
  const moveToNextClassDay = (key: string) => {
    let k = key;
    let g = 0;
    while (g < 14) {
      const dow = new Date(k + "T12:00:00").getDay();
      if (activeDays.includes(dow)) return k;
      k = addDays(k, 1);
      g++;
    }
    return k;
  };
  cursor = moveToNextClassDay(cursor);

  const scheduled: BatchLectureItem[] = [];
  let usedToday = 0;
  for (const item of ordered) {
    if (usedToday >= perDay) {
      cursor = moveToNextClassDay(addDays(cursor, 1));
      usedToday = 0;
    }
    scheduled.push({ ...item, scheduledDate: cursor });
    usedToday++;
    guard++;
    if (guard > 2000) break;
  }

  return scheduled;
}

export function getAllCatalogChapters(): {
  id: string;
  name: string;
  subject: PlannerSubjectTab;
  classLevel: 11 | 12 | "Basic";
  priority: "High" | "Medium" | "Low";
}[] {
  const basics = BASICS_CHAPTERS.map((b) => ({
    ...b,
    priority: "Low" as const,
  }));
  const syllabus = ALL_CHAPTERS.filter(
    (c) => c.subject === "Physics" || c.subject === "Chemistry" || c.subject === "Maths"
  ).map((c) => ({
    id: c.id,
    name: c.name,
    subject: c.subject as PlannerSubjectTab,
    classLevel: c.classLevel as 11 | 12,
    priority:
      c.priority === "Must-do" || c.priority === "High-value"
        ? ("High" as const)
        : c.priority === "Solid scorer"
        ? ("Medium" as const)
        : ("Low" as const),
  }));
  return [...basics, ...syllabus];
}
