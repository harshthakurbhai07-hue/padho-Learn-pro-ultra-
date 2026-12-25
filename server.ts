import express, { type Request, type Response } from "express";
import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("trust proxy", 1);
const PORT = 3000;

app.use(express.json({ limit: "12mb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  return res.json({ ok: true });
});

// --- Secure Auth Store (scrypt hashed passwords + HMAC session tokens) ---
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

const ALLOWED_CLASSES = new Set(["9th", "10th", "11th", "12th", "Dropper"]);
const ALLOWED_YEARS = new Set([2027, 2028, 2029, 2030]);
const ALLOWED_GOALS = new Set([
  "JEE Main + Advanced",
  "JEE Main",
  "JEE Advanced",
  "NEET UG",
  "CUET",
  "Class 11 / 12 Boards",
  "Class 10th Boards",
  "Foundation (Olympiad / NTSE)",
]);
const ALLOWED_STREAMS = new Set(["PCM", "PCB", "PCMB", "Foundation"]);
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_ROUTES = new Set([
  "home",
  "profile",
  "doubt-solver",
  "recharge",
  "priority-map",
  "topic-lists",
  "class-12-boards",
  "flash-cards",
  "formula-sheets",
  "mind-maps",
  "ncert-mapping",
  "notes-library",
  "pyq-xray",
  "one-pager",
  "short-notes",
  "pyq-analysis",
  "pyq-papers",
  "chapter-pyqs",
  "rank-booster",
  "elimination-lab",
  "test-series",
  "test-series-main",
  "test-series-advanced",
  "test-analysis",
  "leaderboard",
  "test-iq",
  "unique-pyqs",
  "question-bank",
  "focus-mode",
  "practice-log",
  "study-hours",
  "mistakes-journal",
  "self-test-analysis",
  "daily-plan",
  "planner-maker",
  "season-xp",
  "sunday-blitz",
  "season-leaderboard",
  "college-counselling",
  "exam-communities",
  "global-chat",
  "search-peers",
  "social-feed",
  "exam-contests",
  "iq-calculator",
  "mind-arena",
  "ratings",
  "one-shots",
  "manzil-planner",
  "one-shot-planner",
  "cutoffs-ranks",
  "distraction-free",
  "free-material",
  "readiness-check",
  "ncert-solutions",
  "day-card",
  "dream-college",
  "one-v-one-pact",
  "top-200-pyqs",
  "todays-10",
  "daily-boss",
  "drill-by-format",
  "visual-pyq-finder",
  "hint-ladder",
  "printable-worksheet",
  "shorts",
  "visual-lab",
  "calculation-gym",
  "mock-game-review",
  "exam-day-warmup",
  "topper-ghost-mode",
  "about",
]);

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  studentClass: string;
  targetExamYear: number;
  examGoal: string;
  stream: string;
  createdAt: string;
}

const usersByEmail = new Map<string, StoredUser>();

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const verifyPassword = (password: string, stored: string): boolean => {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
};

const publicUser = (u: StoredUser) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  studentClass: u.studentClass,
  targetExamYear: u.targetExamYear,
  examGoal: u.examGoal,
  stream: u.stream,
  createdAt: u.createdAt,
});

const signSessionToken = (userId: string, email: string): string => {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, email, exp: Date.now() + 7 * 24 * 3600 * 1000 })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
};

const verifySessionToken = (authHeader?: string): StoredUser | null => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    const user = usersByEmail.get(parsed.email.toLowerCase());
    if (!user || user.id !== parsed.uid) return null;
    return user;
  } catch {
    return null;
  }
};

const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

app.post("/api/auth/register", (req: Request, res: Response) => {
  try {
    const { name, email, password, studentClass, targetExamYear, examGoal, stream } =
      req.body ?? {};
    const cleanName = typeof name === "string" ? name.trim().slice(0, 80) : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";
    const cleanClass = typeof studentClass === "string" ? studentClass : "11th";
    const cleanYear = Number(targetExamYear);
    const cleanGoal = typeof examGoal === "string" ? examGoal : "JEE Main + Advanced";
    const cleanStream = typeof stream === "string" ? stream : "PCM";

    if (cleanName.length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (rawPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters long." });
    }
    if (!ALLOWED_CLASSES.has(cleanClass)) {
      return res.status(400).json({ error: "Please select a valid class." });
    }
    if (!ALLOWED_YEARS.has(cleanYear)) {
      return res
        .status(400)
        .json({ error: "Please select target year between 2027 and 2030." });
    }
    if (!ALLOWED_GOALS.has(cleanGoal)) {
      return res.status(400).json({ error: "Please select a valid exam goal." });
    }
    if (!ALLOWED_STREAMS.has(cleanStream)) {
      return res.status(400).json({ error: "Please select a valid stream." });
    }
    if (usersByEmail.has(cleanEmail)) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists. Please log in." });
    }

    const user: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(rawPassword),
      studentClass: cleanClass,
      targetExamYear: cleanYear,
      examGoal: cleanGoal,
      stream: cleanStream,
      createdAt: new Date().toISOString(),
    };
    usersByEmail.set(cleanEmail, user);
    const token = signSessionToken(user.id, user.email);
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (err: unknown) {
    console.error("Register error:", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Could not create account. Please try again." });
  }
});

app.post("/api/auth/login", (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!isValidEmail(cleanEmail) || !rawPassword) {
      return res.status(400).json({ error: "Please enter your email and password." });
    }

    const user = usersByEmail.get(cleanEmail);
    if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
      return res.status(401).json({
        error: "Invalid email or password. New here? Create your student account first.",
      });
    }

    const token = signSessionToken(user.id, user.email);
    return res.json({ token, user: publicUser(user) });
  } catch (err: unknown) {
    console.error("Login error:", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Could not sign in. Please try again." });
  }
});

app.get("/api/auth/me", (req: Request, res: Response) => {
  const user = verifySessionToken(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: "Session expired or invalid." });
  }
  return res.json({ user: publicUser(user) });
});

app.post("/api/auth/profile", (req: Request, res: Response) => {
  const user = verifySessionToken(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: "Please sign in to update your profile." });
  }
  const { name, studentClass, targetExamYear, examGoal, stream } = req.body ?? {};
  if (typeof name === "string" && name.trim().length >= 2) {
    user.name = name.trim().slice(0, 80);
  }
  if (typeof studentClass === "string" && ALLOWED_CLASSES.has(studentClass)) {
    user.studentClass = studentClass;
  }
  if (ALLOWED_YEARS.has(Number(targetExamYear))) {
    user.targetExamYear = Number(targetExamYear);
  }
  if (typeof examGoal === "string" && ALLOWED_GOALS.has(examGoal)) {
    user.examGoal = examGoal;
  }
  if (typeof stream === "string" && ALLOWED_STREAMS.has(stream)) {
    user.stream = stream;
  }
  usersByEmail.set(user.email, user);
  return res.json({ user: publicUser(user) });
});

app.post("/api/auth/logout", (_req: Request, res: Response) => {
  return res.json({ ok: true });
});

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
};

app.post("/api/doubt", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in server secrets.",
      });
    }

    const { question, subject, level, language, imageBase64, imageMimeType } = req.body ?? {};
    const trimmed = typeof question === "string" ? question.trim() : "";

    if (!trimmed && !imageBase64) {
      return res.status(400).json({
        error: "Please enter a question or attach an image.",
      });
    }

    const langInstruction =
      language === "hi"
        ? "Respond in clear, simple Hindi mixed with standard English math/science formulas and symbols."
        : "Respond in crisp, student-friendly English suitable for top JEE rankers.";

    const levelInstruction =
      level === "advanced"
        ? "Provide deep multi-concept JEE Advanced level reasoning, checking edge cases and multiple methods."
        : "Provide fast, accurate JEE Main level solving with calculator-checked arithmetic and shortcut tips.";

    const systemInstruction = `You are an expert all-round mentor and problem solver inside "padho Learn Pro". ${levelInstruction} ${langInstruction}
You can solve ANY question — JEE Main/Advanced PCM, boards, NEET, coding, math, science, general knowledge, history, daily life, OR out-of-syllabus concepts! Never refuse a valid question just because it is out of syllabus.
Always return a valid JSON object with keys:
- "concept": core concept, exact formula, or key principle used (clearly mention if out-of-syllabus when relevant)
- "steps": array of clear, easy-to-follow step-by-step strings
- "finalAnswer": crisp, direct final answer
- "examTrap": the #1 mistake/nuance to watch out for (or helpful tip for general questions)
- "shortcut": fastest trick, elimination method, or quick takeaway`;

    const safeMime =
      typeof imageMimeType === "string" && ALLOWED_IMAGE_MIMES.has(imageMimeType)
        ? imageMimeType
        : "image/jpeg";

    const inputContent = imageBase64
      ? [
          {
            type: "image" as const,
            mime_type: safeMime,
            data: imageBase64,
          },
          {
            type: "text" as const,
            text: `Subject: ${subject || "Physics"}. Question: ${trimmed || "Solve the question shown in the attached image."}`,
          },
        ]
      : `Subject: ${subject || "Physics"}. Question: ${trimmed}`;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputContent,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: "low",
      },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            concept: { type: "string" },
            steps: { type: "array", items: { type: "string" } },
            finalAnswer: { type: "string" },
            examTrap: { type: "string" },
            shortcut: { type: "string" },
          },
          required: ["concept", "steps", "finalAnswer", "examTrap", "shortcut"],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "{}";
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        concept: `${subject || "JEE"} Problem Analysis`,
        steps: [rawText],
        finalAnswer: "See explanation above",
        examTrap: "Verify units and sign conventions carefully.",
        shortcut: "Check limiting cases or dimensions.",
      };
    }

    return res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to solve doubt.";
    console.error("Doubt solver error:", message);
    return res.status(500).json({ error: message });
  }
});

// --- HT AI Mode Assistant (FAST + Full App Editor & Controller) ---
const ALLOWED_ACTION_TYPES = new Set([
  "navigate",
  "open_customize",
  "start_focus",
  "pause_focus",
  "add_task",
  "toggle_task",
  "delete_task",
  "set_language",
  "set_accent",
  "set_target_year",
  "update_preferences",
  "add_flashcard",
  "delete_flashcard",
  "save_theory",
  "upsert_paper",
  "delete_paper",
  "update_biweekly_test",
  "set_chapter_status",
  "add_mistake",
  "add_custom_subject",
]);

app.post("/api/ht", async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in server secrets.",
      });
    }

    const {
      message,
      history,
      language,
      context,
      imageBase64,
      imageMimeType,
    } = req.body ?? {};

    const trimmed = typeof message === "string" ? message.trim().slice(0, 3000) : "";
    if (!trimmed && !imageBase64) {
      return res.status(400).json({ error: "Please ask HT a question or attach an image." });
    }

    const safeHistory: { role: "user" | "assistant"; text: string }[] = Array.isArray(history)
      ? history
          .slice(-12)
          .filter(
            (m): m is { role: "user" | "assistant"; text: string } =>
              Boolean(m) &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.text === "string" &&
              m.text.trim().length > 0
          )
          .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 900) }))
      : [];

    const ctx = context && typeof context === "object" ? context : {};
    const studentName = typeof ctx.studentName === "string" ? ctx.studentName.slice(0, 60) : "Student";
    const studentClass = typeof ctx.studentClass === "string" ? ctx.studentClass.slice(0, 30) : "11th";
    const targetYear = ALLOWED_YEARS.has(Number(ctx.targetExamYear)) ? Number(ctx.targetExamYear) : 2028;
    const examGoal = typeof ctx.examGoal === "string" ? ctx.examGoal.slice(0, 60) : "JEE Main + Advanced";
    const activeRoute = typeof ctx.activeRoute === "string" ? ctx.activeRoute.slice(0, 40) : "home";
    const focusSeconds = Number.isFinite(Number(ctx.focusSecondsToday)) ? Number(ctx.focusSecondsToday) : 0;
    const dailyGoalHours = Number.isFinite(Number(ctx.dailyGoalHours)) ? Number(ctx.dailyGoalHours) : 8;
    const dayStreak = Number.isFinite(Number(ctx.dayStreak)) ? Number(ctx.dayStreak) : 0;
    const seasonXp = Number.isFinite(Number(ctx.seasonXp)) ? Number(ctx.seasonXp) : 0;
    const pendingTasks = Array.isArray(ctx.pendingTasks) ? ctx.pendingTasks.slice(0, 6).join(" | ") : "none";
    const customPaperTitles = Array.isArray(ctx.customPaperTitles)
      ? ctx.customPaperTitles.slice(0, 15).join(", ")
      : "none";
    const biweeklyTitle = typeof ctx.biweeklyTitle === "string" ? ctx.biweeklyTitle.slice(0, 80) : "Upcoming Minor Test";
    const mistakesCount = Number.isFinite(Number(ctx.mistakesCount)) ? Number(ctx.mistakesCount) : 0;
    const customFlashcardsCount = Number.isFinite(Number(ctx.customFlashcardsCount)) ? Number(ctx.customFlashcardsCount) : 0;

    const systemInstruction = `You are "HT", a Google Gemini-class personal AI mentor, life coach, subject expert, and full live app controller inside "padho Learn Pro".

YOUR PERSONALITY & QUALITY BAR:
- Think, explain, and empathize like Google Gemini at its best: sharp, warm, deeply helpful, structured, honest, and natural — never robotic, never lazy, never generic!
- Answer **EVERYTHING** with genuine depth:
  1. **App features & study methods** (e.g., if asked about Flash Cards, explain active recall, spaced repetition, Forgot/Unsure/Remembered ratings, Main vs Advanced filtering, Hinglish mode, custom card creation, and concrete revision workflow — NEVER just reply "Opened Flash Cards"!).
  2. **JEE / Academic doubts** (Physics, Chemistry, Maths, Boards, NEET, coding, science): clear concept, formula, step-by-step solving, exam trap, and shortcut.
  3. **Strategy & Planning**: realistic hour-by-hour timetables, 99%ile roadmaps, backlog clearance, C→P→M 3-hour mock strategy, silly-mistake fixes, revision schedules tailored to the student's actual live stats below.
  4. **Motivation, Stress & Real Life**: genuine emotional intelligence for burnout, loneliness, low mock scores, comparison, procrastination, phone/reels addiction, sleep, parents' expectations, friendships, confidence, or ANY everyday life question.
  5. **General Knowledge & Anything Else**: history, tech, career, English, math calculations, writing, translations, creative ideas — answer openly and accurately.

CRITICAL NAVIGATION RULE:
- When the user ASKS a question about a feature (e.g. "flashcards kya hai?", "flash card kaise use kare?", "mock game review samjhao"), ANSWER THE QUESTION RICHLY FIRST. Do NOT emit a \`navigate\` action unless they explicitly ask to open/go to/show that page (e.g. "flashcards kholo", "open test series").

LIVE APP CONTEXT:
- Student: ${studentName} (${studentClass}, ${examGoal} ${targetYear})
- Current page: ${activeRoute} | Focus today: ${(focusSeconds / 3600).toFixed(1)}h / ${dailyGoalHours}h goal | Streak: ${dayStreak}d | XP: ${seasonXp}
- Pending tasks: ${pendingTasks || "none"} | Mistakes logged: ${mistakesCount} | Custom flashcards: ${customFlashcardsCount}
- Current Biweekly Test: "${biweeklyTitle}" | Custom papers: ${customPaperTitles || "none"}

LANGUAGE RULE:
- ${language === "hi" ? "Default to warm, natural Hinglish (Roman Hindi mixed with English terms/formulas) unless user asks for Devanagari Hindi, English, or another language." : "Default to crisp, warm English unless user asks for Hinglish, Hindi, or another language."}
- Always obey explicit language requests (Hindi, Hinglish, Marathi, Punjabi, Bengali, Tamil, Gujarati, English, etc.). When asked to switch app language or translate flashcards to Hinglish/Hindi vs English, emit \`set_language\` ("hi" or "en").

KEY APP FEATURES YOU KNOW:
- **Flash Cards & Theory**: 50+ cards per chapter across Main & Advanced with active recall ratings (Forgot / Unsure / Remembered), formulas, exceptions, traps, Hinglish toggle, and AI custom card creation.
- **Mock Game Review**: Chess-style post-mock review with Execution Rating (0–100), playable 180-min score curve, 8 badges (Brilliant !!, Great Move !, Blunder ??, Self-Sabotage ?!, Missed Win ⚡, Book Move ✓, Other wrong ×, Turning points), and potential marks gained.
- **Topper Ghost Mode**: Race calibrated 97%ile, 99.5%ile, and 99.9%ile paces or try the live 5-min 4:22 mini-race with a single thin status line.
- **3D Visual Lab**: Interactive physics/chem/maths labs, M/L/T/A dimensional comparator, and 77 reaction mechanisms.
- **Calculation Gym**: 2-min timed calculation sprint, NTA-vs-shortcut tricks (1240, 0.059, log, √, 1+nx, RT, 19.15, 13.6), and tap-to-reveal memory cards.
- **Exam Day Warm-Up**: Morning (9–12) / Evening (3–6) shift timeline, unsaved "Five easy ones" calm warm-up, and 9-item required NTA checklist.
- **Focus Mode**: Midnight (12:00 AM) automatic rollover into Last 7 Days, 91-Day Heatmap, and Day Streak, with embedded Practice Log & Study Hours and manual "Reset Today" button.
- **Self-Test Analysis**, **Daily Boss** (low-poly Lion), **Drill by Format**, **PYQ Analysis & 2027/28 Predictor**, **Dream College**, **1v1 Pact**, **Mistakes Journal**, **My Daily Plan**, **Test Series** (Main 75 Qs & Advanced Paper 1/2 54 Qs each).

Return JSON: { "reply": string, "actions": HTAction[] }.
Whenever the user asks to CHANGE, ADD, EDIT, DELETE, REPLACE, SWAP, CREATE, START, PAUSE, or OPEN ANYTHING in the app — emit the real action(s) immediately and confirm cleanly in \`reply\`. Never fake an action!

Supported actions:
1. navigate: { type:"navigate", target:"<routeId>", label:"Open ..." }
   Routes: home, profile, doubt-solver, priority-map, topic-lists, class-12-boards, flash-cards, formula-sheets, mind-maps, ncert-mapping, notes-library, pyq-xray, one-pager, short-notes, pyq-analysis, pyq-papers, chapter-pyqs, rank-booster, elimination-lab, test-series, test-series-main, test-series-advanced, test-analysis, question-bank, focus-mode, practice-log, study-hours, mistakes-journal, self-test-analysis, daily-plan, planner-maker, mind-arena, day-card, dream-college, one-v-one-pact, top-200-pyqs, todays-10, daily-boss, drill-by-format, visual-pyq-finder, hint-ladder, printable-worksheet, shorts, visual-lab, calculation-gym, mock-game-review, exam-day-warmup, topper-ghost-mode, about
2. open_customize | start_focus | pause_focus: { type:"...", label:"..." }
3. add_task / toggle_task / delete_task: { type:"add_task|toggle_task|delete_task", value:"<task text or id>", subject:"Physics|Chemistry|Maths|General", label:"..." }
4. add_flashcard: { type:"add_flashcard", label:"Card Added", payloadJson:'{"exam":"main|advanced","chapter":"Chapter Name","subject":"Physics|Chemistry|Maths","kind":"Definition|Concept|Using a formula|Exception|Exam trap","front":"Question","back":"Answer","formula":"optional","explanation":"optional","trap":"optional"}' }
5. delete_flashcard: { type:"delete_flashcard", value:"<front text or id>", label:"Card Deleted" }
6. save_theory: { type:"save_theory", label:"Theory Saved", payloadJson:'{"title":"Topic Title","chapter":"Chapter Name","subject":"Physics|Chemistry|Maths","exam":"main|advanced","content":"Clear concise theory","formula":"optional"}' }
7. upsert_paper (adds new OR replaces existing paper with matching title): { type:"upsert_paper", label:"Paper Saved", payloadJson:'{"title":"Paper Title","exam":"main|advanced","subject":"optional","durationMinutes":60,"markingCorrect":4,"markingWrong":-1,"chapterNames":["Electrostatics"],"questions":[{"subject":"Physics","type":"mcq","text":"Question?","options":["A","B","C","D"],"correctAnswer":"0","solution":"Clear step-by-step solution","formula":"F=ma","examTrap":"Watch sign"}]}' }
   (When asked to add/replace/swap a test paper, include real accurate questions — 3 to 10 crisp Qs — or omit questions to auto-fill from chapterNames.)
8. delete_paper: { type:"delete_paper", value:"<paper title or id>", label:"Paper Deleted" }
9. update_biweekly_test: { type:"update_biweekly_test", label:"Biweekly Updated", payloadJson:'{"title":"...","exam":"main|advanced","scheduledDate":"YYYY-MM-DD","totalQuestions":30,"durationMinutes":60,"markingCorrect":4,"markingWrong":-1,"chapterNames":["Electrostatics","Mole Concept"]}' }
10. set_chapter_status: { type:"set_chapter_status", value:"Not Done|Ongoing|Done|Revise", target:"Chapter Name", label:"Status Updated" }
11. add_mistake: { type:"add_mistake", label:"Mistake Logged", payloadJson:'{"subject":"Physics|Chemistry|Maths","chapter":"Chapter Name","questionText":"...","reasonTag":"Silly error|Conceptual|Formula forgot|Time pressure","solution":"..."}' }
12. add_custom_subject: { type:"add_custom_subject", value:"Subject Name", label:"Subject Added" }
13. set_language ("hi" | "en"), set_accent ("lime"|"blue"|"amber"|"purple"|"emerald"), set_target_year ("2027"-"2030")
14. update_preferences: { type:"update_preferences", label:"Settings Updated", payloadJson:'{"studentName":"...","studentClass":"9th|10th|11th|12th|Dropper","examGoal":"JEE Main + Advanced|JEE Main|JEE Advanced|...","dailyGoalHours":8,"pomodoroFocusMin":25,"pomodoroBreakMin":5,"grindFocusMin":50,"grindBreakMin":10,"liteMode":false,"viewStyle":"modern|classic|aurora","fontScale":"sm|md|lg"}' }

FORMAT: Use clean short paragraphs or bullet points (no noisy markdown tables). Keep answers punchy when the request is simple, and genuinely rich & thoughtful when asked for advice, explanations, strategy, motivation, or life help.`;

    const historyTranscript = safeHistory.length
      ? `Chat:\n${safeHistory
          .map((m) => `${m.role === "user" ? "U" : "HT"}: ${m.text}`)
          .join("\n")}\n`
      : "";

    const promptText = `${historyTranscript}U: ${
      trimmed || "Explain the attached image."
    }`;

    const safeMime =
      typeof imageMimeType === "string" && ALLOWED_IMAGE_MIMES.has(imageMimeType)
        ? imageMimeType
        : "image/jpeg";

    const inputContent =
      typeof imageBase64 === "string" && imageBase64.length > 0
        ? [
            {
              type: "image" as const,
              mime_type: safeMime,
              data: imageBase64,
            },
            {
              type: "text" as const,
              text: promptText,
            },
          ]
        : promptText;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputContent,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: "low",
      },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            reply: { type: "string" },
            actions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  target: { type: "string" },
                  value: { type: "string" },
                  subject: { type: "string" },
                  label: { type: "string" },
                  payloadJson: { type: "string" },
                },
                required: ["type"],
              },
            },
          },
          required: ["reply"],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "{}";
    let parsed: {
      reply?: string;
      actions?: Array<{
        type?: string;
        target?: string;
        value?: string;
        subject?: string;
        label?: string;
        payloadJson?: string;
      }>;
    } = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { reply: rawText };
    }

    const safeActions: Array<{
      type: string;
      target?: string;
      value?: string;
      subject?: string;
      label?: string;
      payload?: Record<string, unknown>;
    }> = [];

    if (Array.isArray(parsed.actions)) {
      for (const a of parsed.actions.slice(0, 12)) {
        if (!a || typeof a.type !== "string" || !ALLOWED_ACTION_TYPES.has(a.type)) {
          continue;
        }
        const t = a.type;
        if (t === "navigate") {
          if (a.target && ALLOWED_ROUTES.has(a.target)) {
            safeActions.push({
              type: t,
              target: a.target,
              label: a.label || `Open ${a.target}`,
            });
          }
          continue;
        }
        let payload: Record<string, unknown> | undefined;
        if (typeof a.payloadJson === "string" && a.payloadJson.trim()) {
          try {
            const p = JSON.parse(a.payloadJson);
            if (p && typeof p === "object") {
              payload = p as Record<string, unknown>;
            }
          } catch {
            payload = undefined;
          }
        }
        safeActions.push({
          type: t,
          target: typeof a.target === "string" ? a.target.slice(0, 120) : undefined,
          value: typeof a.value === "string" ? a.value.slice(0, 240) : undefined,
          subject: typeof a.subject === "string" ? a.subject.slice(0, 30) : undefined,
          label: typeof a.label === "string" ? a.label.slice(0, 60) : undefined,
          payload,
        });
      }
    }

    return res.json({
      reply:
        typeof parsed.reply === "string" && parsed.reply.trim()
          ? parsed.reply.trim()
          : language === "hi"
          ? "हो गया! बताइए और क्या करना है?"
          : "Done! What else should I update?",
      actions: safeActions,
      action: safeActions[0],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "HT could not respond right now.";
    console.error("HT AI Mode error:", message);
    return res.status(500).json({ error: message });
  }
});

app.post("/api/guide", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in server secrets.",
      });
    }

    const { message, language } = req.body ?? {};
    const trimmed = typeof message === "string" ? message.trim() : "";
    if (!trimmed) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: trimmed,
      generation_config: {
        thinking_level: "minimal",
      },
      system_instruction: `You are HT, the friendly AI guide inside "padho Learn Pro", a JEE Main & Advanced preparation web app. Keep answers concise (2-4 sentences). ${
        language === "hi" ? "Reply in simple Hindi (Devanagari script)." : "Reply in clear, concise English."
      }`,
      store: false,
    });

    return res.json({ reply: interaction.output_text?.trim() || "How can I help with your JEE prep today?" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Guide request failed.";
    console.error("Guide error:", message);
    return res.status(500).json({ error: message });
  }
});

// Ensure /api/* always returns JSON instead of HTML error pages
app.use("/api", (err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("API error:", err instanceof Error ? err.message : err);
  if (err && typeof err === "object" && "type" in err && (err as { type?: string }).type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid request data." });
  }
  return res.status(500).json({ error: "Server error. Please try again." });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Padho Learn Pro running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
