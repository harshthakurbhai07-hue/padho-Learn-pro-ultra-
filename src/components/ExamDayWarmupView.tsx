import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Play,
  RotateCcw,
  Sun,
  X,
} from "lucide-react";
import type { RouteId } from "../types";

type ShiftKey = "morning" | "evening";

interface ChecklistItem {
  id: string;
  title: string;
  italicSuffix?: string;
  desc: string;
  optional?: boolean;
}

interface ChecklistGroup {
  label: string;
  items: ChecklistItem[];
}

interface WarmupQuestion {
  id: string;
  subject: "Chemistry" | "Physics" | "Maths";
  prompt: string;
  options: string[];
  correctIdx: number;
  note: string;
}

const CHECKLIST_KEY = "padho_exam_day_checklist_v1";

const TIMELINES: Record<
  ShiftKey,
  {
    helper: string;
    rows: Array<{ time: string; label: string; active?: boolean }>;
  }
> = {
  morning: {
    helper: "On exam day, open this page from 7:30 AM.",
    rows: [
      { time: "7:00 AM", label: "Report" },
      { time: "7:30 AM", label: "Warm-up", active: true },
      { time: "8:30 AM", label: "Gate closes" },
      { time: "8:50 AM", label: "Log in" },
      { time: "9:00 AM", label: "Paper starts" },
    ],
  },
  evening: {
    helper: "On exam day, open this page from 1:30 PM.",
    rows: [
      { time: "1:00 PM", label: "Report" },
      { time: "1:30 PM", label: "Warm-up", active: true },
      { time: "2:30 PM", label: "Gate closes" },
      { time: "2:50 PM", label: "Log in" },
      { time: "3:00 PM", label: "Paper starts" },
    ],
  },
};

const CHECKLIST_GROUPS: ChecklistGroup[] = [
  {
    label: "IN YOUR HAND",
    items: [
      {
        id: "admit-card",
        title: "Admit card on A4",
        desc: "Printed clearly, with the self-declaration filled in.",
      },
      {
        id: "photos",
        title: "Two passport photos",
        desc: "The same as in your form: one for the admit card, one for the attendance sheet.",
      },
      {
        id: "photo-id",
        title: "One original photo ID",
        desc: "Aadhaar, school ID, PAN, driving licence, voter ID or passport. Not a photocopy.",
      },
      {
        id: "water",
        title: "Water in a clear bottle",
        desc: "Transparent, no label. Pen and rough sheets are given at the centre.",
      },
      {
        id: "need-it",
        title: "Only if you need it",
        desc: "Sugar tablets or whole fruit for diabetes. UDID or disability certificate for a scribe or extra time.",
        optional: true,
      },
    ],
  },
  {
    label: "ON YOU",
    items: [
      {
        id: "no-metal",
        title: "No belt, cap, jewellery or metal",
        desc: "NTA does not allow them. Plain light clothes and simple shoes get you through checking faster.",
      },
      {
        id: "religious-dress",
        title: "Customary or religious dress",
        italicSuffix: "if you need it",
        desc: "Allowed. Reach two hours before, so that there is time for checking.",
        optional: true,
      },
    ],
  },
  {
    label: "STAYS OUTSIDE",
    items: [
      {
        id: "electronics",
        title: "Phone, watch, earphones, calculator",
        desc: "Give them to whoever comes with you. The centre does not keep your things.",
      },
      {
        id: "bag-wallet",
        title: "Bag, wallet, papers, packed food",
        desc: "None of them goes in.",
      },
    ],
  },
  {
    label: "AND",
    items: [
      {
        id: "way-there",
        title: "The way there",
        desc: "Traffic and parking checked. A late candidate is not let in.",
      },
      {
        id: "eat-light",
        title: "Eat something light",
        desc: "What you eat on any other day. No experiments today.",
      },
    ],
  },
];

const WARMUP_BANK: WarmupQuestion[] = [
  {
    id: "w1",
    subject: "Chemistry",
    prompt: "Which of these has the highest electronegativity?",
    options: ["Oxygen", "Fluorine", "Nitrogen", "Chlorine"],
    correctIdx: 1,
    note: "Fluorine (4.0 on Pauling scale) sits at the top-right of the periodic table.",
  },
  {
    id: "w2",
    subject: "Physics",
    prompt: "The SI unit of electric flux is:",
    options: ["V / m", "N · m² / C", "C / m²", "J / C"],
    correctIdx: 1,
    note: "Flux Φ = E · A, so (N/C) × m² = N·m²/C (also V·m).",
  },
  {
    id: "w3",
    subject: "Maths",
    prompt: "The derivative of sin(x) at x = 0 is:",
    options: ["0", "−1", "1", "∞"],
    correctIdx: 2,
    note: "d/dx (sin x) = cos x, and cos 0 = 1. Easy warm-up.",
  },
  {
    id: "w4",
    subject: "Chemistry",
    prompt: "What is the pH of pure neutral water at 25 °C?",
    options: ["0", "6", "7", "14"],
    correctIdx: 2,
    note: "[H⁺] = 10⁻⁷ M at 25 °C, so pH = 7.",
  },
  {
    id: "w5",
    subject: "Physics",
    prompt: "Which electromagnetic wave has the shortest wavelength?",
    options: ["X-rays", "Ultraviolet", "Gamma rays", "Microwaves"],
    correctIdx: 2,
    note: "Highest frequency, highest energy, shortest wavelength: gamma rays.",
  },
  {
    id: "w6",
    subject: "Maths",
    prompt: "If det(A) = 5 for a 2×2 matrix A, then det(2A) equals:",
    options: ["10", "20", "25", "40"],
    correctIdx: 1,
    note: "For an n×n matrix, det(kA) = kⁿ det(A) = 2² × 5 = 20.",
  },
  {
    id: "w7",
    subject: "Chemistry",
    prompt: "The hybridization of carbon in methane (CH₄) is:",
    options: ["sp", "sp²", "sp³", "dsp²"],
    correctIdx: 2,
    note: "4 sigma bonds, 0 lone pairs → tetrahedral, sp³.",
  },
  {
    id: "w8",
    subject: "Physics",
    prompt: "Dimensional formula of Force is:",
    options: ["[M L T⁻¹]", "[M L T⁻²]", "[M L² T⁻²]", "[M L⁻¹ T⁻²]"],
    correctIdx: 1,
    note: "F = m·a → kg·m·s⁻² = [M L T⁻²].",
  },
  {
    id: "w9",
    subject: "Maths",
    prompt: "Sum of the first 10 natural numbers is:",
    options: ["45", "50", "55", "60"],
    correctIdx: 2,
    note: "n(n+1)/2 = 10 × 11 / 2 = 55.",
  },
  {
    id: "w10",
    subject: "Chemistry",
    prompt: "Which noble gas is most abundant in Earth's atmosphere?",
    options: ["Helium", "Neon", "Argon", "Krypton"],
    correctIdx: 2,
    note: "Argon makes up nearly 0.93% of dry air.",
  },
];

const FAQ_ITEMS = [
  {
    q: "What is the reporting time for JEE Main?",
    a: "NTA asks candidates to report two hours before the paper: 7:00 AM for the morning shift and 1:00 PM for the evening shift. The exact time for you is printed on your admit card, and gates close 30 minutes before the paper starts.",
  },
  {
    q: "What documents must I carry inside the hall?",
    a: "Your printed A4 admit card (with self-declaration filled in), one original valid photo ID (not a photocopy), and two passport-size photos identical to your application form.",
  },
  {
    q: "Do I need to bring a pen or rough sheets?",
    a: "No. Both a simple ballpoint pen and blank rough sheets are provided at your desk inside the exam centre.",
  },
  {
    q: "Can I carry sugar tablets or a medical certificate?",
    a: "Yes. Diabetic candidates may carry sugar tablets or whole fruits (like banana, apple, or orange) and transparent water. PwD candidates should carry their UDID or disability certificate if availing scribe or extra time.",
  },
  {
    q: "Should I revise formulas while standing in the queue?",
    a: "Keep it light. Five easy warm-up questions wake up recall without creating panic. Avoid new topics, mock scores, or comparing prep with friends outside the gate.",
  },
];

function pickFive(seed: number): WarmupQuestion[] {
  const arr = [...WARMUP_BANK];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, 5);
}

export const ExamDayWarmupView: React.FC<{
  isHi?: boolean;
  onNavigate?: (route: RouteId) => void;
}> = ({ onNavigate }) => {
  const [shift, setShift] = useState<ShiftKey>("morning");
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Ephemeral 5-question warm-up state (intentionally NOT saved anywhere)
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizSeed, setQuizSeed] = useState<number>(() => Date.now());
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [doneCount, setDoneCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const fiveQs = useMemo(() => pickFive(quizSeed), [quizSeed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checked));
    } catch {
      // ignore storage errors
    }
  }, [checked]);

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const requiredIds = useMemo(
    () =>
      CHECKLIST_GROUPS.flatMap((g) => g.items)
        .filter((it) => !it.optional)
        .map((it) => it.id),
    []
  );
  const readyCount = requiredIds.filter((id) => checked[id]).length;
  const totalRequired = requiredIds.length; // 9

  const ringR = 16;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - readyCount / totalRequired);

  const activeTimeline = TIMELINES[shift];

  const startWarmup = (freshShuffle = false) => {
    if (freshShuffle) {
      setQuizSeed(Date.now() + Math.floor(Math.random() * 999));
    }
    setQIdx(0);
    setPicked(null);
    setDoneCount(0);
    setQuizFinished(false);
    setQuizOpen(true);
  };

  const currentQ = fiveQs[qIdx];

  const handleNextQ = () => {
    if (qIdx >= fiveQs.length - 1) {
      setQuizFinished(true);
    } else {
      setQIdx((i) => i + 1);
      setPicked(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 pb-16 pt-4 text-slate-100">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
        <button
          type="button"
          onClick={() => onNavigate?.("home")}
          className="hover:text-white transition"
        >
          Home
        </button>
        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
        <button
          type="button"
          onClick={() => onNavigate?.("calculation-gym")}
          className="hover:text-white transition"
        >
          Learn
        </button>
        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
        <span className="text-slate-200">Exam day</span>
      </nav>

      {/* Hero Title */}
      <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl">
        Exam morning:{" "}
        <span className="text-[#c8ff00]">five easy ones</span>, then go
      </h1>

      {/* Shift Selector + Vertical Timeline */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d121c] p-5 shadow-xl space-y-5">
        <div className="inline-flex rounded-full border border-slate-800 bg-[#121826] p-1">
          <button
            type="button"
            onClick={() => setShift("morning")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
              shift === "morning"
                ? "bg-white text-[#0b1019] shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Morning · 9 to 12
          </button>
          <button
            type="button"
            onClick={() => setShift("evening")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
              shift === "evening"
                ? "bg-white text-[#0b1019] shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Evening · 3 to 6
          </button>
        </div>

        <p className="text-sm font-medium text-amber-200/90">{activeTimeline.helper}</p>

        {/* Vertical Timeline */}
        <div className="relative pl-1">
          <div
            className="absolute bottom-4 left-[19px] top-4 w-[2px] bg-gradient-to-b from-slate-600/60 via-amber-400/50 to-slate-700/40"
            aria-hidden="true"
          />
          <ul className="space-y-5">
            {activeTimeline.rows.map((row) => (
              <li key={row.time} className="relative flex items-center gap-4">
                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center">
                  {row.active ? (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-[#1b1506] shadow-[0_0_24px_rgba(251,191,36,0.65)]">
                      <Sun className="h-4 w-4 stroke-[2.4]" />
                    </span>
                  ) : (
                    <span className="h-3 w-3 rounded-full bg-slate-400 ring-4 ring-[#0d121c]" />
                  )}
                </div>
                <div className="flex items-baseline gap-5">
                  <span
                    className={`w-[72px] shrink-0 font-display text-sm font-bold tabular-nums sm:text-base ${
                      row.active ? "text-[#c8ff00]" : "text-white"
                    }`}
                  >
                    {row.time}
                  </span>
                  <span
                    className={`text-sm font-semibold sm:text-base ${
                      row.active ? "text-[#c8ff00]" : "text-slate-300"
                    }`}
                  >
                    {row.label}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Five Easy Ones Card */}
      <section className="rounded-3xl border border-[#c8ff00]/25 bg-gradient-to-br from-[#19210b] via-[#111711] to-[#0d121a] p-5 shadow-xl space-y-4">
        {!quizOpen ? (
          <>
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-extrabold text-white">
                Five easy ones
              </h2>
              <p className="text-sm text-slate-400">
                On the way or in the queue. Nothing is marked, nothing is saved.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startWarmup(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c8ff00] px-6 py-3.5 text-sm font-extrabold text-[#0b1019] shadow-lg shadow-[#c8ff00]/20 transition hover:bg-[#d6ff3d] active:scale-[0.99]"
            >
              <Play className="h-4 w-4" />
              Start the five
            </button>
          </>
        ) : quizFinished ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#c8ff00]/20 text-[#c8ff00]">
              <Sun className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl font-extrabold text-white">
                All warmed up. Go crush it.
              </h3>
              <p className="text-xs text-slate-400">
                You stepped through {doneCount} calm warm-up answers. Nothing was saved — now put
                your phone away and breathe.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startWarmup(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#c8ff00] px-5 py-2.5 text-xs font-extrabold text-[#0b1019] hover:bg-[#d6ff3d]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Five more easy ones
              </button>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[#c8ff00]">
                  {qIdx + 1} of 5
                </span>
                <span className="text-slate-400">{currentQ.subject}</span>
              </div>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                className="text-xs font-medium text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <p className="text-base font-bold leading-snug text-white">{currentQ.prompt}</p>

            <div className="grid gap-2">
              {currentQ.options.map((opt, idx) => {
                const answered = picked !== null;
                const isRight = idx === currentQ.correctIdx;
                const isPicked = idx === picked;
                let cls =
                  "border-slate-700/80 bg-[#121922] text-slate-200 hover:border-slate-500";
                if (answered) {
                  if (isRight) {
                    cls = "border-emerald-400 bg-emerald-500/15 text-emerald-200";
                  } else if (isPicked) {
                    cls = "border-amber-400/70 bg-amber-500/10 text-amber-200";
                  } else {
                    cls = "border-slate-800 bg-[#0d121a] text-slate-500";
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setPicked(idx);
                      setDoneCount((c) => c + 1);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${cls}`}
                  >
                    <span>{opt}</span>
                    {answered && isRight && <Check className="h-4 w-4 text-emerald-300" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-black/25 p-3">
                <p className="text-xs leading-relaxed text-slate-300">{currentQ.note}</p>
                <button
                  type="button"
                  onClick={handleNextQ}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#c8ff00] px-4 py-2.5 text-xs font-extrabold text-[#0b1019] hover:bg-[#d6ff3d]"
                >
                  {qIdx >= fiveQs.length - 1 ? "Finish warm-up" : "Next easy one"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Before You Leave Checklist */}
      <section className="rounded-3xl border border-slate-800 bg-[#0d121c] p-5 shadow-xl space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="relative h-11 w-11 shrink-0">
            <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90">
              <circle
                cx="20"
                cy="20"
                r={ringR}
                fill="none"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="3.5"
              />
              <circle
                cx="20"
                cy="20"
                r={ringR}
                fill="none"
                stroke="#c8ff00"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">Before you leave</h2>
            <p className="text-xs font-medium text-slate-400">
              {readyCount} of {totalRequired} ready
            </p>
          </div>
          {readyCount > 0 && (
            <button
              type="button"
              onClick={() => setChecked({})}
              className="ml-auto text-[11px] font-medium text-slate-500 underline underline-offset-2 hover:text-slate-300"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-6">
          {CHECKLIST_GROUPS.map((group) => (
            <div key={group.label} className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {group.label}
              </div>
              <div className="divide-y divide-slate-800/80">
                {group.items.map((item) => {
                  const isChecked = !!checked[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-start gap-3.5 py-3.5 text-left transition hover:bg-white/[0.02] rounded-xl px-1 -mx-1"
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                          isChecked
                            ? "border-[#c8ff00] bg-[#c8ff00] text-[#0b1019]"
                            : "border-slate-600/90 bg-transparent text-transparent"
                        }`}
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </span>
                      <div className="space-y-0.5">
                        <div
                          className={`text-sm font-bold leading-snug transition sm:text-[15px] ${
                            isChecked ? "text-slate-400 line-through" : "text-white"
                          }`}
                        >
                          {item.title}
                          {item.italicSuffix && (
                            <span className="ml-1.5 text-xs font-normal italic text-slate-400 no-underline">
                              {item.italicSuffix}
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800/90 pt-4 text-xs leading-relaxed text-slate-400">
          From NTA&apos;s Information Bulletin for JEE Main 2027 (24 October 2026). Your own admit
          card has the last word.
          <div className="mt-1">
            <a
              href="https://jeemain.nta.nic.in"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-200 underline decoration-slate-500 underline-offset-4 hover:text-[#c8ff00]"
            >
              jeemain.nta.nic.in
            </a>
          </div>
        </div>
      </section>

      {/* Questions FAQ */}
      <section className="space-y-4 pt-2">
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c8ff00]">
            QUESTIONS
          </div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
            JEE Main exam day: what students ask
          </h2>
        </div>

        <div className="divide-y divide-slate-800 border-y border-slate-800">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 py-4 text-left"
                >
                  <span className="text-sm font-bold text-white sm:text-[15px]">{item.q}</span>
                  <span
                    className={`shrink-0 text-[#c8ff00] transition-transform ${
                      open ? "rotate-0" : "rotate-45"
                    }`}
                  >
                    <X className="h-4 w-4 stroke-[2.5]" />
                  </span>
                </button>
                {open && (
                  <p className="pb-4 text-sm leading-relaxed text-slate-400">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
