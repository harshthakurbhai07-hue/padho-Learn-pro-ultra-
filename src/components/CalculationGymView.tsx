import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Eye,
  EyeOff,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
  XCircle,
} from "lucide-react";
import type { RouteId } from "../types";

interface CalculationGymViewProps {
  isHi?: boolean;
  onNavigate?: (route: RouteId) => void;
  onAwardXp?: (xp: number) => void;
}

interface GymPlate {
  id: string;
  ringValue: string;
  ringSub: string;
  subject: "Physics" | "Chemistry" | "Maths";
  accent: "lime" | "amber";
  title: string;
  formulaTop: string;
  formulaSub?: { num: string; den: string; left: string };
  description: string;
  ntaDate: string;
  ntaNum: string;
  ntaDen?: string;
  shortcutLine: string;
  resultText: string;
  drills: {
    prompt: string;
    answer: number;
    unit: string;
    tolerance: number;
    shortcut: string;
  }[];
}

const GYM_PLATES: GymPlate[] = [
  {
    id: "hc-1240",
    ringValue: "1240",
    ringSub: "eV·nm",
    subject: "Physics",
    accent: "lime",
    title: "hc = 1240",
    formulaSub: { left: "E (eV) =", num: "1240", den: "λ (nm)" },
    formulaTop: "E (eV) = 1240 / λ (nm)",
    description:
      "h, c and e never change, so multiply them once: 1240 eV·nm. For ångström use 12400.",
    ntaDate: "06 Apr 2024, Shift 2",
    ntaNum: "6.63 × 10⁻³⁴ × 3 × 10⁸",
    ntaDen: "300 × 10⁻⁹ × 1.6 × 10⁻¹⁹",
    shortcutLine: "1240 ÷ 300 = 4.13",
    resultText: "4.1 eV",
    drills: [
      { prompt: "Find photon energy (eV) for λ = 400 nm.", answer: 3.1, unit: "eV", tolerance: 0.15, shortcut: "1240 ÷ 400 = 3.1 eV" },
      { prompt: "Find photon energy (eV) for λ = 620 nm.", answer: 2.0, unit: "eV", tolerance: 0.1, shortcut: "1240 ÷ 620 = 2.0 eV" },
      { prompt: "Find photon energy (eV) for λ = 248 nm.", answer: 5.0, unit: "eV", tolerance: 0.15, shortcut: "1240 ÷ 248 = 5.0 eV" },
      { prompt: "Find photon energy (eV) for λ = 3100 Å.", answer: 4.0, unit: "eV", tolerance: 0.15, shortcut: "12400 ÷ 3100 = 4.0 eV" },
      { prompt: "Find photon wavelength (nm) for E = 2.48 eV.", answer: 500, unit: "nm", tolerance: 8, shortcut: "1240 ÷ 2.48 = 500 nm" },
      { prompt: "Find photon energy (eV) for λ = 500 nm.", answer: 2.48, unit: "eV", tolerance: 0.1, shortcut: "1240 ÷ 500 = 2.48 eV" },
      { prompt: "Find photon energy (eV) for λ = 200 nm.", answer: 6.2, unit: "eV", tolerance: 0.15, shortcut: "1240 ÷ 200 = 6.2 eV" },
      { prompt: "Find photon energy (eV) for λ = 4133 Å.", answer: 3.0, unit: "eV", tolerance: 0.15, shortcut: "12400 ÷ 4133 ≈ 3.0 eV" },
      { prompt: "Find photon energy (eV) for λ = 1000 nm.", answer: 1.24, unit: "eV", tolerance: 0.08, shortcut: "1240 ÷ 1000 = 1.24 eV" },
    ],
  },
  {
    id: "nernst-0059",
    ringValue: "0.059",
    ringSub: "÷ n",
    subject: "Chemistry",
    accent: "amber",
    title: "2.303 RT / F = 0.059",
    formulaSub: { left: "E =", num: "0.059", den: "n" },
    formulaTop: "E = E° − (0.059 / n) log Q",
    description:
      "At 298 K, the entire Nernst prefactor collapses to 0.059 V. Divide directly by electron count n.",
    ntaDate: "29 Jan 2025, Shift 1",
    ntaNum: "2.303 × 8.314 × 298",
    ntaDen: "2 × 96500",
    shortcutLine: "0.059 ÷ 2 = 0.0295",
    resultText: "0.030 V",
    drills: [
      { prompt: "Compute 0.059 / n × log(100) for n = 2 (in V).", answer: 0.059, unit: "V", tolerance: 0.005, shortcut: "(0.059 / 2) × 2 = 0.059 V" },
      { prompt: "Compute 0.059 / n × log(1000) for n = 3 (in V).", answer: 0.059, unit: "V", tolerance: 0.005, shortcut: "(0.059 / 3) × 3 = 0.059 V" },
      { prompt: "Compute (0.059 / 1) × log(10) (in V).", answer: 0.059, unit: "V", tolerance: 0.004, shortcut: "0.059 × 1 = 0.059 V" },
      { prompt: "Find E° when K = 10⁴ and n = 2 (in V).", answer: 0.118, unit: "V", tolerance: 0.006, shortcut: "(0.059/2) × 4 = 0.118 V" },
      { prompt: "Compute (0.059 / 2) × log(1000) (in V).", answer: 0.0885, unit: "V", tolerance: 0.006, shortcut: "0.0295 × 3 = 0.0885 V" },
      { prompt: "Find E° when K = 10² and n = 1 (in V).", answer: 0.118, unit: "V", tolerance: 0.006, shortcut: "0.059 × 2 = 0.118 V" },
    ],
  },
  {
    id: "log-237",
    ringValue: "log",
    ringSub: "2·3·7",
    subject: "Chemistry",
    accent: "amber",
    title: "log 2, 3, 7 unlocks all logs",
    formulaTop: "log(ab) = log a + log b",
    description:
      "Memorize just 0.301, 0.477, and 0.845. Every pH and kinetics log breaks into factors of 2, 3, 5, 7.",
    ntaDate: "04 Apr 2024, Shift 1",
    ntaNum: "−log₁₀(6 × 10⁻⁵)",
    shortcutLine: "5 − (0.301 + 0.477)",
    resultText: "pH = 4.22",
    drills: [
      { prompt: "Estimate log₁₀(6) to 2 decimals.", answer: 0.78, unit: "", tolerance: 0.03, shortcut: "log 2 + log 3 = 0.301 + 0.477 = 0.778" },
      { prompt: "Find pH of [H⁺] = 2 × 10⁻³ M.", answer: 2.7, unit: "", tolerance: 0.05, shortcut: "3 − 0.301 = 2.70" },
      { prompt: "Find pH of [H⁺] = 5 × 10⁻⁴ M.", answer: 3.3, unit: "", tolerance: 0.05, shortcut: "4 − 0.699 = 3.30" },
      { prompt: "Estimate log₁₀(14) to 2 decimals.", answer: 1.15, unit: "", tolerance: 0.03, shortcut: "log 2 + log 7 = 0.301 + 0.845 = 1.146" },
      { prompt: "Estimate log₁₀(9) to 2 decimals.", answer: 0.95, unit: "", tolerance: 0.03, shortcut: "2 × log 3 = 2 × 0.477 = 0.954" },
      { prompt: "Find pH of [H⁺] = 3 × 10⁻⁵ M.", answer: 4.52, unit: "", tolerance: 0.05, shortcut: "5 − 0.477 = 4.52" },
    ],
  },
  {
    id: "sqrt-approx",
    ringValue: "√",
    ringSub: "a + b/2a",
    subject: "Maths",
    accent: "lime",
    title: "Fast Square Root",
    formulaSub: { left: "√(a² + b) ≈", num: "b", den: "2a" },
    formulaTop: "√(a² + b) ≈ a + b / (2a)",
    description:
      "Pick the nearest perfect square a². One tiny fraction b / 2a gets you within 0.02 every time.",
    ntaDate: "31 Jan 2024, Shift 2",
    ntaNum: "√52",
    shortcutLine: "7 + 3 / 14 = 7.21",
    resultText: "7.21",
    drills: [
      { prompt: "Approximate √27 to 2 decimals.", answer: 5.2, unit: "", tolerance: 0.05, shortcut: "5 + 2/10 = 5.20" },
      { prompt: "Approximate √38 to 2 decimals.", answer: 6.16, unit: "", tolerance: 0.05, shortcut: "6 + 2/12 = 6.17" },
      { prompt: "Approximate √17 to 2 decimals.", answer: 4.12, unit: "", tolerance: 0.05, shortcut: "4 + 1/8 = 4.125" },
      { prompt: "Approximate √68 to 2 decimals.", answer: 8.25, unit: "", tolerance: 0.05, shortcut: "8 + 4/16 = 8.25" },
      { prompt: "Approximate √105 to 2 decimals.", answer: 10.25, unit: "", tolerance: 0.05, shortcut: "10 + 5/20 = 10.25" },
      { prompt: "Approximate √47 to 2 decimals.", answer: 6.86, unit: "", tolerance: 0.05, shortcut: "7 − 2/14 = 6.86" },
    ],
  },
  {
    id: "binomial-1nx",
    ringValue: "1+nx",
    ringSub: "x << 1",
    subject: "Maths",
    accent: "lime",
    title: "Binomial Approximation",
    formulaTop: "(1 + x)ⁿ ≈ 1 + nx  (for |x| ≪ 1)",
    description:
      "Drop the power straight down beside x whenever x is tiny (< 0.1). Saves a full minute in gravity & thermal expansion.",
    ntaDate: "08 Apr 2024, Shift 1",
    ntaNum: "(1.02)⁴",
    shortcutLine: "1 + 4 × 0.02 = 1.08",
    resultText: "1.08",
    drills: [
      { prompt: "Approximate (1.03)⁵.", answer: 1.15, unit: "", tolerance: 0.02, shortcut: "1 + 5(0.03) = 1.15" },
      { prompt: "Approximate (0.98)³.", answer: 0.94, unit: "", tolerance: 0.02, shortcut: "1 − 3(0.02) = 0.94" },
      { prompt: "Approximate √(1.06).", answer: 1.03, unit: "", tolerance: 0.015, shortcut: "1 + 0.5(0.06) = 1.03" },
      { prompt: "Approximate 1 / (1.04)².", answer: 0.92, unit: "", tolerance: 0.02, shortcut: "1 − 2(0.04) = 0.92" },
      { prompt: "Approximate (1.015)⁴.", answer: 1.06, unit: "", tolerance: 0.015, shortcut: "1 + 4(0.015) = 1.06" },
      { prompt: "Approximate (0.99)⁶.", answer: 0.94, unit: "", tolerance: 0.02, shortcut: "1 − 6(0.01) = 0.94" },
    ],
  },
  {
    id: "rt-25",
    ringValue: "RT",
    ringSub: "25 L·bar",
    subject: "Chemistry",
    accent: "amber",
    title: "RT at 300 K ≈ 25 L·bar",
    formulaTop: "RT (300 K) = 2494 J ≈ 25 L·bar",
    description:
      "Never multiply 0.0821 × 300 in the exam hall! Use 24.6 L·atm, 25 L·bar, or 2500 J/mol directly.",
    ntaDate: "27 Jan 2025, Shift 2",
    ntaNum: "0.0821 × 300 × 2",
    shortcutLine: "24.6 × 2 = 49.2",
    resultText: "49.2 L·atm",
    drills: [
      { prompt: "Compute RT at 300 K in kJ/mol (approx).", answer: 2.5, unit: "kJ/mol", tolerance: 0.08, shortcut: "8.314 × 300 ≈ 2500 J = 2.5 kJ" },
      { prompt: "Find V (L) of 2 mol ideal gas at 300 K, 1 atm.", answer: 49.2, unit: "L", tolerance: 0.8, shortcut: "2 × 24.6 = 49.2 L" },
      { prompt: "Find V (L) of 0.5 mol ideal gas at 300 K, 1 atm.", answer: 12.3, unit: "L", tolerance: 0.4, shortcut: "0.5 × 24.6 = 12.3 L" },
      { prompt: "Find P (atm) of 1 mol in 12.3 L at 300 K.", answer: 2, unit: "atm", tolerance: 0.1, shortcut: "24.6 ÷ 12.3 = 2 atm" },
      { prompt: "Compute 3/2 RT at 300 K in J/mol.", answer: 3741, unit: "J/mol", tolerance: 60, shortcut: "1.5 × 2494 = 3741 J/mol" },
    ],
  },
  {
    id: "r-1915",
    ringValue: "19.15",
    ringSub: "2.303 R",
    subject: "Chemistry",
    accent: "amber",
    title: "2.303 R = 19.15 J/mol·K",
    formulaTop: "ΔG° = −19.15 T log₁₀ K",
    description:
      "In Arrhenius and ΔG° problems, 2.303 × 8.314 shows up every single shift — memorize it once as 19.15.",
    ntaDate: "05 Apr 2024, Shift 2",
    ntaNum: "2.303 × 8.314 × 300",
    shortcutLine: "19.15 × 300 = 5745",
    resultText: "5.75 kJ/mol",
    drills: [
      { prompt: "Compute 2.303 R × 300 in kJ/mol.", answer: 5.75, unit: "kJ/mol", tolerance: 0.15, shortcut: "19.15 × 300 = 5745 J = 5.75 kJ" },
      { prompt: "Compute 2.303 R × 100 in J/mol.", answer: 1915, unit: "J/mol", tolerance: 30, shortcut: "19.15 × 100 = 1915 J" },
      { prompt: "Compute 2.303 R × 200 in kJ/mol.", answer: 3.83, unit: "kJ/mol", tolerance: 0.12, shortcut: "19.15 × 200 = 3830 J = 3.83 kJ" },
      { prompt: "Compute 2.303 R × 500 in kJ/mol.", answer: 9.58, unit: "kJ/mol", tolerance: 0.2, shortcut: "19.15 × 500 ≈ 9.58 kJ" },
    ],
  },
  {
    id: "rydberg-136",
    ringValue: "13.6",
    ringSub: "eV ÷ n²",
    subject: "Physics",
    accent: "lime",
    title: "Bohr Levels: −13.6 / n²",
    formulaSub: { left: "Eₙ =", num: "−13.6 Z²", den: "n²" },
    formulaTop: "E₁ = −13.6, E₂ = −3.4, E₃ = −1.51, E₄ = −0.85",
    description:
      "Memorize the first 4 H-atom energy levels and their gaps: 10.2 eV (2→1), 1.89 eV (3→2), 12.09 eV (3→1).",
    ntaDate: "24 Jan 2025, Shift 1",
    ntaNum: "13.6 × (1/1² − 1/3²)",
    shortcutLine: "13.6 − 1.51 = 12.09",
    resultText: "12.1 eV",
    drills: [
      { prompt: "Energy of n = 2→1 transition in H-atom (eV).", answer: 10.2, unit: "eV", tolerance: 0.15, shortcut: "13.6 − 3.4 = 10.2 eV" },
      { prompt: "Energy of n = 3→2 transition in H-atom (eV).", answer: 1.89, unit: "eV", tolerance: 0.08, shortcut: "3.4 − 1.51 = 1.89 eV" },
      { prompt: "Ionization energy of He⁺ (Z = 2, n = 1) in eV.", answer: 54.4, unit: "eV", tolerance: 0.5, shortcut: "13.6 × 4 = 54.4 eV" },
      { prompt: "Energy of n = 4→2 transition in H-atom (eV).", answer: 2.55, unit: "eV", tolerance: 0.08, shortcut: "3.4 − 0.85 = 2.55 eV" },
      { prompt: "Energy of n = 3→1 transition in H-atom (eV).", answer: 12.09, unit: "eV", tolerance: 0.15, shortcut: "13.6 − 1.51 = 12.09 eV" },
      { prompt: "Ground-state energy magnitude of Li²⁺ (Z = 3) in eV.", answer: 122.4, unit: "eV", tolerance: 1.2, shortcut: "13.6 × 9 = 122.4 eV" },
    ],
  },
];

interface ValueTableCard {
  title: string;
  items: { label: string; value: string; unit?: string }[];
  singleCol?: boolean;
}

const VALUE_CARDS: ValueTableCard[] = [
  {
    title: "Logs",
    items: [
      { label: "log 2", value: "0.301" },
      { label: "log 3", value: "0.477" },
      { label: "log 5", value: "0.699" },
      { label: "log 7", value: "0.845" },
      { label: "ln 2", value: "0.693" },
      { label: "ln 10", value: "2.303" },
    ],
  },
  {
    title: "Roots",
    items: [
      { label: "√2", value: "1.414" },
      { label: "√3", value: "1.732" },
      { label: "√5", value: "2.236" },
      { label: "√7", value: "2.646" },
      { label: "√10", value: "3.162" },
      { label: "∛2", value: "1.26" },
    ],
  },
  {
    title: "Fractions",
    items: [
      { label: "1/6", value: "0.167" },
      { label: "1/7", value: "0.143" },
      { label: "1/8", value: "0.125" },
      { label: "1/9", value: "0.111" },
      { label: "1/11", value: "0.091" },
      { label: "1/12", value: "0.083" },
    ],
  },
  {
    title: "Ready-made constants",
    singleCol: true,
    items: [
      { label: "hc", value: "1240", unit: "eV nm" },
      { label: "2.303 RT/F", value: "0.059", unit: "V" },
      { label: "RT, 300 K", value: "2494", unit: "J/mol" },
      { label: "RT, 300 K", value: "24.6", unit: "L atm" },
      { label: "2.303 R", value: "19.15", unit: "J/mol K" },
      { label: "kT, 300 K", value: "0.026", unit: "eV" },
      { label: "1/R", value: "91.2", unit: "nm" },
      { label: "λ, 100 V", value: "1.23", unit: "Å" },
      { label: "1 u", value: "931.5", unit: "MeV" },
    ],
  },
  {
    title: "Angles",
    items: [
      { label: "sin 37°", value: "0.6" },
      { label: "cos 37°", value: "0.8" },
      { label: "tan 37°", value: "0.75" },
      { label: "sin 15°", value: "0.259" },
      { label: "tan 15°", value: "0.268" },
      { label: "sin 18°", value: "0.309" },
    ],
  },
  {
    title: "e and π",
    items: [
      { label: "e", value: "2.718" },
      { label: "1/e", value: "0.368" },
      { label: "e²", value: "7.39" },
      { label: "π²", value: "9.87" },
      { label: "1/π", value: "0.318" },
      { label: "2¹⁰", value: "1024" },
    ],
  },
  {
    title: "Powers",
    items: [
      { label: "1.1²", value: "1.21" },
      { label: "1.1³", value: "1.331" },
      { label: "1.2²", value: "1.44" },
      { label: "1.2³", value: "1.728" },
      { label: "1.5²", value: "2.25" },
      { label: "1.5³", value: "3.375" },
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Is a calculator allowed in JEE Main 2027?",
    a: "No. You cannot carry a calculator or log tables into the hall, and there is no calculator on the screen. All calculations are done by hand on the rough sheets. JEE Advanced 2027 is different: a basic on-screen calculator is announced there.",
  },
  {
    q: "How can I calculate faster in JEE Physics?",
    a: "Replace repeated constants once: hc = 1240 eV·nm, 1 u = 931.5 MeV, 1/R = 91.2 nm, and Bohr levels −13.6, −3.4, −1.51 eV. That eliminates 60% of ugly multiplications.",
  },
  {
    q: "How should I use the 'Cover the values' button?",
    a: "Turn it on for 60 seconds every morning, tap any hidden box to test your recall, and drill the 2-minute sprint right after.",
  },
];

// Minimal geometric weightlifter hero illustration matching Screenshot 145050
const WeightlifterHeroArt: React.FC = () => (
  <svg viewBox="0 0 280 155" className="mx-auto w-64 sm:w-72 h-auto block select-none" aria-hidden="true">
    {/* Shadow */}
    <ellipse cx="140" cy="146" rx="58" ry="6" fill="#000" opacity="0.45" />
    {/* Barbell bar */}
    <line x1="18" y1="22" x2="262" y2="22" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
    {/* Left stacked plates */}
    <rect x="38" y="8" width="12" height="32" rx="3" fill="#84cc16" opacity="0.7" />
    <rect x="52" y="4" width="14" height="40" rx="3.5" fill="#d4ff24" />
    <rect x="68" y="8" width="11" height="32" rx="3" fill="#facc15" opacity="0.88" />
    {/* Right stacked plates */}
    <rect x="201" y="8" width="11" height="32" rx="3" fill="#facc15" opacity="0.88" />
    <rect x="214" y="4" width="14" height="40" rx="3.5" fill="#d4ff24" />
    <rect x="230" y="8" width="12" height="32" rx="3" fill="#84cc16" opacity="0.7" />
    {/* Arms */}
    <path d="M122 66 L104 42 L109 22" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M158 66 L176 42 L171 22" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    {/* Hands */}
    <circle cx="109" cy="21" r="6" fill="#f8fafc" />
    <circle cx="171" cy="21" r="6" fill="#f8fafc" />
    {/* Head */}
    <circle cx="140" cy="48" r="14" fill="#f1f5f9" />
    {/* Torso */}
    <path d="M119 64 L161 64 L152 104 L128 104 Z" fill="#f1f5f9" />
    {/* Lime lifting belt */}
    <rect x="126" y="96" width="28" height="7" rx="2.5" fill="#d4ff24" />
    {/* Legs */}
    <path d="M131 104 L118 124 L118 142 L106 142" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M149 104 L162 124 L162 142 L174 142" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CalculationGymView: React.FC<CalculationGymViewProps> = ({
  isHi = false,
  onNavigate,
  onAwardXp,
}) => {
  const [selectedPlateId, setSelectedPlateId] = useState<string>("hc-1240");
  const [coverValues, setCoverValues] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Sprint / Train-this state
  const [drillMode, setDrillMode] = useState<{ title: string; plateId?: string; isTimed: boolean } | null>(null);
  const [drillIdx, setDrillIdx] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [feedback, setFeedback] = useState<"idle" | "right" | "wrong">("idle");
  const [score, setScore] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);

  const selectedPlate = useMemo(
    () => GYM_PLATES.find((p) => p.id === selectedPlateId) ?? GYM_PLATES[0],
    [selectedPlateId]
  );

  const activeDrillList = useMemo(() => {
    if (!drillMode) return [];
    if (drillMode.plateId) {
      const p = GYM_PLATES.find((x) => x.id === drillMode.plateId);
      return (p?.drills ?? []).map((d) => ({ ...d, tag: p?.title ?? "" }));
    }
    return GYM_PLATES.flatMap((p) => p.drills.slice(0, 2).map((d) => ({ ...d, tag: p.title })));
  }, [drillMode]);

  useEffect(() => {
    if (!drillMode?.isTimed || timeLeft <= 0) return;
    const id = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(id);
  }, [drillMode, timeLeft]);

  const startSprint = (title: string, isTimed: boolean, plateId?: string) => {
    setDrillMode({ title, isTimed, plateId });
    setDrillIdx(0);
    setUserInput("");
    setFeedback("idle");
    setScore(0);
    setAttempted(0);
    setTimeLeft(120);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatTimer = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  // === ACTIVE 2-MINUTE / PLATE TRAINER SCREEN ===
  if (drillMode && activeDrillList.length > 0) {
    const isFinished = drillMode.isTimed && timeLeft === 0;
    const current = activeDrillList[drillIdx % activeDrillList.length];

    const submit = () => {
      if (!userInput.trim() || feedback !== "idle") return;
      const num = Number(userInput.trim());
      const ok = Number.isFinite(num) && Math.abs(num - current.answer) <= current.tolerance;
      setFeedback(ok ? "right" : "wrong");
      setAttempted((a) => a + 1);
      if (ok) {
        setScore((s) => s + 1);
        onAwardXp?.(15);
      }
    };

    const nextQ = () => {
      setDrillIdx((i) => i + 1);
      setUserInput("");
      setFeedback("idle");
    };

    return (
      <div className="mx-auto w-full max-w-xl space-y-5 px-3 sm:px-4 py-5 pb-28">
        <div className="rounded-[26px] border border-white/10 bg-[#0b101b] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDrillMode(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Gym
            </button>
            <div className="flex items-center gap-3 font-mono-num text-sm font-extrabold">
              {drillMode.isTimed && (
                <span className="inline-flex items-center gap-1 text-[#d4ff24]">
                  <Timer className="h-4 w-4" />
                  {formatTimer(timeLeft)}
                </span>
              )}
              <span className="text-slate-200">
                {score}/{attempted}
              </span>
            </div>
          </div>

          {isFinished ? (
            <div className="py-6 text-center space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#d4ff24]">
                2-Minute Set Complete
              </div>
              <div className="font-display text-4xl font-extrabold text-white">
                {score} / {attempted} cracked
              </div>
              <button
                type="button"
                onClick={() => startSprint(drillMode.title, drillMode.isTimed, drillMode.plateId)}
                className="inline-flex items-center gap-2 rounded-full bg-[#d4ff24] px-6 py-3 text-sm font-extrabold text-slate-950"
              >
                <RotateCcw className="h-4 w-4" />
                Run again
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300">{current.tag}</span>
                <span className="text-slate-400">Rep #{drillIdx + 1}</span>
              </div>

              <div className="text-[19px] sm:text-[21px] font-bold leading-snug text-white">
                {current.prompt}
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  inputMode="decimal"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (feedback === "idle") submit();
                      else nextQ();
                    }
                  }}
                  placeholder={`Answer${current.unit ? ` (${current.unit})` : ""}`}
                  className="flex-1 rounded-2xl border border-[#d4ff24]/45 bg-[#121712] px-4 py-3.5 font-mono-num text-lg font-extrabold text-[#d4ff24] placeholder:text-slate-500 focus:outline-none focus:border-[#d4ff24]"
                />
                {feedback === "idle" ? (
                  <button
                    type="button"
                    onClick={submit}
                    className="rounded-2xl bg-[#d4ff24] px-6 py-3.5 text-sm font-extrabold text-slate-950"
                  >
                    Check
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={nextQ}
                    className="rounded-2xl bg-[#38bdf8] px-6 py-3.5 text-sm font-extrabold text-slate-950"
                  >
                    Next →
                  </button>
                )}
              </div>

              {feedback !== "idle" && (
                <div
                  className={`rounded-2xl border p-4 text-sm space-y-1.5 ${
                    feedback === "right"
                      ? "border-[#d4ff24]/45 bg-[#d4ff24]/10 text-lime-100"
                      : "border-rose-400/45 bg-rose-500/10 text-rose-100"
                  }`}
                >
                  <div className="flex items-center gap-2 font-extrabold">
                    {feedback === "right" ? (
                      <CheckCircle2 className="h-4 w-4 text-[#d4ff24]" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-300" />
                    )}
                    <span>
                      {feedback === "right"
                        ? "Exact! +15 XP"
                        : `Expected: ${current.answer} ${current.unit}`}
                    </span>
                  </div>
                  <div className="font-mono-num text-xs sm:text-sm text-slate-200">
                    <strong>Shortcut:</strong> {current.shortcut}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === MAIN CALCULATION GYM PAGE (MATCHING ALL 7 SCREENSHOTS) ===
  return (
    <div className="mx-auto w-full max-w-xl space-y-6 px-3 sm:px-4 py-4 pb-28">
      {/* === HERO SECTION (Screenshot 145050) === */}
      <div className="space-y-4 pt-1">
        <WeightlifterHeroArt />

        <div className="space-y-3">
          <h1 className="font-display text-[38px] sm:text-[42px] font-extrabold leading-[1.06] tracking-tight">
            <span className="text-white">Lift NTA&apos;s </span>
            <span className="text-[#c8f028]">ugly numbers</span>
          </h1>
          <p className="text-[15.5px] leading-[1.55] text-slate-400 max-w-md">
            {isHi
              ? "JEE Main में कैलकुलेटर नहीं मिलता। हर दिन 2 मिनट असली पेपर्स के नंबर और शॉर्टकट की प्रैक्टिस करें।"
              : "JEE Main gives you no calculator. Two minutes a day on the real numbers of past papers, with the shortcut after every one."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => startSprint("2-Minute Sprint", true)}
          className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#d4ff24] hover:bg-[#e1ff57] px-8 py-4 text-[17px] font-extrabold text-slate-950 shadow-[0_10px_30px_rgba(212,255,36,0.28)] transition-transform active:scale-95"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>{isHi ? "2 मिनट शुरू करें" : "Start the 2 minutes"}</span>
        </button>

        <div className="text-[13px] font-medium text-slate-400">
          Free: the hc = 1240 shortcut and all 8 gym plates unlocked.
        </div>
      </div>

      {/* === 8-PLATE WEIGHT RACK (Screenshot 145058) === */}
      <div className="rounded-[28px] border border-white/10 bg-[#0b101b] p-4 sm:p-5">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
          {GYM_PLATES.map((plate) => {
            const active = selectedPlateId === plate.id;
            const ringBorder =
              plate.accent === "lime"
                ? active
                  ? "border-[#d4ff24] shadow-[0_0_24px_rgba(212,255,36,0.38)]"
                  : "border-[#9ec921]/75 hover:border-[#d4ff24]"
                : active
                ? "border-[#fbbf24] shadow-[0_0_24px_rgba(251,191,36,0.38)]"
                : "border-[#b48128]/80 hover:border-[#fbbf24]";

            return (
              <div key={plate.id} className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedPlateId(plate.id)}
                  className={`flex aspect-square w-full flex-col items-center justify-center rounded-full border-[3.5px] bg-gradient-to-b from-[#171d2c] to-[#0a0e18] transition-all active:scale-95 ${ringBorder}`}
                >
                  <span className="font-mono-num text-[14px] sm:text-[16px] font-extrabold text-white leading-none">
                    {plate.ringValue}
                  </span>
                  <span className="my-1 h-3.5 w-3.5 rounded-full border-2 border-slate-500/70 bg-[#070a10]" />
                  <span className="text-[8.5px] sm:text-[9.5px] font-bold text-[#d4ff24] leading-none">
                    {plate.ringSub}
                  </span>
                </button>
                <span
                  className={`h-1 w-8 rounded-full transition-opacity ${
                    active ? "opacity-100 bg-white" : "opacity-0"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* === SELECTED PLATE SHORTCUT CARD (Screenshot 145058 bottom) === */}
      <div className="rounded-[28px] border border-white/10 bg-[#0d121d] p-5 sm:p-6 space-y-4">
        <div>
          <div
            className={`text-[13px] font-extrabold ${
              selectedPlate.accent === "lime" ? "text-[#d4ff24]" : "text-[#fbbf24]"
            }`}
          >
            {selectedPlate.subject}
          </div>
          <h2 className="font-display text-[28px] font-extrabold text-white mt-0.5 leading-tight">
            {selectedPlate.title}
          </h2>
        </div>

        {/* Formula display */}
        <div className="py-2 font-serif italic text-[22px] sm:text-[24px] text-white">
          {selectedPlate.formulaSub ? (
            <div className="inline-flex items-center gap-2.5">
              <span>{selectedPlate.formulaSub.left}</span>
              <span className="inline-flex flex-col items-center leading-tight not-italic font-sans text-[19px]">
                <span className="border-b border-slate-200 px-2 pb-0.5 font-bold">
                  {selectedPlate.formulaSub.num}
                </span>
                <span className="pt-0.5 text-slate-200">
                  {selectedPlate.formulaSub.den}
                </span>
              </span>
            </div>
          ) : (
            <span>{selectedPlate.formulaTop}</span>
          )}
        </div>

        <p className="text-[15px] leading-relaxed text-slate-300">
          {selectedPlate.description}
        </p>

        {/* NTA Prints vs You Write card */}
        <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#090d16]">
          <div className="p-4 space-y-3 border-b border-white/10">
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="font-bold text-slate-400">NTA prints</span>
              <span className="text-slate-400 font-medium">{selectedPlate.ntaDate}</span>
            </div>
            <div className="text-center font-serif text-[16px] sm:text-[18px] text-slate-200 py-1">
              {selectedPlate.ntaDen ? (
                <div className="inline-flex flex-col items-center">
                  <span className="border-b border-slate-400 px-3 pb-1">
                    {selectedPlate.ntaNum}
                  </span>
                  <span className="pt-1">{selectedPlate.ntaDen}</span>
                </div>
              ) : (
                <span>{selectedPlate.ntaNum}</span>
              )}
            </div>
          </div>

          <div className="p-4 space-y-1.5 bg-[#0d121d]">
            <div className="text-[12px] font-bold text-slate-400">You write</div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono-num text-[17px] sm:text-[18px] font-semibold text-white">
                {selectedPlate.shortcutLine}
              </span>
              <span className="font-mono-num text-[22px] font-extrabold text-[#d4ff24]">
                {selectedPlate.resultText}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => startSprint(selectedPlate.title, false, selectedPlate.id)}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#121725] hover:bg-[#192033] py-3.5 text-[15px] font-extrabold text-white transition-colors"
        >
          <Dumbbell className="h-4 w-4 text-slate-200" />
          <span>Train this</span>
          <span className="text-slate-400 font-mono-num">
            ×{selectedPlate.drills.length}
          </span>
        </button>
      </div>

      {/* === VALUES TO KNOW BY HEART (Screenshots 145107, 145112, 145117) === */}
      <div className="space-y-4 pt-2">
        <h2 className="font-display text-[28px] sm:text-[32px] font-extrabold text-white tracking-tight">
          {isHi ? "ज़ुबानी याद रखने वाली वैल्यूज़" : "Values to know by heart"}
        </h2>

        <button
          type="button"
          onClick={() => {
            setCoverValues((v) => !v);
            setRevealedKeys({});
          }}
          className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-100 px-5 py-2.5 text-[14px] font-extrabold text-slate-950 transition-colors"
        >
          {coverValues ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          <span>{coverValues ? "Show all values" : "Cover the values"}</span>
        </button>

        <div className="space-y-4">
          {VALUE_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-[26px] border border-white/10 bg-[#0d121d] p-5 space-y-3.5"
            >
              <h3 className="font-display text-[20px] font-extrabold text-white">
                {card.title}
              </h3>
              <div
                className={
                  card.singleCol
                    ? "space-y-2.5"
                    : "grid grid-cols-2 gap-2.5"
                }
              >
                {card.items.map((item) => {
                  const key = `${card.title}-${item.label}-${item.unit ?? ""}`;
                  const isHidden = coverValues && !revealedKeys[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (!coverValues) return;
                        setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
                      }}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#131926] border border-white/[0.06] px-3.5 py-3 text-left transition-colors hover:border-white/20"
                    >
                      <span className="text-[14px] font-medium text-slate-300 truncate">
                        {item.label}
                      </span>
                      <span className="shrink-0 font-mono-num text-[15px] sm:text-[16px] font-extrabold text-[#d4ff24]">
                        {isHidden ? "•••" : item.value}
                        {!isHidden && item.unit && (
                          <span className="ml-1 text-[11px] font-medium text-slate-400">
                            {item.unit}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* === QUICK JUMP CARDS (Screenshot 145127) === */}
      <div className="space-y-3 pt-2">
        {[
          {
            title: "Formula sheets",
            sub: "Every formula with the PYQs it solves",
            route: "formula-sheets" as RouteId,
          },
          {
            title: "Paper-Scan Trainer",
            sub: "Which question to do first, which to leave",
            route: "priority-map" as RouteId,
          },
          {
            title: "Shorts",
            sub: "Graph traps and standard results, one swipe each",
            route: "shorts" as RouteId,
          },
        ].map((link) => (
          <button
            key={link.title}
            type="button"
            onClick={() => onNavigate?.(link.route)}
            className="flex w-full items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-[#0d121d] hover:border-white/25 px-5 py-4 text-left transition-colors"
          >
            <div>
              <div className="font-display text-[17px] font-extrabold text-white">
                {link.title}
              </div>
              <div className="text-[13px] text-slate-400 mt-0.5">{link.sub}</div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-slate-300" />
          </button>
        ))}
      </div>

      {/* === FAQ SECTION (Screenshot 145127 bottom) === */}
      <div className="space-y-4 pt-2">
        <div>
          <div className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#d4ff24]">
            Questions
          </div>
          <h2 className="font-display text-[26px] font-extrabold text-white mt-1">
            Questions students ask
          </h2>
        </div>

        <div className="divide-y divide-white/10 border-t border-b border-white/10">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <span className="text-[15.5px] font-extrabold text-white leading-snug">
                    {item.q}
                  </span>
                  {isOpen ? (
                    <X className="h-4 w-4 shrink-0 text-[#d4ff24]" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0 text-[#d4ff24]" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-[14px] leading-relaxed text-slate-300">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
