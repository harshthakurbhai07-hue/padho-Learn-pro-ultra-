import { useCallback, useEffect, useState } from "react";
import type {
  AppState,
  BiweeklyTestConfig,
  ChapterStatus,
  CommunityPost,
  CustomSubject,
  CustomTestPaper,
  CustomTheoryEntry,
  DailyTask,
  Flashcard,
  FlashcardRating,
  MistakeEntry,
  PracticeLogEntry,
  StudyHoursLogEntry,
  TestAttempt,
  UserPreferences,
} from "../types";

const STORAGE_KEY = "padho_learn_pro_state_v1";

const DEFAULT_PREFERENCES: UserPreferences = {
  studentName: "Student",
  email: "",
  studentClass: "11th",
  examGoal: "JEE Main + Advanced",
  stream: "PCM",
  targetExamYear: 2028,
  accentTheme: "lime",
  viewStyle: "modern",
  liteMode: false,
  lowPowerFocus: false,
  language: "en",
  dailyGoalHours: 8,
  pomodoroFocusMin: 25,
  pomodoroBreakMin: 5,
  grindFocusMin: 50,
  grindBreakMin: 10,
  ambientSound: "off",
  ambientVolume: 0.45,
  examDates: {
    mainJan: "2028-01-22",
    mainApr: "2028-04-04",
    advanced: "2028-05-24",
  },
  fontScale: "md",
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLast7Labels(today = new Date()): string[] {
  const labels: string[] = [];
  for (let offset = 6; offset >= 1; offset--) {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    labels.push(WEEKDAYS[dt.getDay()]);
  }
  labels.push("Today");
  return labels;
}

function diffLocalDays(fromKey: string, toKey: string): number {
  const m1 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromKey);
  const m2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toKey);
  if (!m1 || !m2) return 0;
  const utc1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const utc2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.round((utc2 - utc1) / 86400000);
}

function rolloverStateForToday(st: AppState, now = new Date()): AppState {
  const todayKey = getLocalDateKey(now);
  if (!st.lastActiveDate) {
    return { ...st, lastActiveDate: todayKey };
  }
  if (st.lastActiveDate === todayKey) {
    return st;
  }
  const deltaDays = diffLocalDays(st.lastActiveDate, todayKey);
  if (deltaDays <= 0) {
    // Device clock moved backward or same day
    return st;
  }

  // Archive previous day's total cleanly into the last slot before shifting
  const prev7Secs = st.last7DaysSeconds.map((item, idx) =>
    idx === st.last7DaysSeconds.length - 1
      ? Math.max(item.seconds, st.focusSecondsToday)
      : item.seconds
  );
  while (prev7Secs.length < 7) prev7Secs.unshift(0);
  const shifted7 = [...prev7Secs.slice(-7)];
  const shift7 = Math.min(7, deltaDays);
  for (let i = 0; i < shift7; i++) {
    shifted7.shift();
    shifted7.push(0);
  }
  const labels = getLast7Labels(now);
  const nextLast7 = labels.map((day, idx) => ({ day, seconds: shifted7[idx] ?? 0 }));

  const prevHeat = [...st.heatmap91];
  if (prevHeat.length > 0) {
    prevHeat[prevHeat.length - 1] = Math.max(prevHeat[prevHeat.length - 1], st.focusSecondsToday);
  }
  while (prevHeat.length < 91) prevHeat.unshift(0);
  const shiftedHeat = prevHeat.slice(-91);
  const shiftH = Math.min(91, deltaDays);
  for (let i = 0; i < shiftH; i++) {
    shiftedHeat.shift();
    shiftedHeat.push(0);
  }

  const zeroedSubjects: Record<string, number> = {
    Physics: 0,
    Chemistry: 0,
    Maths: 0,
  };
  for (const key of Object.keys(st.focusBySubject)) {
    zeroedSubjects[key] = 0;
  }

  // Keep streak alive only if yesterday had activity and at most 1 day passed
  const studiedYesterday = st.focusSecondsToday >= 60 || st.lastStreakDate === st.lastActiveDate;
  const nextStreak = deltaDays === 1 && studiedYesterday ? st.dayStreak : 0;

  return {
    ...st,
    lastActiveDate: todayKey,
    dayStreak: nextStreak,
    focusSecondsToday: 0,
    focusBySubject: zeroedSubjects,
    last7DaysSeconds: nextLast7,
    heatmap91: shiftedHeat,
  };
}

export function createZeroedState(preservePrefs?: UserPreferences): AppState {
  const now = new Date();
  return {
    preferences: preservePrefs ?? DEFAULT_PREFERENCES,
    credits: 0,
    seasonXp: 0,
    dayStreak: 0,
    lastActiveDate: getLocalDateKey(now),
    focusSecondsToday: 0,
    focusBySubject: {
      Physics: 0,
      Chemistry: 0,
      Maths: 0,
    },
    customSubjects: [],
    last7DaysSeconds: getLast7Labels(now).map((day) => ({ day, seconds: 0 })),
    heatmap91: Array.from({ length: 91 }, () => 0),
    tasks: [],
    chapterStatuses: {},
    tickedTopics: {},
    flashcardRatings: {},
    customFlashcards: [],
    mindMapRevised: {},
    mindMapNotes: {},
    testAttempts: [],
    mistakes: [],
    practiceLogs: [],
    studyHoursLogs: [],
    bookmarks: {},
    customNotes: {},
    customTheory: [],
    customPapers: [],
    biweeklyTest: {
      title: "Upcoming Minor Test · 15-Day Biweekly",
      exam: "main",
      scheduledDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      chapterIds: [
        "phy-units",
        "phy-kin1d",
        "chem-mole",
        "chem-atom",
        "math-quad",
        "math-seq",
      ],
      totalQuestions: 30,
      durationMinutes: 60,
      markingCorrect: 4,
      markingWrong: -1,
    },
    communityPosts: [
      {
        id: "post-1",
        author: "Aarav Verma",
        role: "JEE 2027 Aspirant",
        subject: "Strategy",
        text: "Starting from 00:00 today! Target: finish Rotational Motion mind map + 50 flashcards before dinner.",
        likes: 14,
        timestamp: "2h ago",
      },
      {
        id: "post-2",
        author: "Diya Nair",
        role: "Top 1% Mock Solver",
        subject: "Chemistry",
        text: "Quick tip: Make a 1-pager just for d-block color anomalies & oxyacid basicities — free +12 marks in Mains.",
        likes: 27,
        timestamp: "5h ago",
      },
    ],
    chatMessages: [
      {
        id: "chat-1",
        sender: "Mentor Desk",
        text: "Welcome to padho Learn Pro Global Chat! Share your daily focus goal or ask a JEE strategy question.",
        time: "Now",
      },
    ],
    unlockedConqueror: true, // Free access inside user's personal Learn Pro app!
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function safeIsoDate(value: unknown, fallback: string): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : fallback;
}

function normalizeState(raw: unknown): AppState {
  const base = createZeroedState();
  if (!isPlainObject(raw)) return base;
  const parsed = raw as Partial<AppState>;
  const rawPrefs = isPlainObject(parsed.preferences)
    ? (parsed.preferences as Partial<UserPreferences>)
    : {};
  const rawDates = isPlainObject(rawPrefs.examDates)
    ? (rawPrefs.examDates as Partial<UserPreferences["examDates"]>)
    : {};
  const rawBiweekly = isPlainObject(parsed.biweeklyTest)
    ? (parsed.biweeklyTest as Partial<BiweeklyTestConfig>)
    : {};
  const rawFocusSub = isPlainObject(parsed.focusBySubject)
    ? (parsed.focusBySubject as Record<string, number>)
    : {};

  return {
    ...base,
    preferences: {
      ...base.preferences,
      ...rawPrefs,
      dailyGoalHours:
        typeof rawPrefs.dailyGoalHours === "number" &&
        Number.isFinite(rawPrefs.dailyGoalHours) &&
        rawPrefs.dailyGoalHours >= 1
          ? rawPrefs.dailyGoalHours
          : base.preferences.dailyGoalHours,
      pomodoroFocusMin:
        typeof rawPrefs.pomodoroFocusMin === "number" && rawPrefs.pomodoroFocusMin >= 1
          ? rawPrefs.pomodoroFocusMin
          : base.preferences.pomodoroFocusMin,
      pomodoroBreakMin:
        typeof rawPrefs.pomodoroBreakMin === "number" && rawPrefs.pomodoroBreakMin >= 1
          ? rawPrefs.pomodoroBreakMin
          : base.preferences.pomodoroBreakMin,
      grindFocusMin:
        typeof rawPrefs.grindFocusMin === "number" && rawPrefs.grindFocusMin >= 1
          ? rawPrefs.grindFocusMin
          : base.preferences.grindFocusMin,
      grindBreakMin:
        typeof rawPrefs.grindBreakMin === "number" && rawPrefs.grindBreakMin >= 1
          ? rawPrefs.grindBreakMin
          : base.preferences.grindBreakMin,
      examDates: {
        mainJan: safeIsoDate(rawDates.mainJan, base.preferences.examDates.mainJan),
        mainApr: safeIsoDate(rawDates.mainApr, base.preferences.examDates.mainApr),
        advanced: safeIsoDate(rawDates.advanced, base.preferences.examDates.advanced),
      },
    },
    credits: typeof parsed.credits === "number" && Number.isFinite(parsed.credits) ? parsed.credits : 0,
    seasonXp: typeof parsed.seasonXp === "number" && Number.isFinite(parsed.seasonXp) ? parsed.seasonXp : 0,
    dayStreak: typeof parsed.dayStreak === "number" && Number.isFinite(parsed.dayStreak) ? parsed.dayStreak : 0,
    lastActiveDate:
      typeof parsed.lastActiveDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDate)
        ? parsed.lastActiveDate
        : undefined,
    lastStreakDate:
      typeof parsed.lastStreakDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastStreakDate)
        ? parsed.lastStreakDate
        : undefined,
    focusSecondsToday:
      typeof parsed.focusSecondsToday === "number" && Number.isFinite(parsed.focusSecondsToday)
        ? parsed.focusSecondsToday
        : 0,
    focusBySubject: {
      Physics: 0,
      Chemistry: 0,
      Maths: 0,
      ...rawFocusSub,
    },
    customSubjects: Array.isArray(parsed.customSubjects) ? parsed.customSubjects : [],
    last7DaysSeconds:
      Array.isArray(parsed.last7DaysSeconds) && parsed.last7DaysSeconds.length > 0
        ? parsed.last7DaysSeconds
        : base.last7DaysSeconds,
    heatmap91:
      Array.isArray(parsed.heatmap91) && parsed.heatmap91.length > 0
        ? parsed.heatmap91
        : base.heatmap91,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    chapterStatuses: isPlainObject(parsed.chapterStatuses)
      ? (parsed.chapterStatuses as AppState["chapterStatuses"])
      : {},
    tickedTopics: isPlainObject(parsed.tickedTopics)
      ? (parsed.tickedTopics as AppState["tickedTopics"])
      : {},
    flashcardRatings: isPlainObject(parsed.flashcardRatings)
      ? (parsed.flashcardRatings as AppState["flashcardRatings"])
      : {},
    customFlashcards: Array.isArray(parsed.customFlashcards) ? parsed.customFlashcards : [],
    mindMapRevised: isPlainObject(parsed.mindMapRevised)
      ? (parsed.mindMapRevised as AppState["mindMapRevised"])
      : {},
    mindMapNotes: isPlainObject(parsed.mindMapNotes)
      ? (parsed.mindMapNotes as AppState["mindMapNotes"])
      : {},
    testAttempts: Array.isArray(parsed.testAttempts) ? parsed.testAttempts : [],
    mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    practiceLogs: Array.isArray(parsed.practiceLogs) ? parsed.practiceLogs : [],
    studyHoursLogs: Array.isArray(parsed.studyHoursLogs) ? parsed.studyHoursLogs : [],
    bookmarks: isPlainObject(parsed.bookmarks)
      ? (parsed.bookmarks as AppState["bookmarks"])
      : {},
    customNotes: isPlainObject(parsed.customNotes)
      ? (parsed.customNotes as AppState["customNotes"])
      : {},
    customTheory: Array.isArray(parsed.customTheory) ? parsed.customTheory : [],
    customPapers: Array.isArray(parsed.customPapers) ? parsed.customPapers : [],
    biweeklyTest: {
      ...base.biweeklyTest,
      ...rawBiweekly,
      title:
        typeof rawBiweekly.title === "string" && rawBiweekly.title.trim()
          ? rawBiweekly.title
          : base.biweeklyTest.title,
      scheduledDate: safeIsoDate(rawBiweekly.scheduledDate, base.biweeklyTest.scheduledDate),
      chapterIds: Array.isArray(rawBiweekly.chapterIds)
        ? rawBiweekly.chapterIds
        : base.biweeklyTest.chapterIds,
      totalQuestions:
        typeof rawBiweekly.totalQuestions === "number" && rawBiweekly.totalQuestions > 0
          ? rawBiweekly.totalQuestions
          : base.biweeklyTest.totalQuestions,
      durationMinutes:
        typeof rawBiweekly.durationMinutes === "number" && rawBiweekly.durationMinutes > 0
          ? rawBiweekly.durationMinutes
          : base.biweeklyTest.durationMinutes,
      markingCorrect:
        typeof rawBiweekly.markingCorrect === "number" && Number.isFinite(rawBiweekly.markingCorrect)
          ? rawBiweekly.markingCorrect
          : base.biweeklyTest.markingCorrect,
      markingWrong:
        typeof rawBiweekly.markingWrong === "number" && Number.isFinite(rawBiweekly.markingWrong)
          ? rawBiweekly.markingWrong
          : base.biweeklyTest.markingWrong,
    },
    communityPosts: Array.isArray(parsed.communityPosts)
      ? parsed.communityPosts
      : base.communityPosts,
    chatMessages: Array.isArray(parsed.chatMessages)
      ? parsed.chatMessages
      : base.chatMessages,
    unlockedConqueror:
      typeof parsed.unlockedConqueror === "boolean"
        ? parsed.unlockedConqueror
        : base.unlockedConqueror,
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createZeroedState();
    return rolloverStateForToday(normalizeState(JSON.parse(raw)));
  } catch {
    return createZeroedState();
  }
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  // Apply theme attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-accent", state.preferences.accentTheme);
    root.setAttribute("data-theme", state.preferences.viewStyle);
    root.classList.toggle("lite-mode", state.preferences.liteMode);
    root.style.fontSize =
      state.preferences.fontScale === "sm"
        ? "14.5px"
        : state.preferences.fontScale === "lg"
        ? "16.5px"
        : "15.5px";
  }, [
    state.preferences.accentTheme,
    state.preferences.viewStyle,
    state.preferences.liteMode,
    state.preferences.fontScale,
  ]);

  // Automatically roll over today's focus timer to 00:00:00 at local midnight (keeping yesterday archived)
  useEffect(() => {
    const checkRollover = () => {
      setState((prev) => rolloverStateForToday(prev));
    };
    const id = window.setInterval(checkRollover, 60000);
    const onVis = () => {
      if (document.visibilityState === "visible") checkRollover();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const addFocusTick = useCallback((subjectName: string, deltaSeconds = 1) => {
    setState((prevRaw) => {
      const prev = rolloverStateForToday(prevRaw);
      const todayKey = getLocalDateKey();
      const nextTotal = prev.focusSecondsToday + deltaSeconds;
      const nextSub = {
        ...prev.focusBySubject,
        [subjectName]: (prev.focusBySubject[subjectName] ?? 0) + deltaSeconds,
      };
      const nextLast7 = prev.last7DaysSeconds.map((item, idx) =>
        idx === prev.last7DaysSeconds.length - 1
          ? { ...item, seconds: nextTotal }
          : item
      );
      const nextHeat = [...prev.heatmap91];
      nextHeat[nextHeat.length - 1] = nextTotal;
      const earnedMinutes =
        Math.floor(nextTotal / 60) - Math.floor(prev.focusSecondsToday / 60);
      let nextStreak = prev.dayStreak;
      let nextStreakDate = prev.lastStreakDate;
      if (nextTotal >= 60 && prev.lastStreakDate !== todayKey) {
        nextStreak = prev.dayStreak > 0 ? prev.dayStreak + 1 : 1;
        nextStreakDate = todayKey;
      }
      return {
        ...prev,
        lastActiveDate: todayKey,
        lastStreakDate: nextStreakDate,
        focusSecondsToday: nextTotal,
        focusBySubject: nextSub,
        last7DaysSeconds: nextLast7,
        heatmap91: nextHeat,
        dayStreak: nextStreak,
        seasonXp:
          earnedMinutes > 0 ? prev.seasonXp + earnedMinutes * 5 : prev.seasonXp,
      };
    });
  }, []);

  const resetTodayFocus = useCallback(() => {
    setState((prev) => {
      const todayKey = getLocalDateKey();
      const zeroedSubjects: Record<string, number> = {
        Physics: 0,
        Chemistry: 0,
        Maths: 0,
      };
      for (const key of Object.keys(prev.focusBySubject)) {
        zeroedSubjects[key] = 0;
      }
      const nextLast7 = prev.last7DaysSeconds.map((item, idx) =>
        idx === prev.last7DaysSeconds.length - 1
          ? { ...item, seconds: 0 }
          : item
      );
      const nextHeat = [...prev.heatmap91];
      if (nextHeat.length > 0) {
        nextHeat[nextHeat.length - 1] = 0;
      }
      return {
        ...prev,
        lastActiveDate: todayKey,
        focusSecondsToday: 0,
        focusBySubject: zeroedSubjects,
        last7DaysSeconds: nextLast7,
        heatmap91: nextHeat,
      };
    });
  }, []);

  const addCustomSubject = useCallback((name: string, color: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const item: CustomSubject = {
      id: `sub-${Date.now()}`,
      name: trimmed,
      color,
      secondsToday: 0,
    };
    setState((prev) => ({
      ...prev,
      customSubjects: [...prev.customSubjects, item],
      focusBySubject: { ...prev.focusBySubject, [trimmed]: 0 },
    }));
  }, []);

  const removeCustomSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customSubjects: prev.customSubjects.filter((s) => s.id !== id),
    }));
  }, []);

  const addTask = useCallback(
    (
      text: string,
      subject: DailyTask["subject"] = "General",
      target?: string,
      meta?: {
        chapterId?: string;
        chapterName?: string;
        topicName?: string;
        scheduledDate?: string;
      }
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const task: DailyTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: trimmed,
        subject,
        target,
        done: false,
        createdAt: new Date().toISOString(),
        chapterId: meta?.chapterId,
        chapterName: meta?.chapterName,
        topicName: meta?.topicName,
        scheduledDate: meta?.scheduledDate ?? getLocalDateKey(),
      };
      setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    },
    []
  );

  const toggleTask = useCallback((id: string) => {
    setState((prev) => {
      const next = prev.tasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      );
      const changed = prev.tasks.find((t) => t.id === id);
      const xpDelta = changed ? (changed.done ? -10 : 10) : 0;
      return {
        ...prev,
        tasks: next,
        seasonXp: Math.max(0, prev.seasonXp + xpDelta),
      };
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const setChapterStatus = useCallback(
    (chapterId: string, status: ChapterStatus) => {
      setState((prev) => ({
        ...prev,
        chapterStatuses: { ...prev.chapterStatuses, [chapterId]: status },
      }));
    },
    []
  );

  const toggleTopic = useCallback((topicId: string) => {
    setState((prev) => ({
      ...prev,
      tickedTopics: {
        ...prev.tickedTopics,
        [topicId]: !prev.tickedTopics[topicId],
      },
    }));
  }, []);

  const rateFlashcard = useCallback(
    (cardId: string, rating: FlashcardRating) => {
      setState((prev) => {
        const wasRemembered = prev.flashcardRatings[cardId] === "remembered";
        const xpAdd = !wasRemembered && rating === "remembered" ? 2 : 0;
        return {
          ...prev,
          flashcardRatings: { ...prev.flashcardRatings, [cardId]: rating },
          seasonXp: prev.seasonXp + xpAdd,
        };
      });
    },
    []
  );

  const addCustomFlashcard = useCallback((card: Omit<Flashcard, "id" | "index">) => {
    const newCard: Flashcard = {
      ...card,
      id: `custom-fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      index: 999,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      customFlashcards: [newCard, ...prev.customFlashcards],
    }));
  }, []);

  const deleteCustomFlashcard = useCallback((idOrFront: string) => {
    const needle = idOrFront.trim().toLowerCase();
    setState((prev) => ({
      ...prev,
      customFlashcards: prev.customFlashcards.filter(
        (c) => c.id !== idOrFront && !c.front.toLowerCase().includes(needle)
      ),
    }));
  }, []);

  const upsertCustomTheory = useCallback(
    (entry: Omit<CustomTheoryEntry, "id" | "updatedAt"> & { id?: string }) => {
      const id =
        entry.id || `theory-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const record: CustomTheoryEntry = {
        ...entry,
        id,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const titleLower = record.title.trim().toLowerCase();
        const existingIdx = prev.customTheory.findIndex(
          (t) =>
            t.id === record.id ||
            (t.title.trim().toLowerCase() === titleLower &&
              (t.chapterId ?? "") === (record.chapterId ?? ""))
        );
        const nextTheory =
          existingIdx >= 0
            ? prev.customTheory.map((t, i) => (i === existingIdx ? record : t))
            : [record, ...prev.customTheory];
        // Also mirror into customNotes[chapterId] when linked to a chapter
        const nextNotes = { ...prev.customNotes };
        if (record.chapterId) {
          const summaryLine = record.formula
            ? `${record.title}: ${record.content} [Formula: ${record.formula}]`
            : `${record.title}: ${record.content}`;
          nextNotes[record.chapterId] = nextNotes[record.chapterId]
            ? `${nextNotes[record.chapterId]}\n\n${summaryLine}`
            : summaryLine;
        }
        return { ...prev, customTheory: nextTheory, customNotes: nextNotes };
      });
      return record;
    },
    []
  );

  const deleteCustomTheory = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customTheory: prev.customTheory.filter((t) => t.id !== id),
    }));
  }, []);

  const upsertCustomPaper = useCallback(
    (paper: Omit<CustomTestPaper, "createdAt"> & { createdAt?: string }) => {
      const record: CustomTestPaper = {
        ...paper,
        createdAt: paper.createdAt || new Date().toISOString(),
      };
      setState((prev) => {
        const titleLower = record.title.trim().toLowerCase();
        const existingIdx = prev.customPapers.findIndex(
          (p) => p.id === record.id || p.title.trim().toLowerCase() === titleLower
        );
        const next =
          existingIdx >= 0
            ? prev.customPapers.map((p, i) => (i === existingIdx ? record : p))
            : [record, ...prev.customPapers];
        return { ...prev, customPapers: next };
      });
      return record;
    },
    []
  );

  const deleteCustomPaper = useCallback((idOrTitle: string) => {
    const needle = idOrTitle.trim().toLowerCase();
    setState((prev) => ({
      ...prev,
      customPapers: prev.customPapers.filter(
        (p) => p.id !== idOrTitle && p.title.trim().toLowerCase() !== needle
      ),
    }));
  }, []);

  const updateBiweeklyTest = useCallback((patch: Partial<BiweeklyTestConfig>) => {
    setState((prev) => ({
      ...prev,
      biweeklyTest: {
        ...prev.biweeklyTest,
        ...patch,
      },
    }));
  }, []);

  const toggleMindMapRevised = useCallback((nodeId: string) => {
    setState((prev) => {
      const next = !prev.mindMapRevised[nodeId];
      return {
        ...prev,
        mindMapRevised: { ...prev.mindMapRevised, [nodeId]: next },
        seasonXp: Math.max(0, prev.seasonXp + (next ? 3 : -3)),
      };
    });
  }, []);

  const saveMindMapNote = useCallback((nodeId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      mindMapNotes: { ...prev.mindMapNotes, [nodeId]: note },
    }));
  }, []);

  const saveCustomNote = useCallback((key: string, note: string) => {
    setState((prev) => ({
      ...prev,
      customNotes: { ...prev.customNotes, [key]: note },
    }));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: { ...prev.bookmarks, [id]: !prev.bookmarks[id] },
    }));
  }, []);

  const recordTestAttempt = useCallback(
    (attempt: TestAttempt, newMistakes: MistakeEntry[]) => {
      setState((prev) => ({
        ...prev,
        testAttempts: [attempt, ...prev.testAttempts],
        mistakes: [...newMistakes, ...prev.mistakes],
        seasonXp: prev.seasonXp + Math.max(15, Math.round(attempt.score * 0.5)),
      }));
    },
    []
  );

  const addMistake = useCallback((entry: Omit<MistakeEntry, "id" | "createdAt">) => {
    setState((prev) => ({
      ...prev,
      mistakes: [
        {
          ...entry,
          id: `mist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.mistakes,
      ],
    }));
  }, []);

  const deleteMistake = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  }, []);

  const addPracticeLog = useCallback(
    (entry: Omit<PracticeLogEntry, "id" | "createdAt">) => {
      const count = Math.max(1, Math.round(entry.questionsCount));
      const record: PracticeLogEntry = {
        ...entry,
        questionsCount: count,
        id: `prac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        practiceLogs: [record, ...prev.practiceLogs],
        dayStreak: prev.dayStreak === 0 ? 1 : prev.dayStreak,
        seasonXp: prev.seasonXp + Math.min(100, count),
      }));
      return record;
    },
    []
  );

  const deletePracticeLog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      practiceLogs: prev.practiceLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const addStudyHoursLog = useCallback(
    (entry: Omit<StudyHoursLogEntry, "id" | "createdAt" | "totalMin">) => {
      const lectureMin = Math.max(0, Math.round(entry.lectureMin));
      const practiceMin = Math.max(0, Math.round(entry.practiceMin));
      const revisionMin = Math.max(0, Math.round(entry.revisionMin));
      const totalMin = lectureMin + practiceMin + revisionMin;
      if (totalMin <= 0) return null;
      const record: StudyHoursLogEntry = {
        ...entry,
        lectureMin,
        practiceMin,
        revisionMin,
        totalMin,
        id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        studyHoursLogs: [record, ...prev.studyHoursLogs],
        dayStreak: prev.dayStreak === 0 ? 1 : prev.dayStreak,
        seasonXp: prev.seasonXp + Math.max(5, Math.round(totalMin / 6)),
      }));
      return record;
    },
    []
  );

  const deleteStudyHoursLog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studyHoursLogs: prev.studyHoursLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const addCredits = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, credits: Math.max(0, prev.credits + amount) }));
  }, []);

  const addCommunityPost = useCallback(
    (text: string, subject: CommunityPost["subject"]) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const post: CommunityPost = {
        id: `post-${Date.now()}`,
        author: state.preferences.studentName || "Student",
        role: `JEE ${state.preferences.targetExamYear} Aspirant`,
        subject,
        text: trimmed,
        likes: 0,
        likedByMe: false,
        timestamp: "Just now",
      };
      setState((prev) => ({
        ...prev,
        communityPosts: [post, ...prev.communityPosts],
      }));
    },
    [state.preferences.studentName, state.preferences.targetExamYear]
  );

  const toggleLikePost = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === id
          ? {
              ...p,
              likes: p.likedByMe ? p.likes - 1 : p.likes + 1,
              likedByMe: !p.likedByMe,
            }
          : p
      ),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setState((prev) => ({
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          {
            id: `msg-${Date.now()}`,
            sender: prev.preferences.studentName || "Student",
            text: trimmed,
            time,
          },
        ],
      }));
    },
    []
  );

  const addXp = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, seasonXp: Math.max(0, prev.seasonXp + amount) }));
  }, []);

  const resetAllStatsToZero = useCallback(() => {
    setState((prev) => createZeroedState(prev.preferences));
  }, []);

  const importStateJson = useCallback((raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw);
      if (!isPlainObject(parsed) || !isPlainObject(parsed.preferences)) {
        return false;
      }
      setState(normalizeState(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    updatePreferences,
    addFocusTick,
    resetTodayFocus,
    addCustomSubject,
    removeCustomSubject,
    addTask,
    toggleTask,
    deleteTask,
    setChapterStatus,
    toggleTopic,
    rateFlashcard,
    addCustomFlashcard,
    deleteCustomFlashcard,
    upsertCustomTheory,
    deleteCustomTheory,
    upsertCustomPaper,
    deleteCustomPaper,
    updateBiweeklyTest,
    toggleMindMapRevised,
    saveMindMapNote,
    saveCustomNote,
    toggleBookmark,
    recordTestAttempt,
    addMistake,
    deleteMistake,
    addPracticeLog,
    deletePracticeLog,
    addStudyHoursLog,
    deleteStudyHoursLog,
    addCredits,
    addCommunityPost,
    toggleLikePost,
    sendChatMessage,
    addXp,
    resetAllStatsToZero,
    importStateJson,
  };
}

export function formatHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatHMShort(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins}m`;
}
