import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Zap,
} from "lucide-react";
import type { RouteId } from "../types";
import type { SelfTestSheet } from "./SelfTestAnalysisView";

type BadgeType =
  | "brilliant"
  | "great"
  | "blunder"
  | "self_sabotage"
  | "missed_win"
  | "book"
  | "other_wrong";

type FilterKey = BadgeType | "turning_points";
type SubjectKey = "Chemistry" | "Physics" | "Maths";

interface ReviewMove {
  id: string;
  orderIndex: number;
  qNum: number;
  subject: SubjectKey;
  chapter: string;
  badge: BadgeType;
  marksDelta: number; // +4, 0, -1
  cumulativeScore: number;
  minute: number; // 0..180
  timeSec: number;
  solvePct: number;
  note: string;
  turningPoint?: boolean;
}

interface ReviewDataset {
  source: "sample" | "local";
  title: string;
  badgeLabel: string;
  subtitle: string;
  score: number;
  maxMarks: number;
  executionRating: number;
  potentialGain: number;
  gainSummary: string;
  initialIndex: number;
  moves: ReviewMove[];
}

const SELF_TEST_STORAGE_KEY = "padho_self_test_sheets_v1";

const BADGE_META: Record<
  BadgeType,
  {
    symbol: string;
    label: string;
    plural: string;
    bg: string;
    text: string;
    ring: string;
    tileBorder: string;
    points: number;
    tagline: string;
    meaning: string;
  }
> = {
  brilliant: {
    symbol: "!!",
    label: "Brilliant",
    plural: "Brilliant",
    bg: "bg-[#2ee6c5]",
    text: "text-[#04231e]",
    ring: "border-[#2ee6c5]/50",
    tileBorder: "border-teal-400/25 hover:border-teal-400/60",
    points: 100,
    tagline: "Hard question cracked fast under exam pressure.",
    meaning:
      "Right on a hard question (fewer than 20% of students solve it) within 2½ minutes (JEE Main) or 3½ minutes (JEE Advanced).",
  },
  great: {
    symbol: "!",
    label: "Great Move",
    plural: "Great Moves",
    bg: "bg-[#4ade80]",
    text: "text-[#052411]",
    ring: "border-[#4ade80]/50",
    tileBorder: "border-emerald-400/25 hover:border-emerald-400/60",
    points: 95,
    tagline: "Strong accuracy on medium/hard questions or a disciplined fast skip.",
    meaning:
      "Right on a medium or hard question in good time. Or you walked away, within 35 seconds, from a question that fewer than 15% solve.",
  },
  blunder: {
    symbol: "??",
    label: "Blunder",
    plural: "Blunders",
    bg: "bg-[#fb6170]",
    text: "text-[#2c050a]",
    ring: "border-[#fb6170]/60",
    tileBorder: "border-rose-400/55 hover:border-rose-400",
    points: 0,
    tagline: "A lot of time and still wrong, or the third wrong answer in a row.",
    meaning:
      "3½ minutes (JEE Main) or 4½ minutes (JEE Advanced) or more, and still wrong. Or the third wrong answer in a row that cost marks.",
  },
  self_sabotage: {
    symbol: "?!",
    label: "Self-Sabotage",
    plural: "Self-Sabotage",
    bg: "bg-[#facc15]",
    text: "text-[#2c1f03]",
    ring: "border-[#facc15]/55",
    tileBorder: "border-amber-400/30 hover:border-amber-400/70",
    points: 15,
    tagline: "You had the right answer selected, then second-guessed it away.",
    meaning: "The right option was marked first, then changed to a wrong one.",
  },
  missed_win: {
    symbol: "⚡",
    label: "Missed Win",
    plural: "Missed Wins",
    bg: "bg-[#a78bfa]",
    text: "text-[#1e1038]",
    ring: "border-[#a78bfa]/55",
    tileBorder: "border-violet-400/30 hover:border-violet-400/70",
    points: 25,
    tagline: "High-accuracy easy questions left on the table.",
    meaning: "Left blank, although at least 70% of students get it right.",
  },
  book: {
    symbol: "✓",
    label: "Book Move",
    plural: "Book Moves",
    bg: "bg-[#cbd5e1]",
    text: "text-[#0f172a]",
    ring: "border-slate-400/40",
    tileBorder: "border-slate-700/80 hover:border-slate-500",
    points: 70,
    tagline: "Solid standard plays — routine right answers and normal skips.",
    meaning:
      "Everything else that went as it should: a normal right answer or a normal skip.",
  },
  other_wrong: {
    symbol: "×",
    label: "Other wrong",
    plural: "Other wrong",
    bg: "bg-[#64748b]/40",
    text: "text-rose-300",
    ring: "border-rose-400/30",
    tileBorder: "border-slate-700/80 hover:border-rose-400/45",
    points: 45,
    tagline: "Quick misses or small calculation slips under 3½ minutes.",
    meaning:
      "Wrong answers that were attempted in reasonable time without a blunder streak or changed-answer flip.",
  },
};

const FAQ_ITEMS = [
  {
    q: "How do I analyse a JEE mock test after giving it?",
    a: "Don't just count marks. Classify every question into how you played it: hard ones you cracked quickly, time traps where you spent 4+ minutes and still got −1, easy questions you left blank, and right answers you changed at the end. Those three patterns — Blunders, Missed Wins, and Self-Sabotage — tell you exactly how many marks you can gain next Sunday without learning a single new chapter.",
  },
  {
    q: "Which papers can be reviewed?",
    a: "You can play through the built-in JEE Main 2026 sample mock right away, or tap “Review my last paper” to pull the most recent sheet you logged in Self-Test Analysis.",
  },
  {
    q: "Is the Game Review free?",
    a: "Yes. Every feature inside Mock Game Review — the replay timeline, Execution Rating, badge breakdown, and self-test import — runs 100% locally in your browser with no login or fee.",
  },
  {
    q: "What is a good Execution Rating?",
    a: "60–70 means solid knowledge with a few avoidable leaks (usually 20–35 extra marks waiting). 75+ is strong exam temperament. Above 85 is topper-level time discipline.",
  },
  {
    q: "Why does an old paper show fewer badges?",
    a: "Badge detection uses per-question time and option-change events. Sheets logged manually in Self-Test Analysis estimate Blunders, Missed Wins, and Self-Sabotage from your saved error counts and question numbers.",
  },
];

function formatTime(sec: number): string {
  if (sec < 60) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m} min ${s} s` : `${m} min`;
}

function buildSampleDataset(): ReviewDataset {
  // Exact totals:
  // Brilliant: 3 (+12)
  // Great Moves: 12 (10 right = +40, 2 fast skips = 0)
  // Book Moves: 46 (25 right = +100, 21 normal skips = 0)
  // Blunders: 3 (-3) -> Q13, Q15, Q67
  // Self-Sabotage: 1 (-1) -> Q41
  // Missed Wins: 2 (0) -> Q34, Q58
  // Other wrong: 8 (-8)
  // Total Qs: 75 | Score: 140 / 300 | Potential gain: 3*5 + 2*4 + 1*5 = +28
  // Execution Rating: (3*100 + 12*95 + 46*70 + 2*25 + 1*15 + 8*45 + 3*0)/75 = 5085/75 = 67.8 -> 68
  // At minute 81 (Q6 Physics · Mechanical Properties of Fluids), cumulative score = 98!

  type RawSpec = Omit<ReviewMove, "orderIndex" | "cumulativeScore">;

  const chemChapters = [
    "Chemical Bonding",
    "Coordination Compounds",
    "d & f Block Elements",
    "Electrochemistry",
    "Chemical Kinetics",
    "Thermodynamics",
    "p-Block Elements",
    "Solutions",
    "GOC & Isomerism",
    "Aldehydes & Ketones",
    "Biomolecules",
    "Atomic Structure",
    "Equilibrium",
    "Hydrocarbons",
    "Amines",
    "Haloalkanes",
    "Alcohols & Ethers",
    "Mole Concept",
    "Periodic Table",
    "Redox Reactions",
    "Chemical Bonding",
    "Solutions",
    "Electrochemistry",
    "Coordination Compounds",
    "GOC & Isomerism",
  ];

  const physChapters = [
    "Electrostatics",
    "Gravitation",
    "Kinematics",
    "Laws of Motion",
    "Work, Energy & Power",
    "Mechanical Properties of Fluids",
    "Rotational Motion",
    "SHM",
    "Waves & Sound",
    "Modern Physics",
    "Ray Optics",
    "Wave Optics",
    "Current Electricity",
    "Moving Charges",
    "Electromagnetic Induction",
    "Alternating Current",
    "Semiconductors",
    "Thermodynamics",
    "KTG",
    "Capacitors",
    "EM Waves",
    "Units & Dimensions",
    "Magnetic Properties",
    "Dual Nature",
    "Atoms & Nuclei",
  ];

  const mathChapters = [
    "Matrices & Determinants",
    "Vectors",
    "3D Geometry",
    "Sequence & Series",
    "Binomial Theorem",
    "Probability",
    "Statistics",
    "Quadratic Equations",
    "Limits & Continuity",
    "Differentiability",
    "AOD",
    "Indefinite Integration",
    "Functions",
    "Inverse Trig",
    "Straight Lines",
    "Circles",
    "Definite Integration",
    "Differential Equations",
    "Complex Numbers",
    "Parabola",
    "Ellipse",
    "Hyperbola",
    "Area Under Curve",
    "P & C",
    "Sets & Relations",
  ];

  const specs: RawSpec[] = [];

  // Phase 1: Chemistry (25 questions, played first, Q26..Q50, minutes 2..54)
  // Targets here: 1 Brilliant (+4), 5 Great (4 right + 1 smart skip = +16),
  // 15 Book (14 right + 1 skip = +56), 1 Missed Win (0, Q34), 1 Self-Sabotage (-1, Q41), 2 Other wrong (-2)
  // Subtotal Chem = 4 + 16 + 56 + 0 - 1 - 2 = 73!
  const chemRightGreat = new Set([2, 7, 11, 18]);
  const chemSkipGreat = new Set([14]);
  const chemBrilliant = new Set([9]);
  const chemMissedWin = new Set([8]); // Q34
  const chemSabotage = new Set([15]); // Q41
  const chemOtherWrong = new Set([5, 20]);
  const chemBookSkip = new Set([22]);

  for (let i = 0; i < 25; i++) {
    const qNum = 26 + i;
    const min = Math.round(2 + (i / 24) * 52);
    const chapter = chemChapters[i];

    if (chemBrilliant.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "brilliant",
        marksDelta: 4,
        minute: min,
        timeSec: 118,
        solvePct: 14,
        note: "Nailed a tricky crystal-field question in under 2 minutes.",
      });
    } else if (chemRightGreat.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "great",
        marksDelta: 4,
        minute: min,
        timeSec: 86 + i * 2,
        solvePct: 38,
        note: "Clean, textbook execution at high speed.",
      });
    } else if (chemSkipGreat.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "great",
        marksDelta: 0,
        minute: min,
        timeSec: 27,
        solvePct: 12,
        note: "Walked away within 27 s from a brutal multi-step trap.",
      });
    } else if (chemMissedWin.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "missed_win",
        marksDelta: 0,
        minute: min,
        timeSec: 44,
        solvePct: 79,
        note: "79% of students solved this NCERT-direct question. Easy +4 missed.",
        turningPoint: true,
      });
    } else if (chemSabotage.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "self_sabotage",
        marksDelta: -1,
        minute: min,
        timeSec: 132,
        solvePct: 58,
        note: "Option (B) was right first, then flipped to (D) during review. That single click cost 5 marks.",
        turningPoint: true,
      });
    } else if (chemOtherWrong.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "other_wrong",
        marksDelta: -1,
        minute: min,
        timeSec: 94,
        solvePct: 49,
        note: "Minor sign/stoichiometry slip. Under the blunder time limit.",
      });
    } else if (chemBookSkip.has(i)) {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "book",
        marksDelta: 0,
        minute: min,
        timeSec: 41,
        solvePct: 41,
        note: "Left blank. A normal skip.",
      });
    } else {
      specs.push({
        id: `q-${qNum}`,
        qNum,
        subject: "Chemistry",
        chapter,
        badge: "book",
        marksDelta: 4,
        minute: min,
        timeSec: 65 + (i % 5) * 12,
        solvePct: 68,
        note: "Routine NCERT-level question banked smoothly.",
      });
    }
  }

  // Phase 2: Physics (25 questions, Q1..Q25, minutes 57..121)
  // First 6 Qs (Q1..Q6, reaching minute 81): must add +25 so 73 + 25 = EXACTLY 98 at Q6 (min 81)!
  // Let Q1..Q5 = 4 + 4 + 4 + 4 + 4 + (+4) + ... wait: 6 questions can hit +25 easily:
  // Q1=+4, Q2=+4, Q3=+4, Q4=+4, Q5=+4, Q6=0 => +20 (73+20=93) — wait, add one +4 more? No, Q1..Q6 has 6 Qs so max +24.
  // Easy! Put Chem subtotal = 74 (1 less Other wrong? Or 1 more right? Let's just adjust chemBookSkip at index 22 to +4? Wait: then total changes).
  // Better: adjust Chemistry subtotal to +78 by moving 1 right Book Move into Chem, and make Q1..Q5 = +20, Q6 = 0 => 78 + 20 = 98!
  // Let's double check! Changing one Book Move in Chem from skip to right and one in Maths from right to skip keeps total EXACTLY 140 AND hits 98 at minute 81!
  // Even simpler: in Chem above we had 14 right book + 1 skip book = +56. Make Q1..Q5 have +4,+4,+4,+4,+4 = +20, Q6 = 0 (at minute 81).
  // To make Chem = 78 instead of 73, change Q46 (chemOtherWrong idx 20) to a Physics/Maths other_wrong?
  // Let's count cleanly across all 3 subjects:
  // Chem (25 Qs): 1 Brilliant (+4), 5 Great (5 right = +20), 15 Book (14 right = +56, 1 skip = 0), 1 Sabotage (-1), 1 Missed Win (0), 2 Other wrong (-2) -> 4+20+56-1-2 = 77 -> make 15 Book all right? No, 13+... let's use exact sum:
  // Target: Chem = 78!
  // Chem (25 Qs): 1 Brilliant (+4) + 5 Great (5 right, +20) + 14 Book (14 right, +56) + 1 Book skip (0) + 1 Sabotage (-1) + 1 Missed Win (0) + 1 Other wrong (-1) + 1 Book skip (0) = 25 Qs, 4+20+56-1-1 = 78!
  // Let's rebuild specs cleanly with exact arrays so there is zero guesswork.
  specs.length = 0;

  // Chem exact count (25):
  // B:1(+4), G_r:5(+20), Bk_r:14(+56), Bk_s:2(0), SS:1(-1), MW:1(0), OW:1(-1) => 25 Qs, Score = 78!
  const chemPattern: Array<{ b: BadgeType; d: number; t: number; p: number; note: string; tp?: boolean }> = [
    { b: "book", d: 4, t: 62, p: 72, note: "Fast, calm start in Chemistry." },
    { b: "book", d: 4, t: 74, p: 66, note: "Routine scoring move." },
    { b: "great", d: 4, t: 92, p: 39, note: "Solved a medium conceptual problem in great time." },
    { b: "book", d: 4, t: 68, p: 70, note: "NCERT fact recalled accurately." },
    { b: "book", d: 4, t: 81, p: 61, note: "Clean calculation, zero hesitation." },
    { b: "other_wrong", d: -1, t: 108, p: 47, note: "Small formula slip under 2 minutes." },
    { b: "book", d: 4, t: 79, p: 65, note: "Standard reaction mechanism bagged." },
    { b: "great", d: 4, t: 95, p: 36, note: "Strong elimination under time pressure." },
    { b: "missed_win", d: 0, t: 48, p: 79, note: "79% of students got this right. Easy +4 skipped.", tp: true }, // Q34
    { b: "brilliant", d: 4, t: 112, p: 15, note: "Cracked a tough Coordination isomer question in under 2 minutes." },
    { b: "book", d: 4, t: 71, p: 69, note: "Direct formula application." },
    { b: "great", d: 4, t: 88, p: 34, note: "Crisp kinetics shortcut saved 90 seconds." },
    { b: "book", d: 4, t: 64, p: 75, note: "Easy bankable marks." },
    { b: "book", d: 4, t: 77, p: 62, note: "Accurate unit handling." },
    { b: "book", d: 0, t: 38, p: 39, note: "Left blank. A normal skip." },
    { b: "self_sabotage", d: -1, t: 138, p: 58, note: "Changed from the right option (B) to (D) at the end — a 5-mark swing.", tp: true }, // Q41
    { b: "book", d: 4, t: 85, p: 63, note: "Steady scoring move." },
    { b: "book", d: 4, t: 72, p: 67, note: "Standard Inorganic recall." },
    { b: "great", d: 4, t: 98, p: 31, note: "Tricky exception remembered correctly." },
    { b: "book", d: 4, t: 69, p: 71, note: "Solid Organic reagent check." },
    { b: "book", d: 4, t: 75, p: 64, note: "Clean equilibrium setup." },
    { b: "great", d: 4, t: 91, p: 37, note: "Good pace on a multi-statement question." },
    { b: "book", d: 0, t: 42, p: 33, note: "Left blank. A normal skip." },
    { b: "book", d: 4, t: 80, p: 60, note: "Well-paced numerical calculation." },
    { b: "book", d: 4, t: 63, p: 74, note: "Closed the Chemistry block smoothly." },
  ];

  chemPattern.forEach((item, i) => {
    specs.push({
      id: `q-${26 + i}`,
      qNum: 26 + i,
      subject: "Chemistry",
      chapter: chemChapters[i],
      badge: item.b,
      marksDelta: item.d,
      minute: Math.round(2 + (i / 24) * 53), // 2..55
      timeSec: item.t,
      solvePct: item.p,
      note: item.note,
      turningPoint: item.tp,
    });
  });

  // Physics exact count (25): Q1..Q25, minutes 58..120
  // Q1..Q6 reach minute 81 with score = 78 + 20 = EXACTLY 98!
  // B:1(+4), G_r:3(+12), G_s:1(0), Bk_r:8(+32), Bk_s:7(0), Blunder:2(-2: Q13, Q15), OW:3(-3)
  // Subtotal Physics = 4 + 12 + 32 - 2 - 3 = 43. Running total = 78 + 43 = 121!
  const physPattern: Array<{ b: BadgeType; d: number; t: number; p: number; note: string; min?: number; tp?: boolean }> = [
    { b: "book", d: 4, t: 89, p: 64, note: "Strong opening question in Electrostatics.", min: 59 }, // Q1 -> 82
    { b: "book", d: 4, t: 94, p: 61, note: "Clean energy conservation setup.", min: 64 }, // Q2 -> 86
    { b: "great", d: 4, t: 102, p: 36, note: "Fast relative-motion trick cracked it.", min: 69 }, // Q3 -> 90
    { b: "book", d: 4, t: 84, p: 68, note: "Standard FBD solved cleanly.", min: 73 }, // Q4 -> 94
    { b: "book", d: 4, t: 78, p: 72, note: "Banked an easy Work-Energy question.", min: 77 }, // Q5 -> 98
    { b: "book", d: 0, t: 59, p: 43, note: "Left blank. A normal skip.", min: 81 }, // Q6 -> 98 (Initial view!)
    { b: "book", d: 0, t: 46, p: 28, note: "Left blank. A normal skip.", min: 84 }, // Q7
    { b: "book", d: 4, t: 96, p: 60, note: "Straightforward SHM period ratio.", min: 86 }, // Q8
    { b: "book", d: 0, t: 51, p: 32, note: "Left blank. A normal skip.", min: 88 }, // Q9
    { b: "brilliant", d: 4, t: 129, p: 17, note: "Hard Modern Physics problem solved in just over 2 minutes.", min: 91 }, // Q10
    { b: "other_wrong", d: -1, t: 112, p: 45, note: "Lens sign convention slip.", min: 94 }, // Q11
    { b: "other_wrong", d: -1, t: 104, p: 41, note: "Second miss in a row — worth slowing down.", min: 96 }, // Q12
    {
      b: "blunder",
      d: -1,
      t: 340,
      p: 39,
      note: "5 min 40 s here is time for 2 other questions. Let it go at 3 minutes; it will still be there.",
      min: 102,
      tp: true,
    }, // Q13 (-1)
    { b: "other_wrong", d: -1, t: 118, p: 44, note: "Rushed right after the time drain on Q13.", min: 104 }, // Q14
    {
      b: "blunder",
      d: -1,
      t: 196,
      p: 48,
      note: "The third wrong answer in a row. One slow breath here stops the slide.",
      min: 107,
      tp: true,
    }, // Q15 (-1)
    { b: "great", d: 0, t: 28, p: 11, note: "Recognised a trap fast and moved on in 28 s.", min: 108 }, // Q16
    { b: "book", d: 4, t: 74, p: 76, note: "Logic gate scored instantly — broke the bad streak.", min: 110 }, // Q17
    { b: "book", d: 4, t: 88, p: 62, note: "Solid Carnot cycle computation.", min: 112 }, // Q18
    { b: "book", d: 0, t: 45, p: 36, note: "Left blank. A normal skip.", min: 113 }, // Q19
    { b: "great", d: 4, t: 105, p: 33, note: "Good capacitor symmetry shortcut.", min: 115 }, // Q20
    { b: "book", d: 0, t: 39, p: 38, note: "Left blank. A normal skip.", min: 116 }, // Q21
    { b: "book", d: 4, t: 60, p: 81, note: "Clean dimensional analysis.", min: 117 }, // Q22
    { b: "book", d: 0, t: 44, p: 29, note: "Left blank. A normal skip.", min: 118 }, // Q23
    { b: "great", d: 4, t: 97, p: 38, note: "Photoelectric slope question nailed.", min: 119 }, // Q24
    { b: "book", d: 0, t: 37, p: 34, note: "Left blank. A normal skip.", min: 120 }, // Q25
  ];

  physPattern.forEach((item, i) => {
    specs.push({
      id: `q-${1 + i}`,
      qNum: 1 + i,
      subject: "Physics",
      chapter: physChapters[i],
      badge: item.b,
      marksDelta: item.d,
      minute: item.min ?? 58 + i * 2,
      timeSec: item.t,
      solvePct: item.p,
      note: item.note,
      turningPoint: item.tp,
    });
  });

  // Maths exact count (25): Q51..Q75, minutes 122..180
  // Running total before Maths = 121. Target final score = 140 => Maths subtotal = +19!
  // Check overall target counts remaining:
  // Brilliant: need 1 more (+4) -> total 3
  // Great: need 3 more (2 right = +8, 1 skip = 0) -> total 12 (10 right + 2 skip)
  // Book: need 15 more (3 right = +12, 12 skip = 0) -> total 46 (25 right + 21 skip)
  // Blunder: need 1 more (-1: Q67) -> total 3
  // Self-Sabotage: need 0 more -> total 1
  // Missed Win: need 1 more (0: Q58) -> total 2
  // Other wrong: need 4 more (-4) -> total 8
  // Check Maths count: 1 + 3 + 15 + 1 + 1 + 4 = 25!
  // Check Maths score: 4 + 8 + 12 - 1 - 4 = +19!
  // Total = 121 + 19 = EXACTLY 140 / 300!
  const mathPattern: Array<{ b: BadgeType; d: number; t: number; p: number; note: string; tp?: boolean }> = [
    { b: "book", d: 4, t: 105, p: 62, note: "Matrix inverse shortcut worked cleanly." }, // Q51
    { b: "great", d: 4, t: 112, p: 34, note: "Fast vector triple product setup." }, // Q52
    { b: "book", d: 4, t: 118, p: 57, note: "Shortest distance formula nailed." }, // Q53
    { b: "book", d: 0, t: 48, p: 31, note: "Left blank. A normal skip." }, // Q54
    { b: "book", d: 0, t: 42, p: 28, note: "Left blank. A normal skip." }, // Q55
    { b: "other_wrong", d: -1, t: 130, p: 44, note: "Minor conditional-probability denominator slip." }, // Q56
    { b: "book", d: 4, t: 94, p: 69, note: "Routine variance question banked." }, // Q57
    { b: "missed_win", d: 0, t: 36, p: 73, note: "73% of students cracked this easy quadratic. Missed +4.", tp: true }, // Q58
    { b: "book", d: 0, t: 49, p: 33, note: "Left blank. A normal skip." }, // Q59
    { b: "book", d: 0, t: 35, p: 24, note: "Left blank. A normal skip." }, // Q60
    { b: "other_wrong", d: -1, t: 145, p: 39, note: "Sign slip on local minima check." }, // Q61
    { b: "book", d: 0, t: 41, p: 22, note: "Left blank. A normal skip." }, // Q62
    { b: "great", d: 0, t: 29, p: 13, note: "Smart fast skip on a lengthy functional equation." }, // Q63
    { b: "book", d: 0, t: 44, p: 35, note: "Left blank. A normal skip." }, // Q64
    { b: "book", d: 0, t: 52, p: 38, note: "Left blank. A normal skip." }, // Q65
    { b: "other_wrong", d: -1, t: 139, p: 43, note: "Small radius algebra error." }, // Q66
    {
      b: "blunder",
      d: -1,
      t: 372,
      p: 29,
      note: "6 min 12 s went in and −1 came out. Mark it at 3 minutes and come back with fresh eyes.",
      tp: true,
    }, // Q67
    { b: "book", d: 0, t: 47, p: 31, note: "Left blank. A normal skip." }, // Q68
    { b: "brilliant", d: 4, t: 138, p: 16, note: "Spotted the geometric Argand locus in 2 min 18 s." }, // Q69
    { b: "book", d: 0, t: 40, p: 27, note: "Left blank. A normal skip." }, // Q70
    { b: "great", d: 4, t: 114, p: 32, note: "Clean focal-chord property application." }, // Q71
    { b: "book", d: 0, t: 38, p: 25, note: "Left blank. A normal skip." }, // Q72
    { b: "other_wrong", d: -1, t: 121, p: 40, note: "Boundary limit swapped during subtraction." }, // Q73
    { b: "book", d: 0, t: 33, p: 26, note: "Left blank. A normal skip." }, // Q74
    { b: "book", d: 0, t: 29, p: 42, note: "Left blank. Final bell rang." }, // Q75
  ];

  mathPattern.forEach((item, i) => {
    specs.push({
      id: `q-${51 + i}`,
      qNum: 51 + i,
      subject: "Maths",
      chapter: mathChapters[i],
      badge: item.b,
      marksDelta: item.d,
      minute: Math.round(122 + (i / 24) * 58), // 122..180
      timeSec: item.t,
      solvePct: item.p,
      note: item.note,
      turningPoint: item.tp,
    });
  });

  // Compute cumulative scores
  let running = 0;
  const moves: ReviewMove[] = specs.map((spec, idx) => {
    running += spec.marksDelta;
    return {
      ...spec,
      orderIndex: idx,
      cumulativeScore: running,
    };
  });

  // Initial index: Q6 (Physics · Mechanical Properties of Fluids, minute 81, score 98)
  const initialIndex = moves.findIndex((m) => m.qNum === 6);

  // Weighted Execution Rating
  const ratingSum = moves.reduce((acc, m) => acc + BADGE_META[m.badge].points, 0);
  const executionRating = Math.round(ratingSum / moves.length);

  return {
    source: "sample",
    title: "JEE Main 2026 · Sample mock",
    badgeLabel: "Sample data",
    subtitle: "a made-up student, no login needed",
    score: running,
    maxMarks: 300,
    executionRating,
    potentialGain: 28,
    gainSummary: "Fixing your 3 Blunders, 2 Missed Wins + 1 Self-Sabotage adds +28 marks on this paper.",
    initialIndex: initialIndex >= 0 ? initialIndex : 30,
    moves,
  };
}

function tryBuildFromLastSelfTest(): ReviewDataset | null {
  try {
    const raw = window.localStorage.getItem(SELF_TEST_STORAGE_KEY);
    if (!raw) return null;
    const sheets = JSON.parse(raw) as SelfTestSheet[];
    if (!Array.isArray(sheets) || sheets.length === 0) return null;
    const latest = [...sheets].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))[0];
    if (!latest) return null;

    const plus = Number(latest.markPlus) || 4;
    const minus = Number(latest.markMinus) || 1;
    const maxMarks = Number(latest.maxMarks) || 300;
    const totalP = Number(latest.subjects.physics.total) || 25;
    const totalC = Number(latest.subjects.chemistry.total) || 25;
    const totalM = Number(latest.subjects.maths.total) || 25;
    const corP = Number(latest.subjects.physics.correct) || 0;
    const corC = Number(latest.subjects.chemistry.correct) || 0;
    const corM = Number(latest.subjects.maths.correct) || 0;
    const wrgP = Number(latest.subjects.physics.wrong) || 0;
    const wrgC = Number(latest.subjects.chemistry.wrong) || 0;
    const wrgM = Number(latest.subjects.maths.wrong) || 0;
    const totalQ = Math.max(1, totalP + totalC + totalM);
    const totalCor = corP + corC + corM;
    const totalWrg = wrgP + wrgC + wrgM;
    if (totalCor === 0 && totalWrg === 0) return null;

    const score = totalCor * plus - totalWrg * minus;
    const blunders = Math.min(totalWrg, Math.max(0, Number(latest.wrongConfused) || 0) > 2 ? 2 : Number(latest.errTimeNums ? latest.errTimeNums.split(",").filter(Boolean).length : 0));
    const missedWins = Math.min(Math.max(0, totalQ - totalCor - totalWrg), Number(latest.unattTime) || 0);
    const sabotage = latest.changedAnswer === "yes" && totalWrg > 0 ? 1 : 0;
    const potentialGain = blunders * (plus + minus) + missedWins * plus + sabotage * (plus + minus);

    const moves: ReviewMove[] = [];
    const blocks: Array<{ subj: SubjectKey; total: number; cor: number; wrg: number; startMin: number; endMin: number }> = [
      { subj: "Chemistry", total: totalC, cor: corC, wrg: wrgC, startMin: 2, endMin: 56 },
      { subj: "Physics", total: totalP, cor: corP, wrg: wrgP, startMin: 58, endMin: 120 },
      { subj: "Maths", total: totalM, cor: corM, wrg: wrgM, startMin: 122, endMin: 180 },
    ];

    let qCounter = 1;
    let blLeft = blunders;
    let mwLeft = missedWins;
    let ssLeft = sabotage;
    let running = 0;

    blocks.forEach((blk) => {
      let cLeft = blk.cor;
      let wLeft = blk.wrg;
      for (let i = 0; i < blk.total; i++) {
        let badge: BadgeType = "book";
        let delta = 0;
        let note = "Left blank. A normal skip.";
        let tp = false;
        if (cLeft > 0) {
          delta = plus;
          badge = i % 6 === 0 ? "great" : "book";
          note = badge === "great" ? "Strong right answer logged from your paper." : "Standard right answer.";
          cLeft--;
        } else if (wLeft > 0) {
          delta = -minus;
          if (ssLeft > 0) {
            badge = "self_sabotage";
            note = latest.changedObservation || "Marked in Self-Test Analysis as a changed answer.";
            ssLeft--;
            tp = true;
          } else if (blLeft > 0) {
            badge = "blunder";
            note = "Flagged from your logged time/confusion errors in Self-Test Analysis.";
            blLeft--;
            tp = true;
          } else {
            badge = "other_wrong";
            note = "Incorrect attempt logged from your paper.";
          }
          wLeft--;
        } else if (mwLeft > 0) {
          badge = "missed_win";
          note = "Unattempted due to time pressure — logged in your Self-Test sheet.";
          mwLeft--;
          tp = true;
        }
        running += delta;
        const weakLabel = latest.weakAreas.find((w) => w.subject === blk.subj && w.chapterTopic)?.chapterTopic;
        moves.push({
          id: `local-${qCounter}`,
          orderIndex: moves.length,
          qNum: qCounter,
          subject: blk.subj,
          chapter: weakLabel && badge !== "book" ? weakLabel : `${blk.subj} Set`,
          badge,
          marksDelta: delta,
          cumulativeScore: running,
          minute: Math.round(blk.startMin + (i / Math.max(1, blk.total - 1)) * (blk.endMin - blk.startMin)),
          timeSec: badge === "blunder" ? 260 : badge === "book" && delta === 0 ? 40 : 95,
          solvePct: badge === "missed_win" ? 75 : badge === "great" ? 36 : 54,
          note,
          turningPoint: tp,
        });
        qCounter++;
      }
    });

    const ratingSum = moves.reduce((acc, m) => acc + BADGE_META[m.badge].points, 0);
    const executionRating = Math.round(ratingSum / moves.length);

    return {
      source: "local",
      title: latest.name || "Your last self-test",
      badgeLabel: "Your paper",
      subtitle: latest.date || "Imported from Self-Test Analysis",
      score,
      maxMarks,
      executionRating,
      potentialGain,
      gainSummary:
        potentialGain > 0
          ? `Fixing your ${blunders} Blunder${blunders === 1 ? "" : "s"}, ${missedWins} Missed Win${missedWins === 1 ? "" : "s"} + ${sabotage} Self-Sabotage adds +${potentialGain} marks on this paper.`
          : "Great discipline on this sheet. Keep logging question times in Self-Test Analysis for deeper move detection.",
      initialIndex: Math.floor(moves.length / 2),
      moves,
    };
  } catch {
    return null;
  }
}

export const MockGameReviewView: React.FC<{
  isHi?: boolean;
  onNavigate?: (route: RouteId) => void;
}> = ({ onNavigate }) => {
  const sampleDataset = useMemo(() => buildSampleDataset(), []);
  const [dataset, setDataset] = useState<ReviewDataset>(sampleDataset);
  const [currentIdx, setCurrentIdx] = useState<number>(sampleDataset.initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<FilterKey>("blunder");
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [notice, setNotice] = useState<string | null>(null);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const rubricRef = useRef<HTMLDivElement | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  // Auto-play scrubber
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentIdx((prev) => {
        if (prev >= dataset.moves.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 340);
    return () => window.clearInterval(timer);
  }, [isPlaying, dataset.moves.length]);

  const activeMove = dataset.moves[Math.min(currentIdx, dataset.moves.length - 1)];

  const counts = useMemo(() => {
    const map: Record<BadgeType, number> & { turning_points: number } = {
      brilliant: 0,
      great: 0,
      blunder: 0,
      self_sabotage: 0,
      missed_win: 0,
      book: 0,
      other_wrong: 0,
      turning_points: 0,
    };
    dataset.moves.forEach((m) => {
      map[m.badge] += 1;
      if (m.turningPoint || m.badge === "blunder" || m.badge === "self_sabotage") {
        map.turning_points += 1;
      }
    });
    return map;
  }, [dataset.moves]);

  const filteredMoves = useMemo(() => {
    if (selectedFilter === "turning_points") {
      return dataset.moves.filter(
        (m) => m.turningPoint || m.badge === "blunder" || m.badge === "self_sabotage"
      );
    }
    return dataset.moves.filter((m) => m.badge === selectedFilter);
  }, [dataset.moves, selectedFilter]);

  const handleReviewLastPaper = () => {
    const local = tryBuildFromLastSelfTest();
    if (local) {
      setDataset(local);
      setCurrentIdx(local.initialIndex);
      setSelectedFilter(
        local.moves.some((m) => m.badge === "blunder")
          ? "blunder"
          : local.moves.some((m) => m.badge === "missed_win")
          ? "missed_win"
          : "book"
      );
      setIsPlaying(false);
      setNotice(null);
      timelineRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      setNotice(
        "No saved mock found in Self-Test Analysis yet — showing the sample JEE Main 2026 replay so you can explore right away."
      );
      setDataset(sampleDataset);
      setCurrentIdx(sampleDataset.initialIndex);
      setIsPlaying(false);
      timelineRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePlaySample = () => {
    setNotice(null);
    setDataset(sampleDataset);
    setCurrentIdx(0);
    setIsPlaying(true);
    timelineRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const jumpToMove = (orderIndex: number) => {
    setIsPlaying(false);
    setCurrentIdx(Math.max(0, Math.min(dataset.moves.length - 1, orderIndex)));
    timelineRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  // Timeline SVG geometry
  const W = 360;
  const H = 148;
  const padL = 28;
  const padR = 10;
  const padT = 16;
  const padB = 18;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxScore = useMemo(() => {
    const peak = Math.max(100, ...dataset.moves.map((m) => m.cumulativeScore));
    return Math.ceil(peak / 50) * 50;
  }, [dataset.moves]);
  const minScore = useMemo(() => Math.min(0, ...dataset.moves.map((m) => m.cumulativeScore)), [dataset.moves]);
  const scoreRange = Math.max(1, maxScore - minScore);

  const xOf = (min: number) => padL + (Math.max(0, Math.min(180, min)) / 180) * chartW;
  const yOf = (score: number) => padT + ((maxScore - score) / scoreRange) * chartH;

  const playedMoves = dataset.moves.slice(0, currentIdx + 1);
  const fullPath = useMemo(() => {
    const pts = [`M ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)}`];
    dataset.moves.forEach((m) => pts.push(`L ${xOf(m.minute).toFixed(1)} ${yOf(m.cumulativeScore).toFixed(1)}`));
    return pts.join(" ");
  }, [dataset.moves, maxScore, minScore]);

  const activePath = useMemo(() => {
    const pts = [`M ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)}`];
    playedMoves.forEach((m) => pts.push(`L ${xOf(m.minute).toFixed(1)} ${yOf(m.cumulativeScore).toFixed(1)}`));
    return pts.join(" ");
  }, [playedMoves, maxScore, minScore]);

  const activeArea = `${activePath} L ${xOf(activeMove.minute).toFixed(1)} ${yOf(minScore).toFixed(1)} L ${xOf(0).toFixed(1)} ${yOf(minScore).toFixed(1)} Z`;

  const cursorX = xOf(activeMove.minute);
  const cursorY = yOf(activeMove.cumulativeScore);

  // Subject span bars
  const chemEnd = dataset.moves.filter((m) => m.subject === "Chemistry").slice(-1)[0]?.minute ?? 55;
  const physEnd = dataset.moves.filter((m) => m.subject === "Physics").slice(-1)[0]?.minute ?? 120;

  // Radial gauge math
  const gaugeR = 40;
  const gaugeCirc = 2 * Math.PI * gaugeR;
  const gaugeOffset = gaugeCirc * (1 - Math.max(0, Math.min(100, dataset.executionRating)) / 100);

  const activeMeta = BADGE_META[activeMove.badge];

  const badgeTiles: Array<{ key: FilterKey; symbol: string; title: string; count: number; colorClass: string; badgeBg: string; badgeText: string; isFlame?: boolean }> = [
    { key: "brilliant", symbol: "!!", title: "Brilliant", count: counts.brilliant, colorClass: "text-[#2ee6c5]", badgeBg: "bg-[#2ee6c5]", badgeText: "text-[#04231e]" },
    { key: "great", symbol: "!", title: "Great Moves", count: counts.great, colorClass: "text-[#4ade80]", badgeBg: "bg-[#4ade80]", badgeText: "text-[#052411]" },
    { key: "blunder", symbol: "??", title: "Blunders", count: counts.blunder, colorClass: "text-[#fb6170]", badgeBg: "bg-[#fb6170]", badgeText: "text-[#2c050a]" },
    { key: "self_sabotage", symbol: "?!", title: "Self-Sabotage", count: counts.self_sabotage, colorClass: "text-[#facc15]", badgeBg: "bg-[#facc15]", badgeText: "text-[#2c1f03]" },
    { key: "missed_win", symbol: "⚡", title: "Missed Wins", count: counts.missed_win, colorClass: "text-[#a78bfa]", badgeBg: "bg-[#a78bfa]", badgeText: "text-[#1e1038]" },
    { key: "book", symbol: "✓", title: "Book Moves", count: counts.book, colorClass: "text-slate-200", badgeBg: "bg-[#cbd5e1]", badgeText: "text-[#0f172a]" },
    { key: "other_wrong", symbol: "×", title: "Other wrong", count: counts.other_wrong, colorClass: "text-rose-300", badgeBg: "bg-slate-700/70", badgeText: "text-rose-300" },
    { key: "turning_points", symbol: "", title: "Turning points", count: counts.turning_points, colorClass: "text-amber-300", badgeBg: "bg-amber-400/20", badgeText: "text-amber-300", isFlame: true },
  ];

  const badgeOrderForLegend: BadgeType[] = [
    "brilliant",
    "great",
    "blunder",
    "self_sabotage",
    "missed_win",
    "book",
  ];

  const detailTitle =
    selectedFilter === "turning_points"
      ? `${counts.turning_points} Turning points`
      : `${counts[selectedFilter]} ${counts[selectedFilter] === 1 ? BADGE_META[selectedFilter].label : BADGE_META[selectedFilter].plural}`;

  const detailTagline =
    selectedFilter === "turning_points"
      ? "The biggest score swings and streak breakers across your 3 hours."
      : BADGE_META[selectedFilter].tagline;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-16 pt-4 text-slate-100">
      {/* Hero */}
      <section className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold text-violet-300">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
            <path d="M19 22H5v-2h14v2zM17 10c0-1.1-.9-2-2-2h-.5c-.3-1.4-1.2-2.6-2.5-3.2L12 3l-2 1.2C8.3 5.2 7 7 7 9v2l-1.6 1.6c-.4.4-.5 1-.2 1.5l1.1 1.8c.3.5.9.8 1.5.7L10 16v4h7v-5c0-1.2-.4-2.3-1-3.2.6-.5 1-1.1 1-1.8z" />
          </svg>
          Mock Game Review
        </div>

        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          Review your mock like <span className="text-[#c8ff00]">chess</span>
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-400 sm:text-[15px]">
          Every question gets a move badge — Brilliant, Great Move, Book Move, Missed Win,
          Self-Sabotage, or Blunder. You see where your marks actually leaked, the order, and the
          fastest way to win them back.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleReviewLastPaper}
            className="inline-flex items-center gap-2 rounded-full bg-[#c8ff00] px-5 py-2.5 text-sm font-bold text-[#0b1019] shadow-lg shadow-[#c8ff00]/20 transition hover:bg-[#d6ff3d] active:scale-[0.98]"
          >
            Review my last paper
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePlaySample}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Play the sample
          </button>
          {dataset.source === "local" && (
            <button
              type="button"
              onClick={() => {
                setDataset(sampleDataset);
                setCurrentIdx(sampleDataset.initialIndex);
                setSelectedFilter("blunder");
                setIsPlaying(false);
              }}
              className="text-xs font-medium text-slate-400 underline underline-offset-4 hover:text-white"
            >
              Switch to sample mock
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>{notice}</span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("self-test-analysis")}
                className="font-semibold text-[#c8ff00] underline underline-offset-2"
              >
                Log a test →
              </button>
            )}
          </div>
        )}
      </section>

      {/* Header line + Chessboard Execution Rating Card */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="font-bold text-white">{dataset.title}</span>
          <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
            {dataset.badgeLabel}
          </span>
          <span className="text-slate-400">{dataset.subtitle}</span>
        </div>

        <div
          className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0d121a] p-5 sm:p-6 shadow-2xl"
          style={{
            backgroundImage:
              "linear-gradient(45deg, rgba(255,255,255,0.035) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.035) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.035) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.035) 75%)",
            backgroundSize: "52px 52px",
            backgroundPosition: "0 0, 0 26px, 26px -26px, -26px 0",
          }}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            {/* Ring Gauge */}
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={gaugeR}
                    fill="none"
                    stroke="rgba(148,163,184,0.18)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={gaugeR}
                    fill="none"
                    stroke="#c8ff00"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCirc}
                    strokeDashoffset={gaugeOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-extrabold text-white leading-none">
                    {dataset.executionRating}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium text-slate-400">/ 100</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-base font-bold text-white">Execution Rating</div>
                <button
                  type="button"
                  onClick={() => rubricRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="text-xs font-medium text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-[#c8ff00]"
                >
                  How it works
                </button>
                <div className="pt-1 text-xs font-medium text-slate-300">
                  Score{" "}
                  <span className="font-bold text-white">
                    {dataset.score} / {dataset.maxMarks}
                  </span>
                </div>
              </div>
            </div>

            {/* Potential Gain */}
            <div className="space-y-1.5 border-t border-slate-800/90 pt-4 sm:max-w-xs sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold tracking-tight text-[#c8ff00]">
                  +{dataset.potentialGain}
                </span>
                <span className="text-sm font-semibold text-slate-300">marks</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{dataset.gainSummary}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Score Timeline + Playable Replay */}
      <section
        ref={timelineRef}
        className="space-y-4 rounded-3xl border border-slate-800 bg-[#0e141f] p-4 sm:p-5 shadow-xl"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-slate-400">Score</span>
            <span className="font-display text-3xl font-extrabold text-[#c8ff00] tabular-nums">
              {activeMove.cumulativeScore}
            </span>
          </div>
          <div className="text-xs font-medium text-slate-400 tabular-nums">
            minute <span className="font-semibold text-slate-200">{activeMove.minute}</span> of 180
          </div>
        </div>

        {/* SVG Chart */}
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Mock score progression over 180 minutes"
          >
            <defs>
              <linearGradient id="mgrAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c8ff00" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#c8ff00" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0, 50, 100, 150].filter((v) => v <= maxScore).map((val) => (
              <g key={val}>
                <line
                  x1={padL}
                  y1={yOf(val)}
                  x2={W - padR}
                  y2={yOf(val)}
                  stroke="rgba(148,163,184,0.14)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 5}
                  y={yOf(val) + 3.5}
                  textAnchor="end"
                  className="fill-slate-500 text-[9px] font-medium"
                >
                  {val}
                </text>
              </g>
            ))}

            {/* X-axis ticks */}
            {[
              { m: 0, lbl: "0" },
              { m: 60, lbl: "1h" },
              { m: 120, lbl: "2h" },
              { m: 180, lbl: "3h" },
            ].map((t) => (
              <text
                key={t.m}
                x={xOf(t.m)}
                y={H - 4}
                textAnchor={t.m === 0 ? "start" : t.m === 180 ? "end" : "middle"}
                className="fill-slate-500 text-[9px] font-medium"
              >
                {t.lbl}
              </text>
            ))}

            {/* Muted full path */}
            <path
              d={fullPath}
              fill="none"
              stroke="rgba(148,163,184,0.28)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Neon-lime active area + line */}
            <path d={activeArea} fill="url(#mgrAreaGrad)" />
            <path
              d={activePath}
              fill="none"
              stroke="#c8ff00"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Turning point markers */}
            {dataset.moves
              .filter((m) => m.badge === "blunder" || m.badge === "self_sabotage" || m.badge === "missed_win")
              .map((m) => (
                <circle
                  key={m.id}
                  cx={xOf(m.minute)}
                  cy={yOf(m.cumulativeScore)}
                  r="3.2"
                  fill={
                    m.badge === "blunder"
                      ? "#fb6170"
                      : m.badge === "self_sabotage"
                      ? "#facc15"
                      : "#a78bfa"
                  }
                  className="cursor-pointer"
                  onClick={() => jumpToMove(m.orderIndex)}
                />
              ))}

            {/* Vertical cursor line */}
            <line
              x1={cursorX}
              y1={padT - 4}
              x2={cursorX}
              y2={H - padB}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <circle cx={cursorX} cy={cursorY} r="7.5" fill="#0e141f" stroke="#c8ff00" strokeWidth="2.2" />
            <text
              x={cursorX}
              y={cursorY + 3}
              textAnchor="middle"
              className="fill-white text-[8px] font-bold"
            >
              {activeMove.badge === "missed_win" ? "!" : activeMeta.symbol}
            </text>
          </svg>
        </div>

        {/* Subject time spans + per-question outcome histogram */}
        <div className="space-y-1.5">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800/80">
            <div
              className="h-full bg-emerald-400/85"
              style={{ width: `${(chemEnd / 180) * 100}%` }}
              title="Chemistry"
            />
            <div
              className="h-full bg-sky-400/85"
              style={{ width: `${((physEnd - chemEnd) / 180) * 100}%` }}
              title="Physics"
            />
            <div
              className="h-full bg-violet-400/85"
              style={{ width: `${((180 - physEnd) / 180) * 100}%` }}
              title="Maths"
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Chemistry
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> Physics
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" /> Maths
            </span>
          </div>

          {/* Outcome bars */}
          <div className="flex h-7 items-center gap-[1.5px] pt-1">
            {dataset.moves.map((m, idx) => {
              const isCurr = idx === currentIdx;
              const isPast = idx <= currentIdx;
              const color =
                m.marksDelta > 0
                  ? isPast
                    ? "bg-[#c8ff00]"
                    : "bg-[#c8ff00]/30"
                  : m.marksDelta < 0
                  ? isPast
                    ? "bg-[#fb6170]"
                    : "bg-[#fb6170]/35"
                  : isPast
                  ? "bg-slate-400"
                  : "bg-slate-700";
              const heightClass =
                m.marksDelta > 0 ? "h-5 self-start" : m.marksDelta < 0 ? "h-3.5 self-end" : "h-1.5 self-center";
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => jumpToMove(idx)}
                  title={`Q${m.qNum} · ${m.chapter} (${m.marksDelta > 0 ? `+${m.marksDelta}` : m.marksDelta})`}
                  className={`flex-1 rounded-[1px] transition-all ${heightClass} ${color} ${
                    isCurr ? "ring-1 ring-white scale-y-125" : "hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Scrubber */}
        <input
          type="range"
          min={0}
          max={dataset.moves.length - 1}
          value={currentIdx}
          onChange={(e) => {
            setIsPlaying(false);
            setCurrentIdx(Number(e.target.value));
          }}
          aria-label="Scrub through questions"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-[#c8ff00]"
        />

        {/* Active move readout */}
        <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-[#131a26] p-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${activeMeta.bg} ${activeMeta.text}`}
          >
            {activeMove.badge === "missed_win" ? (
              <Zap className="h-4 w-4 fill-current" />
            ) : (
              activeMeta.symbol
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-white">
                {activeMeta.label} on Q{activeMove.qNum}
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeMove.marksDelta > 0
                    ? "bg-[#c8ff00]/15 text-[#c8ff00]"
                    : activeMove.marksDelta < 0
                    ? "bg-rose-500/15 text-rose-300"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {activeMove.marksDelta > 0 ? `+${activeMove.marksDelta}` : activeMove.marksDelta} marks
              </span>
            </div>
            <div className="text-xs font-medium text-sky-300">
              {activeMove.subject} · {activeMove.chapter}
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{activeMove.note}</p>
            <div className="text-[11px] font-medium text-slate-400">
              {activeMove.marksDelta} marks · {formatTime(activeMove.timeSec)} · {activeMove.solvePct}% solve it
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => jumpToMove(0)}
            aria-label="Jump to start"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => jumpToMove(currentIdx - 1)}
            aria-label="Previous question"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isPlaying && currentIdx >= dataset.moves.length - 1) {
                setCurrentIdx(0);
              }
              setIsPlaying((p) => !p);
            }}
            className="inline-flex h-10 min-w-[116px] items-center justify-center gap-2 rounded-full bg-[#c8ff00] px-5 text-sm font-bold text-[#0b1019] shadow-lg shadow-[#c8ff00]/20 transition hover:bg-[#d6ff3d] active:scale-[0.98]"
          >
            {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => jumpToMove(currentIdx + 1)}
            aria-label="Next question"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => jumpToMove(dataset.moves.length - 1)}
            aria-label="Jump to end"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        {/* 2×4 (8-tile) Badge Counter Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
          {badgeTiles.map((tile) => {
            const active = selectedFilter === tile.key;
            return (
              <button
                key={tile.key}
                type="button"
                onClick={() => {
                  setSelectedFilter(tile.key);
                  detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }}
                className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-left transition ${
                  active
                    ? tile.key === "blunder"
                      ? "border-[#fb6170] bg-[#fb6170]/12 shadow-md shadow-rose-950/50"
                      : "border-[#c8ff00]/65 bg-[#c8ff00]/10"
                    : "border-slate-800 bg-[#131a26] hover:border-slate-600"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${tile.badgeBg} ${tile.badgeText}`}
                  >
                    {tile.isFlame ? (
                      <Flame className="h-3.5 w-3.5" />
                    ) : tile.key === "missed_win" ? (
                      <Zap className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      tile.symbol
                    )}
                  </span>
                  <span className="truncate text-xs font-semibold text-slate-200">{tile.title}</span>
                </div>
                <span className={`font-display text-sm font-extrabold tabular-nums ${tile.colorClass}`}>
                  {tile.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Breakdown Detail Card (defaults to "3 Blunders") */}
      <section
        ref={detailRef}
        className="rounded-3xl border border-slate-800 bg-[#101622] p-5 sm:p-6 shadow-xl"
      >
        <div className="space-y-1">
          <h2 className="font-display text-xl font-extrabold text-white">{detailTitle}</h2>
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">{detailTagline}</p>
        </div>

        <div className="mt-4 divide-y divide-slate-800/80">
          {filteredMoves.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">
              No questions recorded in this category on this paper.
            </div>
          ) : (
            filteredMoves.slice(0, 12).map((m) => {
              const meta = BADGE_META[m.badge];
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => jumpToMove(m.orderIndex)}
                  className="flex w-full items-start gap-3.5 py-4 text-left transition hover:bg-white/[0.025] rounded-xl px-1.5 -mx-1.5"
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${meta.bg} ${meta.text}`}
                  >
                    {m.badge === "missed_win" ? <Zap className="h-4 w-4 fill-current" /> : meta.symbol}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-sm font-bold text-white sm:text-[15px]">
                        Q{m.qNum} · {m.chapter}
                      </span>
                      <span className="shrink-0 font-mono text-sm font-semibold text-slate-300">
                        {m.marksDelta > 0 ? `+${m.marksDelta}` : m.marksDelta === 0 ? "0" : `−${Math.abs(m.marksDelta)}`}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400 sm:text-[13px]">{m.note}</p>
                  </div>
                </button>
              );
            })
          )}
          {filteredMoves.length > 12 && (
            <div className="pt-3 text-center text-xs text-slate-500">
              Showing first 12 of {filteredMoves.length} questions. Tap any bar on the timeline to jump directly.
            </div>
          )}
        </div>
      </section>

      {/* What each badge means */}
      <section className="space-y-4 pt-2">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
          What each badge means
        </h2>

        <div className="space-y-5">
          {badgeOrderForLegend.map((bKey) => {
            const meta = BADGE_META[bKey];
            return (
              <div key={bKey} className="flex items-start gap-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${meta.bg} ${meta.text}`}
                >
                  {bKey === "missed_win" ? <Zap className="h-4 w-4 fill-current" /> : meta.symbol}
                </div>
                <div className="space-y-1">
                  <div className="text-base font-bold text-white">{meta.label}</div>
                  <p className="text-sm leading-relaxed text-slate-400">{meta.meaning}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Execution Rating rubric */}
      <section ref={rubricRef} id="how-it-works" className="space-y-4 pt-2">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Execution Rating
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Every question gets points for how it was played. The rating is their average, out of
            100.
          </p>
        </div>

        <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800 bg-[#101622] px-4 py-1">
          {[...badgeOrderForLegend, "other_wrong" as BadgeType].map((bKey) => {
            const meta = BADGE_META[bKey];
            return (
              <div key={bKey} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold ${meta.bg} ${meta.text}`}
                  >
                    {bKey === "missed_win" ? <Zap className="h-3.5 w-3.5 fill-current" /> : meta.symbol}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">{meta.label}</span>
                </div>
                <span className="font-mono text-sm font-bold text-white">{meta.points}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="space-y-3 pt-2">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
          Questions students ask
        </h2>

        <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-[#0f1520]">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-white">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      open ? "rotate-180 text-[#c8ff00]" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="px-4 pb-4 text-sm leading-relaxed text-slate-400">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom quick-jump pills */}
      <section className="flex flex-wrap gap-2.5 pt-1">
        {(
          [
            { route: "pyq-papers" as RouteId, label: "PYQ papers" },
            { route: "test-series" as RouteId, label: "Test Series" },
            { route: "self-test-analysis" as RouteId, label: "Test IQ" },
            { route: "mistakes-journal" as RouteId, label: "Mistakes Journal" },
          ]
        ).map((link) => (
          <button
            key={link.route}
            type="button"
            onClick={() => onNavigate?.(link.route)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#101622] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#c8ff00]/60 hover:text-[#c8ff00]"
          >
            {link.label}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ))}
      </section>
    </div>
  );
};
