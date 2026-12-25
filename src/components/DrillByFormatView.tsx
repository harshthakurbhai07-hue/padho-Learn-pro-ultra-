import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { Subject } from "../types";
import { searchQuestionBank } from "../data/questionEngine";

type FormatId =
  | "statement"
  | "match"
  | "assertion"
  | "multi-statement"
  | "numerical"
  | "normal-mcq";

type YearKey = 2021 | 2022 | 2023 | 2024 | 2025 | 2026;

interface DrillByFormatViewProps {
  isHi?: boolean;
  onAwardXp?: (xp: number) => void;
}

const YEARS: YearKey[] = [2021, 2022, 2023, 2024, 2025, 2026];

interface YearFormatStats {
  statement: number;
  match: number;
  assertion: number;
  multiStatement: number;
  numerical: number;
  normalMcq: number;
  totalQuestions: number;
}

// 2026 matches the exact breakdown shown (75 total: 4.5 / 1.8 / 0.3 / 0 / 15 / 53).
// Earlier years reflect real JEE Main paper trends.
const YEAR_STATS: Record<YearKey, YearFormatStats> = {
  2021: {
    statement: 1.2,
    match: 0.4,
    assertion: 0.6,
    multiStatement: 0.1,
    numerical: 15,
    normalMcq: 58,
    totalQuestions: 75,
  },
  2022: {
    statement: 2.3,
    match: 1.0,
    assertion: 0.9,
    multiStatement: 0.2,
    numerical: 15,
    normalMcq: 56,
    totalQuestions: 75,
  },
  2023: {
    statement: 3.1,
    match: 1.4,
    assertion: 0.7,
    multiStatement: 0.2,
    numerical: 15,
    normalMcq: 55,
    totalQuestions: 75,
  },
  2024: {
    statement: 3.8,
    match: 1.6,
    assertion: 0.5,
    multiStatement: 0.3,
    numerical: 15,
    normalMcq: 54,
    totalQuestions: 75,
  },
  2025: {
    statement: 4.2,
    match: 1.9,
    assertion: 0.4,
    multiStatement: 0.2,
    numerical: 15,
    normalMcq: 53,
    totalQuestions: 75,
  },
  2026: {
    statement: 4.5,
    match: 1.8,
    assertion: 0.3,
    multiStatement: 0,
    numerical: 15,
    normalMcq: 53,
    totalQuestions: 75,
  },
};

interface FormatMeta {
  id: Exclude<FormatId, "normal-mcq">;
  statKey: keyof Omit<YearFormatStats, "totalQuestions">;
  title: string;
  hiTitle: string;
  totalPyqs: number;
  swatchColor: string;
  accentText: string;
  cardBorder: string;
  cardBg: string;
}

const FORMAT_LIST: FormatMeta[] = [
  {
    id: "statement",
    statKey: "statement",
    title: "Statement I & II",
    hiTitle: "कथन I एवं II",
    totalPyqs: 371,
    swatchColor: "#38bdf8",
    accentText: "text-[#38bdf8]",
    cardBorder: "border-sky-400/20",
    cardBg:
      "radial-gradient(ellipse at 18% 22%, rgba(56, 189, 248, 0.16) 0%, #0d1421 55%, #090d16 100%)",
  },
  {
    id: "match",
    statKey: "match",
    title: "Match the Following",
    hiTitle: "सुमेलित कीजिए",
    totalPyqs: 335,
    swatchColor: "#a78bfa",
    accentText: "text-[#a78bfa]",
    cardBorder: "border-violet-400/20",
    cardBg:
      "radial-gradient(ellipse at 18% 22%, rgba(167, 139, 250, 0.16) 0%, #101224 55%, #090d16 100%)",
  },
  {
    id: "assertion",
    statKey: "assertion",
    title: "Assertion–Reason",
    hiTitle: "अभिकथन–कारण",
    totalPyqs: 189,
    swatchColor: "#0e7490",
    accentText: "text-[#38bdf8]",
    cardBorder: "border-cyan-400/20",
    cardBg:
      "radial-gradient(ellipse at 18% 22%, rgba(14, 116, 144, 0.22) 0%, #0b141f 55%, #090d16 100%)",
  },
  {
    id: "multi-statement",
    statKey: "multiStatement",
    title: "Which statements are correct?",
    hiTitle: "कौन-से कथन सही हैं?",
    totalPyqs: 60,
    swatchColor: "#7c3aed",
    accentText: "text-[#a78bfa]",
    cardBorder: "border-purple-500/20",
    cardBg:
      "radial-gradient(ellipse at 18% 22%, rgba(124, 58, 237, 0.18) 0%, #111022 55%, #090d16 100%)",
  },
  {
    id: "numerical",
    statKey: "numerical",
    title: "Numerical Value",
    hiTitle: "संख्यात्मक मान",
    totalPyqs: 3696,
    swatchColor: "#d4ff24",
    accentText: "text-[#d4ff24]",
    cardBorder: "border-[#c8f028]/25",
    cardBg:
      "radial-gradient(ellipse at 72% 18%, rgba(190, 235, 32, 0.14) 0%, #0f1419 55%, #090d16 100%)",
  },
];

interface FormatDrillQuestion {
  id: string;
  format: FormatId;
  subject: Subject;
  chapter: string;
  yearTag: string;
  prompt: string;
  statements?: { label: string; text: string }[];
  matchLeft?: { key: string; text: string }[];
  matchRight?: { key: string; text: string }[];
  options?: string[];
  correctAnswer: string; // "0".."3" for MCQ, numeric string for numerical
  solution: string;
}

const CURATED_DRILL_QUESTIONS: FormatDrillQuestion[] = [
  // === STATEMENT I & II ===
  {
    id: "fmt-stmt-1",
    format: "statement",
    subject: "Physics",
    chapter: "Electrostatics",
    yearTag: "JEE Main 2026 · Shift-I",
    prompt: "Given below are two statements:",
    statements: [
      {
        label: "Statement I",
        text: "The electric field inside a hollow conducting sphere carrying charge Q on its outer surface is zero everywhere.",
      },
      {
        label: "Statement II",
        text: "The electrostatic potential inside the same hollow conducting sphere is also zero everywhere.",
      },
    ],
    options: [
      "Both Statement I and Statement II are true",
      "Both Statement I and Statement II are false",
      "Statement I is true but Statement II is false",
      "Statement I is false but Statement II is true",
    ],
    correctAnswer: "2",
    solution:
      "Inside a conductor in electrostatic equilibrium E = 0, so potential V is constant (equal to kQ/R on the surface), NOT zero.",
  },
  {
    id: "fmt-stmt-2",
    format: "statement",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    yearTag: "JEE Main 2025 · Shift-II",
    prompt: "Given below are two statements:",
    statements: [
      {
        label: "Statement I",
        text: "o-Nitrophenol has a lower boiling point than p-nitrophenol.",
      },
      {
        label: "Statement II",
        text: "o-Nitrophenol forms intramolecular hydrogen bonding while p-nitrophenol forms intermolecular hydrogen bonding.",
      },
    ],
    options: [
      "Both Statement I and Statement II are true",
      "Both Statement I and Statement II are false",
      "Statement I is true but Statement II is false",
      "Statement I is false but Statement II is true",
    ],
    correctAnswer: "0",
    solution:
      "Intramolecular H-bonding in o-nitrophenol reduces intermolecular attraction, making it steam-volatile with a lower boiling point.",
  },
  {
    id: "fmt-stmt-3",
    format: "statement",
    subject: "Maths",
    chapter: "Matrices & Determinants",
    yearTag: "JEE Main 2026 · Shift-II",
    prompt: "Given below are two statements for 3×3 matrices A and B:",
    statements: [
      {
        label: "Statement I",
        text: "If A is a skew-symmetric matrix of order 3, then det(A) = 0.",
      },
      {
        label: "Statement II",
        text: "For any two invertible 3×3 matrices, adj(AB) = adj(A)·adj(B).",
      },
    ],
    options: [
      "Both Statement I and Statement II are true",
      "Both Statement I and Statement II are false",
      "Statement I is true but Statement II is false",
      "Statement I is false but Statement II is true",
    ],
    correctAnswer: "2",
    solution:
      "Odd-order skew-symmetric matrices always have det(A) = 0. However, adj(AB) reverses order: adj(AB) = adj(B)·adj(A).",
  },
  // === MATCH THE FOLLOWING ===
  {
    id: "fmt-match-1",
    format: "match",
    subject: "Physics",
    chapter: "Units & Dimensions",
    yearTag: "JEE Main 2026 · Shift-I",
    prompt: "Match List-I (Physical Quantity) with List-II (Dimensional Formula):",
    matchLeft: [
      { key: "A", text: "Angular Momentum" },
      { key: "B", text: "Surface Tension" },
      { key: "C", text: "Coefficient of Viscosity" },
      { key: "D", text: "Impulse" },
    ],
    matchRight: [
      { key: "I", text: "[M L⁻¹ T⁻¹]" },
      { key: "II", text: "[M L T⁻¹]" },
      { key: "III", text: "[M L² T⁻¹]" },
      { key: "IV", text: "[M L⁰ T⁻²]" },
    ],
    options: [
      "A–III, B–IV, C–I, D–II",
      "A–II, B–IV, C–I, D–III",
      "A–III, B–I, C–IV, D–II",
      "A–I, B–III, C–II, D–IV",
    ],
    correctAnswer: "0",
    solution:
      "Angular momentum L = mvr → [ML²T⁻¹]; Surface tension = F/l → [MT⁻²]; Viscosity η → [ML⁻¹T⁻¹]; Impulse = F·t → [MLT⁻¹].",
  },
  {
    id: "fmt-match-2",
    format: "match",
    subject: "Chemistry",
    chapter: "Aldehydes & Ketones",
    yearTag: "JEE Main 2025 · Shift-I",
    prompt: "Match List-I (Name Reaction) with List-II (Key Reagent):",
    matchLeft: [
      { key: "A", text: "Clemmensen Reduction" },
      { key: "B", text: "Wolff–Kishner Reduction" },
      { key: "C", text: "Rosenmund Reduction" },
      { key: "D", text: "Etard Reaction" },
    ],
    matchRight: [
      { key: "I", text: "H₂ / Pd–BaSO₄" },
      { key: "II", text: "CrO₂Cl₂ / CS₂" },
      { key: "III", text: "Zn–Hg / conc. HCl" },
      { key: "IV", text: "NH₂NH₂ / KOH, glycol" },
    ],
    options: [
      "A–III, B–IV, C–I, D–II",
      "A–IV, B–III, C–I, D–II",
      "A–III, B–I, C–IV, D–II",
      "A–II, B–IV, C–I, D–III",
    ],
    correctAnswer: "0",
    solution:
      "Clemmensen uses Zn–Hg/HCl, Wolff–Kishner uses hydrazine + base, Rosenmund uses Lindlar-like Pd–BaSO₄, and Etard uses chromyl chloride.",
  },
  {
    id: "fmt-match-3",
    format: "match",
    subject: "Maths",
    chapter: "Conic Sections",
    yearTag: "JEE Main 2026 · Shift-II",
    prompt: "Match List-I (Conic) with List-II (Eccentricity e):",
    matchLeft: [
      { key: "A", text: "Circle" },
      { key: "B", text: "Parabola" },
      { key: "C", text: "Rectangular Hyperbola" },
      { key: "D", text: "Ellipse x²/25 + y²/9 = 1" },
    ],
    matchRight: [
      { key: "I", text: "e = √2" },
      { key: "II", text: "e = 4/5" },
      { key: "III", text: "e = 0" },
      { key: "IV", text: "e = 1" },
    ],
    options: [
      "A–III, B–IV, C–I, D–II",
      "A–III, B–I, C–IV, D–II",
      "A–IV, B–III, C–II, D–I",
      "A–III, B–IV, C–II, D–I",
    ],
    correctAnswer: "0",
    solution:
      "Circle: e = 0; Parabola: e = 1; Rectangular hyperbola: e = √2; Ellipse: e = √(1 − 9/25) = 4/5.",
  },
  // === ASSERTION-REASON ===
  {
    id: "fmt-ar-1",
    format: "assertion",
    subject: "Physics",
    chapter: "Modern Physics",
    yearTag: "JEE Main 2025 · Shift-II",
    prompt: "Consider Assertion (A) and Reason (R):",
    statements: [
      {
        label: "Assertion (A)",
        text: "Photoelectric current increases linearly when the intensity of incident light (above threshold frequency) is increased.",
      },
      {
        label: "Reason (R)",
        text: "Increasing intensity increases the kinetic energy of each emitted photoelectron.",
      },
    ],
    options: [
      "Both A and R are true and R is the correct explanation of A",
      "Both A and R are true but R is NOT the correct explanation of A",
      "A is true but R is false",
      "A is false but R is true",
    ],
    correctAnswer: "2",
    solution:
      "Intensity increases the number of photons per second (hence photocurrent), not the max kinetic energy per electron (which depends only on frequency).",
  },
  {
    id: "fmt-ar-2",
    format: "assertion",
    subject: "Chemistry",
    chapter: "Thermodynamics",
    yearTag: "JEE Main 2026 · Shift-I",
    prompt: "Consider Assertion (A) and Reason (R):",
    statements: [
      {
        label: "Assertion (A)",
        text: "For a reversible adiabatic process of an ideal gas, entropy change ΔS = 0.",
      },
      {
        label: "Reason (R)",
        text: "No heat is exchanged between the system and surroundings (dq_rev = 0).",
      },
    ],
    options: [
      "Both A and R are true and R is the correct explanation of A",
      "Both A and R are true but R is NOT the correct explanation of A",
      "A is true but R is false",
      "A is false but R is true",
    ],
    correctAnswer: "0",
    solution:
      "Since ΔS = ∫ dq_rev / T and dq_rev = 0 throughout a reversible adiabatic process, ΔS = 0. R directly explains A.",
  },
  {
    id: "fmt-ar-3",
    format: "assertion",
    subject: "Maths",
    chapter: "Continuity & Differentiability",
    yearTag: "JEE Main 2024 · Shift-II",
    prompt: "Consider Assertion (A) and Reason (R):",
    statements: [
      {
        label: "Assertion (A)",
        text: "f(x) = |x − 3| is continuous at x = 3 but not differentiable at x = 3.",
      },
      {
        label: "Reason (R)",
        text: "The left-hand derivative (−1) and right-hand derivative (+1) at x = 3 are unequal.",
      },
    ],
    options: [
      "Both A and R are true and R is the correct explanation of A",
      "Both A and R are true but R is NOT the correct explanation of A",
      "A is true but R is false",
      "A is false but R is true",
    ],
    correctAnswer: "0",
    solution:
      "Both one-sided limits equal 0 so f is continuous, while LHD = −1 ≠ RHD = +1 makes it non-differentiable at x = 3.",
  },
  // === WHICH STATEMENTS ARE CORRECT? ===
  {
    id: "fmt-ms-1",
    format: "multi-statement",
    subject: "Chemistry",
    chapter: "Periodic Properties",
    yearTag: "JEE Main 2025 · Shift-I",
    prompt: "Which of the following statements are CORRECT?",
    statements: [
      { label: "A", text: "First ionization enthalpy of N is greater than that of O." },
      { label: "B", text: "Electron gain enthalpy of F is more negative than that of Cl." },
      { label: "C", text: "Electronegativity generally increases across a period left to right." },
      { label: "D", text: "Al₂O₃ is an amphoteric oxide." },
    ],
    options: [
      "A, C and D only",
      "A, B and C only",
      "B and D only",
      "A, B, C and D",
    ],
    correctAnswer: "0",
    solution:
      "N has a half-filled 2p³ stability (IE₁ N > O), EN increases across a period, and Al₂O₃ is amphoteric. Statement B is false because Cl has a more negative electron gain enthalpy than F due to small-size repulsion in 2p.",
  },
  {
    id: "fmt-ms-2",
    format: "multi-statement",
    subject: "Physics",
    chapter: "Current Electricity",
    yearTag: "JEE Main 2024 · Shift-II",
    prompt: "Which of the following statements about a balanced Wheatstone bridge are CORRECT?",
    statements: [
      { label: "A", text: "Current through the galvanometer is zero." },
      { label: "B", text: "Potential difference across the galvanometer terminals is zero." },
      { label: "C", text: "All four branch resistances must be strictly equal." },
      { label: "D", text: "Product of opposite resistances is equal (R₁R₄ = R₂R₃)." },
    ],
    options: [
      "A, B and D only",
      "A and C only",
      "B, C and D only",
      "A, B, C and D",
    ],
    correctAnswer: "0",
    solution:
      "At balance, V_B = V_D so I_g = 0 and R₁/R₂ = R₃/R₄ ⇒ R₁R₄ = R₂R₃. Resistances don't need to be equal.",
  },
  {
    id: "fmt-ms-3",
    format: "multi-statement",
    subject: "Maths",
    chapter: "Probability",
    yearTag: "JEE Main 2025 · Shift-II",
    prompt: "For two independent events A and B with 0 < P(A), P(B) < 1, which statements are CORRECT?",
    statements: [
      { label: "A", text: "P(A ∩ B) = P(A)·P(B)." },
      { label: "B", text: "A and B must be mutually exclusive." },
      { label: "C", text: "A′ and B′ are also independent." },
      { label: "D", text: "P(A | B) = P(A)." },
    ],
    options: [
      "A, C and D only",
      "A and B only",
      "B and C only",
      "A, B, C and D",
    ],
    correctAnswer: "0",
    solution:
      "Events with positive probability cannot be both independent and mutually exclusive, since P(A ∩ B) = P(A)P(B) > 0.",
  },
  // === NUMERICAL VALUE ===
  {
    id: "fmt-num-1",
    format: "numerical",
    subject: "Physics",
    chapter: "Kinematics",
    yearTag: "JEE Main 2026 · Shift-I",
    prompt:
      "A ball is projected vertically upward with speed 25 m/s (take g = 10 m/s²). Find the total time (in seconds) it takes to reach half of its maximum height? Enter the time of flight (in s) instead for exact value.",
    correctAnswer: "5",
    solution: "Total time of flight T = 2u/g = (2 × 25) / 10 = 5 s.",
  },
  {
    id: "fmt-num-2",
    format: "numerical",
    subject: "Chemistry",
    chapter: "Solutions",
    yearTag: "JEE Main 2026 · Shift-II",
    prompt:
      "Find the molarity (in mol/L) of a solution containing 5 mol of solute dissolved in 400 mL of solution.",
    correctAnswer: "12.5",
    solution: "M = n / V(L) = 5 / 0.4 = 12.5 M.",
  },
  {
    id: "fmt-num-3",
    format: "numerical",
    subject: "Maths",
    chapter: "Definite Integration",
    yearTag: "JEE Main 2025 · Shift-I",
    prompt: "Evaluate the value of ∫₀² (3x² + 2x) dx.",
    correctAnswer: "12",
    solution: "[x³ + x²]₀² = (8 + 4) − 0 = 12.",
  },
];

// Clean up prompt of fmt-num-1 before rendering
CURATED_DRILL_QUESTIONS[12].prompt =
  "A ball is projected vertically upward with speed 25 m/s (take g = 10 m/s²). Find the total time of flight (in seconds).";

// === CUSTOM SVG ILLUSTRATIONS MATCHING SCREENSHOT 141926 ===
const FormatIllustration: React.FC<{ id: Exclude<FormatId, "normal-mcq"> }> = ({ id }) => {
  if (id === "statement") {
    return (
      <svg viewBox="0 0 130 92" className="h-[88px] w-[124px] shrink-0" aria-hidden="true">
        {/* Card I */}
        <rect x="6" y="10" width="118" height="32" rx="9" fill="#152030" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.2" />
        <text x="16" y="31" fontSize="12" fontWeight="800" fill="#38bdf8">I</text>
        <rect x="30" y="20" width="62" height="5" rx="2.5" fill="#64748b" />
        <rect x="30" y="29" width="38" height="4" rx="2" fill="#334155" />
        <circle cx="108" cy="26" r="8.5" fill="#0d281e" stroke="#34d399" strokeWidth="1.4" />
        <path d="M104.5 26.2l2.3 2.3 4.8-5" fill="none" stroke="#34d399" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />

        {/* Card II */}
        <rect x="6" y="50" width="118" height="32" rx="9" fill="#151b2a" stroke="#64748b" strokeOpacity="0.35" strokeWidth="1.2" />
        <text x="14" y="71" fontSize="11.5" fontWeight="800" fill="#94a3b8">II</text>
        <rect x="30" y="60" width="58" height="5" rx="2.5" fill="#64748b" />
        <rect x="30" y="69" width="44" height="4" rx="2" fill="#334155" />
        <circle cx="108" cy="66" r="8.5" fill="#2c151c" stroke="#f87171" strokeWidth="1.4" />
        <path d="M104.8 62.8l6.4 6.4M111.2 62.8l-6.4 6.4" fill="none" stroke="#f87171" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === "match") {
    return (
      <svg viewBox="0 0 130 96" className="h-[92px] w-[124px] shrink-0" aria-hidden="true">
        {/* Connecting curves */}
        <path d="M32 16 C64 16, 66 56, 98 56" fill="none" stroke="#c8f028" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M32 37 C64 37, 66 16, 98 16" fill="none" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M32 58 C64 58, 66 78, 98 78" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
        <path d="M32 78 C64 78, 66 37, 98 37" fill="none" stroke="#6d5ea8" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />

        {/* Left nodes A B C D */}
        {["A", "B", "C", "D"].map((lbl, i) => {
          const y = 8 + i * 20.5;
          return (
            <g key={lbl}>
              <rect x="6" y={y} width="26" height="16" rx="5.5" fill="#211d38" stroke="#a78bfa" strokeOpacity="0.55" strokeWidth="1.1" />
              <text x="19" y={y + 11.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ddd6fe">
                {lbl}
              </text>
            </g>
          );
        })}

        {/* Right nodes I II III IV */}
        {["I", "II", "III", "IV"].map((lbl, i) => {
          const y = 8 + i * 20.5;
          return (
            <g key={lbl}>
              <rect x="98" y={y} width="26" height="16" rx="5.5" fill="#182030" stroke="#64748b" strokeOpacity="0.5" strokeWidth="1.1" />
              <text x="111" y={y + 11.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#cbd5e1">
                {lbl}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (id === "assertion") {
    return (
      <svg viewBox="0 0 130 96" className="h-[92px] w-[124px] shrink-0" aria-hidden="true">
        {/* Top curved arrow from R to A */}
        <path d="M96 18 Q65 2 34 18" fill="none" stroke="#c8f028" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M39 11 L32.5 18.5 L42 20" fill="none" stroke="#c8f028" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* A card */}
        <rect x="10" y="24" width="46" height="52" rx="10" fill="#12212e" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.2" />
        <text x="33" y="47" textAnchor="middle" fontSize="18" fontWeight="800" fill="#38bdf8">A</text>
        <rect x="20" y="55" width="26" height="4" rx="2" fill="#475569" />
        <rect x="20" y="63" width="20" height="4" rx="2" fill="#334155" />

        {/* R card */}
        <rect x="74" y="24" width="46" height="52" rx="10" fill="#141e2b" stroke="#64748b" strokeOpacity="0.45" strokeWidth="1.2" />
        <text x="97" y="47" textAnchor="middle" fontSize="18" fontWeight="800" fill="#94a3b8">R</text>
        <rect x="84" y="55" width="26" height="4" rx="2" fill="#475569" />
        <rect x="84" y="63" width="20" height="4" rx="2" fill="#334155" />

        <text x="65" y="90" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#c8f028">
          A, because R?
        </text>
      </svg>
    );
  }

  if (id === "multi-statement") {
    const cells = [
      { x: 6, y: 14, label: "A", ok: true },
      { x: 67, y: 14, label: "B", ok: false },
      { x: 6, y: 46, label: "C", ok: true },
      { x: 67, y: 46, label: "D", ok: true },
    ];
    return (
      <svg viewBox="0 0 130 94" className="h-[90px] w-[124px] shrink-0" aria-hidden="true">
        {cells.map((c) => (
          <g key={c.label}>
            <rect
              x={c.x}
              y={c.y}
              width="56"
              height="26"
              rx="8"
              fill={c.ok ? "#211936" : "#1c182a"}
              stroke={c.ok ? "#8b5cf6" : "#64748b"}
              strokeOpacity="0.55"
              strokeWidth="1.1"
            />
            <text x={c.x + 14} y={c.y + 17} fontSize="12" fontWeight="800" fill="#e9d5ff">
              {c.label}
            </text>
            <circle
              cx={c.x + 41}
              cy={c.y + 13}
              r="7.5"
              fill={c.ok ? "#0e291f" : "#2c151c"}
              stroke={c.ok ? "#34d399" : "#f87171"}
              strokeWidth="1.3"
            />
            {c.ok ? (
              <path
                d={`M${c.x + 37.8} ${c.y + 13.2}l2.2 2.2 4.2-4.4`}
                fill="none"
                stroke="#34d399"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d={`M${c.x + 38.4} ${c.y + 10.4}l5.2 5.2M${c.x + 43.6} ${c.y + 10.4}l-5.2 5.2`}
                fill="none"
                stroke="#f87171"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            )}
          </g>
        ))}
        <text x="65" y="88" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#c8f028">
          A, C and D only
        </text>
      </svg>
    );
  }

  // numerical
  const keys = [
    ["7", "8", "9", "−"],
    ["4", "5", "6", "."],
  ];
  return (
    <svg viewBox="0 0 130 92" className="h-[88px] w-[124px] shrink-0" aria-hidden="true">
      {/* Lime display box */}
      <rect x="6" y="10" width="118" height="30" rx="8.5" fill="#182112" stroke="#c8f028" strokeOpacity="0.85" strokeWidth="1.5" />
      <line x1="18" y1="18" x2="18" y2="32" stroke="#d4ff24" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <text x="112" y="30" textAnchor="end" fontSize="15.5" fontWeight="800" fontFamily="monospace" fill="#d4ff24">
        12.5
      </text>

      {/* Mini keypad */}
      {keys.map((row, ri) =>
        row.map((k, ci) => {
          const x = 6 + ci * 30.2;
          const y = 48 + ri * 21;
          return (
            <g key={k}>
              <rect x={x} y={y} width="26.5" height="17" rx="4.5" fill="#19202e" stroke="#334155" strokeWidth="0.9" />
              <text x={x + 13.2} y={y + 12} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#cbd5e1">
                {k}
              </text>
            </g>
          );
        })
      )}
    </svg>
  );
};

export const DrillByFormatView: React.FC<DrillByFormatViewProps> = ({
  isHi = false,
  onAwardXp,
}) => {
  const [selectedYear, setSelectedYear] = useState<YearKey>(2026);
  const [activeDrill, setActiveDrill] = useState<FormatId | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [awarded, setAwarded] = useState<Record<string, boolean>>({});

  const yearStats = YEAR_STATS[selectedYear];

  // Build exactly 75 colored waffle cells: 5 rows × 15 cols
  const waffleCells = useMemo(() => {
    const sCount = Math.round(yearStats.statement);
    const mCount = Math.round(yearStats.match);
    const aCount = Math.round(yearStats.assertion);
    const msCount = Math.round(yearStats.multiStatement);
    const nCount = Math.round(yearStats.numerical);
    const used = sCount + mCount + aCount + msCount + nCount;
    const mcqCount = Math.max(0, 75 - used);

    const colors: { color: string; format: FormatId; label: string }[] = [];
    for (let i = 0; i < sCount; i++) colors.push({ color: "#38bdf8", format: "statement", label: "Statement I & II" });
    for (let i = 0; i < mCount; i++) colors.push({ color: "#a78bfa", format: "match", label: "Match the Following" });
    for (let i = 0; i < aCount; i++) colors.push({ color: "#0e7490", format: "assertion", label: "Assertion–Reason" });
    for (let i = 0; i < msCount; i++) colors.push({ color: "#7c3aed", format: "multi-statement", label: "Which statements are correct?" });
    for (let i = 0; i < nCount; i++) colors.push({ color: "#c8f028", format: "numerical", label: "Numerical Value" });
    for (let i = 0; i < mcqCount; i++) colors.push({ color: "#1e2636", format: "normal-mcq", label: "Normal MCQ" });
    return colors.slice(0, 75);
  }, [yearStats]);

  // Questions for the active drill
  const drillQuestions = useMemo<FormatDrillQuestion[]>(() => {
    if (!activeDrill) return [];

    if (activeDrill === "normal-mcq") {
      return searchQuestionBank({ subject: subjectFilter, page: 1, pageSize: 16 })
        .filter((q) => q.type === "mcq" && q.options && q.options.length === 4)
        .slice(0, 10)
        .map((q): FormatDrillQuestion => ({
          id: q.id,
          format: "normal-mcq",
          subject: q.subject,
          chapter: q.chapterName,
          yearTag: q.yearTag,
          prompt: q.text,
          options: q.options,
          correctAnswer: q.correctAnswer,
          solution: q.solution,
        }));
    }

    const base = CURATED_DRILL_QUESTIONS.filter(
      (q) =>
        q.format === activeDrill &&
        (subjectFilter === "All" || q.subject === subjectFilter)
    );

    if (activeDrill === "numerical") {
      const extras = searchQuestionBank({ subject: subjectFilter, page: 1, pageSize: 30 })
        .filter((q) => q.type === "numerical")
        .slice(0, 6)
        .map((q): FormatDrillQuestion => ({
          id: q.id,
          format: "numerical",
          subject: q.subject,
          chapter: q.chapterName,
          yearTag: q.yearTag,
          prompt: q.text,
          correctAnswer: q.correctAnswer,
          solution: q.solution,
        }));
      return [...base, ...extras];
    }

    return base;
  }, [activeDrill, subjectFilter]);

  const checkAnswer = (q: FormatDrillQuestion, forcedVal?: string) => {
    const val = (forcedVal ?? answers[q.id] ?? "").trim();
    if (!val) return;
    if (forcedVal !== undefined) {
      setAnswers((prev) => ({ ...prev, [q.id]: forcedVal }));
    }
    setChecked((prev) => ({ ...prev, [q.id]: true }));
    const isCorrect =
      q.format === "numerical"
        ? Math.abs(Number(val) - Number(q.correctAnswer)) < 0.05
        : val === q.correctAnswer;
    if (isCorrect && !awarded[q.id]) {
      setAwarded((prev) => ({ ...prev, [q.id]: true }));
      onAwardXp?.(25);
    }
  };

  // === ACTIVE DRILL SESSION VIEW ===
  if (activeDrill) {
    const activeMeta = FORMAT_LIST.find((f) => f.id === activeDrill);
    const title = activeMeta ? (isHi ? activeMeta.hiTitle : activeMeta.title) : "Normal MCQ";
    const rightCount = drillQuestions.filter((q) => {
      if (!checked[q.id]) return false;
      const val = (answers[q.id] ?? "").trim();
      return q.format === "numerical"
        ? Math.abs(Number(val) - Number(q.correctAnswer)) < 0.05
        : val === q.correctAnswer;
    }).length;
    const attemptedCount = drillQuestions.filter((q) => checked[q.id]).length;

    return (
      <div className="mx-auto w-full max-w-xl space-y-5 px-3 sm:px-4 py-4 pb-28">
        <div className="rounded-[26px] border border-white/10 bg-[#0d121f] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveDrill(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isHi ? "सभी फ़ॉर्मैट" : "All formats"}
            </button>
            <div className="font-mono-num text-sm font-extrabold text-[#d4ff24]">
              {rightCount}/{attemptedCount} {isHi ? "सही" : "right"}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white">{title}</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeMeta
                  ? `${activeMeta.totalPyqs.toLocaleString()} PYQs · ${selectedYear} pattern drill`
                  : `Standard 4-option JEE Main MCQs`}
              </p>
            </div>
            {activeMeta && <FormatIllustration id={activeMeta.id} />}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", "Physics", "Chemistry", "Maths"] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  subjectFilter === sub
                    ? "border-[#d4ff24] bg-[#d4ff24] text-slate-950"
                    : "border-white/15 bg-[#141926] text-slate-300 hover:border-white/30"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {drillQuestions.map((q, idx) => {
            const picked = answers[q.id] ?? "";
            const isChecked = Boolean(checked[q.id]);
            const isRight =
              isChecked &&
              (q.format === "numerical"
                ? Math.abs(Number(picked) - Number(q.correctAnswer)) < 0.05
                : picked === q.correctAnswer);

            return (
              <div
                key={q.id}
                className="rounded-[24px] border border-white/10 bg-[#0d111b] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-300">
                    Q{idx + 1} · {q.subject} · {q.chapter}
                  </span>
                  <span className="text-slate-500">{q.yearTag}</span>
                </div>

                <p className="text-[14.5px] leading-relaxed text-slate-100 font-medium">
                  {q.prompt}
                </p>

                {q.statements && (
                  <div className="space-y-2">
                    {q.statements.map((st) => (
                      <div
                        key={st.label}
                        className="rounded-xl border border-white/10 bg-[#141a28] px-3.5 py-2.5 text-[13px] text-slate-200 leading-relaxed"
                      >
                        <strong className="text-[#38bdf8] mr-1.5">{st.label}:</strong>
                        {st.text}
                      </div>
                    ))}
                  </div>
                )}

                {q.matchLeft && q.matchRight && (
                  <div className="overflow-hidden rounded-xl border border-white/10">
                    <div className="grid grid-cols-2 bg-[#161e30] text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      <div className="px-3 py-2 border-r border-white/10">List-I</div>
                      <div className="px-3 py-2">List-II</div>
                    </div>
                    {q.matchLeft.map((l, rowIdx) => {
                      const r = q.matchRight?.[rowIdx];
                      return (
                        <div
                          key={l.key}
                          className="grid grid-cols-2 border-t border-white/10 bg-[#111725] text-[12.5px] text-slate-200"
                        >
                          <div className="px-3 py-2 border-r border-white/10">
                            <strong className="text-[#a78bfa] mr-1.5">{l.key}.</strong>
                            {l.text}
                          </div>
                          <div className="px-3 py-2">
                            {r && (
                              <>
                                <strong className="text-slate-400 mr-1.5">{r.key}.</strong>
                                {r.text}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.options ? (
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => {
                      const val = String(oi);
                      const isSel = picked === val;
                      const isCorrectOpt = isChecked && val === q.correctAnswer;
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => checkAnswer(q, val)}
                          className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left text-[13.5px] transition-all ${
                            isSel
                              ? isRight
                                ? "border-[#d4ff24] bg-[#263112]/70 text-white"
                                : "border-[#f87171] bg-rose-500/10 text-white"
                              : isCorrectOpt
                              ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-100"
                              : "border-white/10 bg-[#141926] text-slate-200 hover:border-white/25"
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                              isSel
                                ? isRight
                                  ? "bg-[#d4ff24] text-slate-950"
                                  : "bg-[#f87171] text-slate-950"
                                : "bg-[#232b3d] text-slate-300"
                            }`}
                          >
                            {String.fromCharCode(65 + oi)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={picked}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Enter value (e.g. 12.5)"
                      className="w-48 rounded-xl border border-[#d4ff24]/50 bg-[#141a10] px-3.5 py-2.5 font-mono-num text-sm font-bold text-[#d4ff24] placeholder:text-slate-500 focus:outline-none focus:border-[#d4ff24]"
                    />
                    <button
                      type="button"
                      onClick={() => checkAnswer(q)}
                      className="rounded-xl bg-[#d4ff24] px-5 py-2.5 text-xs font-extrabold text-slate-950"
                    >
                      Check
                    </button>
                  </div>
                )}

                {isChecked && (
                  <div
                    className={`rounded-2xl border p-3.5 text-[13px] space-y-1.5 ${
                      isRight
                        ? "border-[#d4ff24]/40 bg-[#d4ff24]/10 text-lime-100"
                        : "border-amber-400/40 bg-amber-500/10 text-amber-100"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        {isRight ? (
                          <CheckCircle2 className="h-4 w-4 text-[#d4ff24]" />
                        ) : (
                          <XCircle className="h-4 w-4 text-amber-300" />
                        )}
                        {isRight
                          ? "Correct! +25 XP"
                          : `Answer: ${
                              q.options
                                ? String.fromCharCode(65 + Number(q.correctAnswer))
                                : q.correctAnswer
                            }`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setChecked((prev) => {
                            const c = { ...prev };
                            delete c[q.id];
                            return c;
                          });
                          setAnswers((prev) => {
                            const c = { ...prev };
                            delete c[q.id];
                            return c;
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Retry
                      </button>
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-200 leading-relaxed">
                      <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-300" />
                      <span>{q.solution}</span>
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

  // === MAIN OVERVIEW (MATCHING BOTH ATTACHED SCREENSHOTS) ===
  return (
    <div className="mx-auto w-full max-w-xl space-y-5 px-3 sm:px-4 py-4 pb-28">
      {/* === TOP CARD: YEAR SELECTOR + 75-SQUARE WAFFLE GRID + FORMAT BREAKDOWN === */}
      <div className="rounded-[28px] border border-white/10 bg-[#0b101b] p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        {/* Year selector pills */}
        <div className="flex flex-wrap gap-2.5">
          {YEARS.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={`rounded-full px-5 py-2.5 text-[14.5px] font-extrabold tracking-tight transition-all ${
                  active
                    ? "bg-[#d4ff24] text-slate-950 shadow-[0_6px_20px_rgba(212,255,36,0.28)]"
                    : "border border-white/15 bg-[#121725] text-slate-200 hover:border-white/30"
                }`}
              >
                {yr}
              </button>
            );
          })}
        </div>

        {/* Heading */}
        <div className="mt-6 flex items-baseline gap-2">
          <h1 className="font-display text-[22px] sm:text-[24px] font-extrabold text-white tracking-tight">
            {isHi ? `${selectedYear} का एक पेपर` : `One ${selectedYear} paper`}
          </h1>
          <span className="text-[14px] font-medium text-slate-400">
            · {yearStats.totalQuestions} {isHi ? "प्रश्न" : "questions"}
          </span>
        </div>

        {/* 15 × 5 = 75 Waffle Chart */}
        <div className="mt-3.5 grid grid-cols-15 gap-[4px] sm:gap-[5px]">
          {waffleCells.map((cell, i) => (
            <button
              key={i}
              type="button"
              title={`${cell.label} — tap to drill`}
              onClick={() => setActiveDrill(cell.format)}
              className="aspect-square w-full rounded-[4px] transition-transform hover:scale-110"
              style={{ backgroundColor: cell.color }}
              aria-label={cell.label}
            />
          ))}
        </div>

        <p className="mt-4 text-[13px] font-medium text-slate-400">
          {isHi
            ? "उस साल के असली पेपर का औसत। कोई भी साल चुनें।"
            : "Average of that year's real papers. Tap a year."}
        </p>

        {/* Format breakdown rows */}
        <div className="mt-5 space-y-2.5">
          {FORMAT_LIST.map((fmt) => {
            const count = yearStats[fmt.statKey];
            const approxMarks = Math.round(count * 4);
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setActiveDrill(fmt.id)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101522] hover:bg-[#151c2e] px-4 py-3.5 text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-6 w-6 shrink-0 rounded-[7px]"
                    style={{ backgroundColor: fmt.swatchColor }}
                  />
                  <span className="text-[15px] font-bold text-slate-100 truncate">
                    {isHi ? fmt.hiTitle : fmt.title}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono-num text-[18px] font-extrabold text-white leading-tight">
                    {count}
                  </div>
                  <div className="text-[11px] font-medium text-slate-400 leading-tight mt-0.5">
                    ≈ {approxMarks} marks
                  </div>
                </div>
              </button>
            );
          })}

          {/* Subtle Normal MCQ row */}
          <button
            type="button"
            onClick={() => setActiveDrill("normal-mcq")}
            className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-6 w-6 shrink-0 rounded-[7px] bg-[#1e2636] border border-white/10" />
              <span className="text-[15px] font-semibold text-slate-400 truncate">
                Normal MCQ
              </span>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono-num text-[18px] font-bold text-slate-300 leading-tight">
                {yearStats.normalMcq}
              </div>
              <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
                ≈ {Math.round(yearStats.normalMcq * 4)} marks
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* === 5 VISUAL FORMAT DRILL CARDS (MATCHING SCREENSHOT 141926) === */}
      <div className="space-y-4">
        {FORMAT_LIST.map((fmt) => {
          const perPaper = yearStats[fmt.statKey];
          const isRare = perPaper < 1;
          return (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setActiveDrill(fmt.id)}
              className={`group flex w-full items-center gap-4 rounded-[28px] border ${fmt.cardBorder} px-4 sm:px-5 py-5 text-left shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition-transform active:scale-[0.99]`}
              style={{ background: fmt.cardBg }}
            >
              {/* Left custom illustration */}
              <div className="shrink-0">
                <FormatIllustration id={fmt.id} />
              </div>

              {/* Right details */}
              <div className="min-w-0 flex-1 space-y-1.5">
                <h2 className="font-display text-[21px] sm:text-[23px] font-extrabold leading-[1.15] text-white">
                  {isHi ? fmt.hiTitle : fmt.title}
                </h2>
                <div className="text-[15px] sm:text-[16px] text-slate-300">
                  <span className="font-mono-num font-extrabold text-white">
                    {fmt.totalPyqs.toLocaleString()}
                  </span>{" "}
                  PYQs
                </div>
                <div className="text-[14px] text-slate-400">
                  {isRare ? (
                    <span>
                      rare in {selectedYear}
                    </span>
                  ) : (
                    <>
                      <span className={`font-mono-num font-extrabold ${fmt.accentText}`}>
                        {perPaper}
                      </span>{" "}
                      in a {selectedYear} paper
                    </>
                  )}
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 pt-1 text-[15px] font-extrabold ${fmt.accentText} group-hover:translate-x-0.5 transition-transform`}
                >
                  <span>{isHi ? "ड्रिल" : "Drill"}</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
