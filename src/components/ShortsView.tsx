import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Share2,
  Target,
  X,
} from "lucide-react";
import {
  getAllStudyShorts,
  type ShortGraphKind,
  type StudyShortItem,
} from "../data/shortsEngine";

const SAVED_SHORTS_KEY = "padho_saved_shorts_v1";

type SubjectFilter = "All" | "Physics" | "Chemistry" | "Maths";

interface ShortsViewProps {
  onClose: () => void;
  isHi?: boolean;
  onAwardXp?: (xp: number) => void;
}

function readSavedShorts(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(SAVED_SHORTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeSavedShorts(map: Record<string, boolean>) {
  try {
    window.localStorage.setItem(SAVED_SHORTS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function ShortGraphSvg({ kind }: { kind: ShortGraphKind }) {
  const strokeLime = "#d4ff00";
  const strokePink = "#fb7185";
  const strokeSky = "#38bdf8";
  const strokeAmber = "#fbbf24";
  const strokeAxis = "#94a3b8";

  const grid = (
    <g stroke="rgba(148,163,184,0.12)" strokeWidth="1">
      <line x1="88" y1="24" x2="88" y2="205" />
      <line x1="146" y1="24" x2="146" y2="205" />
      <line x1="204" y1="24" x2="204" y2="205" />
      <line x1="262" y1="24" x2="262" y2="205" />
      <line x1="34" y1="68" x2="294" y2="68" />
      <line x1="34" y1="114" x2="294" y2="114" />
      <line x1="34" y1="160" x2="294" y2="160" />
    </g>
  );

  switch (kind) {
    case "v-t-ball":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Velocity time graph for ball thrown upward">
          {grid}
          {/* vertical axis v */}
          <line x1="38" y1="208" x2="38" y2="18" stroke={strokeAxis} strokeWidth="2" />
          <path d="M33 26 L38 16 L43 26" fill="none" stroke={strokeAxis} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="20" y="25" fill="#f8fafc" fontSize="14" fontWeight="700">v</text>

          {/* horizontal axis t */}
          <line x1="38" y1="114" x2="298" y2="114" stroke={strokeAxis} strokeWidth="2" />
          <path d="M290 109 L300 114 L290 119" fill="none" stroke={strokeAxis} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="288" y="99" fill="#f8fafc" fontSize="14" fontWeight="700">t</text>

          {/* dashed pink speed V-shape trap */}
          <line x1="166" y1="114" x2="292" y2="38" stroke={strokePink} strokeWidth="3.2" strokeDasharray="8 7" strokeLinecap="round" />

          {/* true lime straight line right through zero */}
          <line x1="38" y1="36" x2="294" y2="192" stroke={strokeLime} strokeWidth="4" strokeLinecap="round" />

          {/* top label */}
          <text x="166" y="136" textAnchor="middle" fill="#e2e8f0" fontSize="14" fontWeight="600">top</text>
        </svg>
      );

    case "rc-charge":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="RC charging curve">
          {grid}
          <line x1="38" y1="194" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="194" x2="296" y2="194" stroke={strokeAxis} strokeWidth="2" />
          <text x="18" y="28" fill="#f8fafc" fontSize="14" fontWeight="700">q</text>
          <text x="286" y="214" fill="#f8fafc" fontSize="14" fontWeight="700">t</text>
          {/* asymptote CV */}
          <line x1="38" y1="48" x2="292" y2="48" stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" strokeDasharray="6 5" />
          <text x="44" y="40" fill="#cbd5e1" fontSize="11" fontWeight="600">q_max = CV</text>
          {/* wrong linear ramp */}
          <line x1="38" y1="194" x2="170" y2="48" stroke={strokePink} strokeWidth="2.8" strokeDasharray="7 6" />
          {/* true exponential */}
          <path d="M38 194 C 78 112, 130 62, 290 52" fill="none" stroke={strokeLime} strokeWidth="4" strokeLinecap="round" />
          {/* tau marker */}
          <line x1="112" y1="194" x2="112" y2="100" stroke={strokeSky} strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="112" cy="100" r="4.5" fill={strokeLime} />
          <text x="112" y="212" textAnchor="middle" fill={strokeSky} fontSize="11" fontWeight="700">τ = RC</text>
          <text x="122" y="104" fill="#e2e8f0" fontSize="11" fontWeight="600">63.2%</text>
        </svg>
      );

    case "photoelectric":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Photoelectric Kmax vs frequency">
          {grid}
          <line x1="42" y1="202" x2="42" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="32" y1="168" x2="296" y2="168" stroke={strokeAxis} strokeWidth="2" />
          <text x="12" y="28" fill="#f8fafc" fontSize="12" fontWeight="700">K_max</text>
          <text x="288" y="188" fill="#f8fafc" fontSize="14" fontWeight="700">ν</text>
          {/* Metal A */}
          <line x1="92" y1="168" x2="218" y2="42" stroke={strokeLime} strokeWidth="3.8" strokeLinecap="round" />
          {/* Metal B parallel */}
          <line x1="156" y1="168" x2="282" y2="42" stroke={strokeSky} strokeWidth="3.5" strokeLinecap="round" />
          {/* Wrong steeper line */}
          <line x1="92" y1="168" x2="178" y2="30" stroke={strokePink} strokeWidth="2.4" strokeDasharray="6 6" />
          <text x="92" y="186" textAnchor="middle" fill={strokeLime} fontSize="11" fontWeight="700">ν₀₁</text>
          <text x="156" y="186" textAnchor="middle" fill={strokeSky} fontSize="11" fontWeight="700">ν₀₂</text>
          <text x="220" y="34" fill="#e2e8f0" fontSize="11" fontWeight="600">slope = h</text>
        </svg>
      );

    case "resonance":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="LCR resonance curve">
          {grid}
          <line x1="38" y1="192" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="192" x2="296" y2="192" stroke={strokeAxis} strokeWidth="2" />
          <text x="18" y="28" fill="#f8fafc" fontSize="14" fontWeight="700">I</text>
          <text x="286" y="212" fill="#f8fafc" fontSize="14" fontWeight="700">ω</text>
          <line x1="166" y1="36" x2="166" y2="192" stroke="rgba(212,255,0,0.4)" strokeWidth="1.5" strokeDasharray="5 5" />
          {/* Small R sharp peak */}
          <path d="M46 184 Q 130 178, 166 40 Q 202 178, 286 184" fill="none" stroke={strokeLime} strokeWidth="3.8" strokeLinecap="round" />
          {/* Large R flat peak */}
          <path d="M46 186 Q 116 146, 166 112 Q 216 146, 286 186" fill="none" stroke={strokeSky} strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" />
          <text x="166" y="210" textAnchor="middle" fill={strokeLime} fontSize="12" fontWeight="700">ω₀ = 1/√LC</text>
          <text x="200" y="54" fill={strokeLime} fontSize="11" fontWeight="600">Low R</text>
          <text x="218" y="114" fill={strokeSky} fontSize="11" fontWeight="600">High R</text>
        </svg>
      );

    case "shm-ax":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="SHM acceleration vs displacement">
          {grid}
          <line x1="166" y1="205" x2="166" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="34" y1="114" x2="298" y2="114" stroke={strokeAxis} strokeWidth="2" />
          <text x="174" y="28" fill="#f8fafc" fontSize="13" fontWeight="700">a</text>
          <text x="288" y="102" fill="#f8fafc" fontSize="13" fontWeight="700">x</text>
          {/* wrong positive slope */}
          <line x1="68" y1="184" x2="264" y2="44" stroke={strokePink} strokeWidth="2.6" strokeDasharray="7 6" />
          {/* true negative slope */}
          <line x1="68" y1="44" x2="264" y2="184" stroke={strokeLime} strokeWidth="4" strokeLinecap="round" />
          <text x="72" y="36" fill={strokeLime} fontSize="11" fontWeight="700">−A</text>
          <text x="256" y="198" fill={strokeLime} fontSize="11" fontWeight="700">+A</text>
          <text x="220" y="140" fill="#e2e8f0" fontSize="11" fontWeight="600">slope = −ω²</text>
        </svg>
      );

    case "first-order":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="First order kinetics ln A vs t">
          {grid}
          <line x1="38" y1="194" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="194" x2="296" y2="194" stroke={strokeAxis} strokeWidth="2" />
          <text x="4" y="28" fill="#f8fafc" fontSize="12" fontWeight="700">ln[A]</text>
          <text x="286" y="212" fill="#f8fafc" fontSize="14" fontWeight="700">t</text>
          {/* true straight line */}
          <line x1="38" y1="42" x2="282" y2="178" stroke={strokeLime} strokeWidth="4" strokeLinecap="round" />
          {/* curve trap */}
          <path d="M38 42 Q 112 162, 282 184" fill="none" stroke={strokePink} strokeWidth="2.6" strokeDasharray="7 6" />
          <text x="48" y="38" fill="#e2e8f0" fontSize="11" fontWeight="600">ln[A]₀</text>
          <text x="195" y="114" fill={strokeLime} fontSize="11" fontWeight="700">slope = −k</text>
        </svg>
      );

    case "boyle-pv":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Isothermal vs Adiabatic PV graph">
          {grid}
          <line x1="38" y1="194" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="194" x2="296" y2="194" stroke={strokeAxis} strokeWidth="2" />
          <text x="18" y="28" fill="#f8fafc" fontSize="14" fontWeight="700">P</text>
          <text x="286" y="212" fill="#f8fafc" fontSize="14" fontWeight="700">V</text>
          {/* Isothermal */}
          <path d="M74 44 C 110 92, 168 122, 280 138" fill="none" stroke={strokeSky} strokeWidth="3.2" strokeLinecap="round" />
          {/* Adiabatic steeper */}
          <path d="M74 44 C 98 118, 154 156, 280 176" fill="none" stroke={strokeLime} strokeWidth="4" strokeLinecap="round" />
          <circle cx="74" cy="44" r="4.5" fill="#f8fafc" />
          <text x="194" y="118" fill={strokeSky} fontSize="11" fontWeight="700">Isothermal</text>
          <text x="182" y="176" fill={strokeLime} fontSize="11" fontWeight="700">Adiabatic (γ×steeper)</text>
        </svg>
      );

    case "diode-iv":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="PN diode IV characteristic">
          {grid}
          <line x1="156" y1="205" x2="156" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="32" y1="138" x2="296" y2="138" stroke={strokeAxis} strokeWidth="2" />
          <text x="164" y="28" fill="#f8fafc" fontSize="13" fontWeight="700">I</text>
          <text x="286" y="156" fill="#f8fafc" fontSize="13" fontWeight="700">V</text>
          {/* wrong straight ohm line */}
          <line x1="56" y1="196" x2="262" y2="44" stroke={strokePink} strokeWidth="2.2" strokeDasharray="6 6" />
          {/* true diode curve */}
          <path d="M62 198 L 68 144 L 204 137 C 228 134, 240 94, 250 32" fill="none" stroke={strokeLime} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="212" y="156" fill={strokeLime} fontSize="10.5" fontWeight="700">0.7V (Si)</text>
          <text x="48" y="208" fill={strokeSky} fontSize="10" fontWeight="600">Breakdown</text>
        </svg>
      );

    case "binding-energy":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Binding energy per nucleon vs mass number">
          {grid}
          <line x1="38" y1="194" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="194" x2="296" y2="194" stroke={strokeAxis} strokeWidth="2" />
          <text x="6" y="28" fill="#f8fafc" fontSize="11" fontWeight="700">BE/A</text>
          <text x="286" y="212" fill="#f8fafc" fontSize="13" fontWeight="700">A</text>
          <path d="M46 176 L 64 114 L 88 90 L 122 48 C 165 46, 224 62, 286 78" fill="none" stroke={strokeLime} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="122" cy="48" r="5" fill={strokeAmber} />
          <text x="122" y="34" textAnchor="middle" fill={strokeAmber} fontSize="11" fontWeight="700">Fe-56 (8.75 MeV)</text>
          <text x="58" y="212" fill={strokeSky} fontSize="10" fontWeight="600">Fusion →</text>
          <text x="218" y="212" fill={strokePink} fontSize="10" fontWeight="600">← Fission</text>
        </svg>
      );

    case "stress-strain":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Stress vs strain curve">
          {grid}
          <line x1="38" y1="194" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="194" x2="296" y2="194" stroke={strokeAxis} strokeWidth="2" />
          <text x="6" y="28" fill="#f8fafc" fontSize="11" fontWeight="700">Stress</text>
          <text x="256" y="214" fill="#f8fafc" fontSize="11" fontWeight="700">Strain</text>
          <path d="M38 194 L 98 96 Q 112 72, 134 78 Q 186 24, 228 46 Q 256 62, 274 88" fill="none" stroke={strokeLime} strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="98" cy="96" r="4" fill={strokeSky} />
          <circle cx="134" cy="78" r="4" fill={strokeAmber} />
          <circle cx="274" cy="88" r="4.5" fill={strokePink} />
          <text x="62" y="88" fill={strokeSky} fontSize="10" fontWeight="700">Prop.</text>
          <text x="134" y="96" textAnchor="middle" fill={strokeAmber} fontSize="10" fontWeight="700">Yield</text>
          <text x="266" y="108" textAnchor="middle" fill={strokePink} fontSize="10" fontWeight="700">Fracture</text>
        </svg>
      );

    case "blackbody":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Blackbody radiation spectrum">
          {grid}
          <line x1="38" y1="194" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="194" x2="296" y2="194" stroke={strokeAxis} strokeWidth="2" />
          <text x="14" y="28" fill="#f8fafc" fontSize="12" fontWeight="700">E_λ</text>
          <text x="286" y="212" fill="#f8fafc" fontSize="13" fontWeight="700">λ</text>
          {/* Lower temp T1 */}
          <path d="M44 192 C 88 184, 134 114, 178 122 C 218 130, 248 182, 290 190" fill="none" stroke={strokeSky} strokeWidth="3" />
          {/* Higher temp T2 peak left & taller */}
          <path d="M44 192 C 74 176, 94 38, 118 42 C 154 48, 198 164, 286 188" fill="none" stroke={strokeLime} strokeWidth="3.8" />
          <text x="122" y="32" textAnchor="middle" fill={strokeLime} fontSize="11" fontWeight="700">T₂ &gt; T₁ (peak left)</text>
          <text x="196" y="114" fill={strokeSky} fontSize="11" fontWeight="700">T₁</text>
        </svg>
      );

    case "projectile-yx":
      return (
        <svg viewBox="0 0 320 225" className="w-full h-auto max-h-[260px]" aria-label="Projectile trajectory">
          {grid}
          <line x1="38" y1="192" x2="38" y2="20" stroke={strokeAxis} strokeWidth="2" />
          <line x1="38" y1="192" x2="296" y2="192" stroke={strokeAxis} strokeWidth="2" />
          <text x="18" y="28" fill="#f8fafc" fontSize="13" fontWeight="700">y</text>
          <text x="286" y="212" fill="#f8fafc" fontSize="13" fontWeight="700">x</text>
          {/* 45 deg curve: R = 4H */}
          <path d="M38 192 Q 162 28, 286 192" fill="none" stroke={strokeSky} strokeWidth="2.8" strokeDasharray="6 5" />
          {/* R = H curve (76 deg) */}
          <path d="M38 192 Q 94 -34, 150 192" fill="none" stroke={strokeLime} strokeWidth="3.8" />
          <text x="208" y="120" fill={strokeSky} fontSize="11" fontWeight="700">45° → R = 4H</text>
          <text x="122" y="64" fill={strokeLime} fontSize="11" fontWeight="700">76° → R = H</text>
        </svg>
      );
  }
}

function renderFormattedFormula(expr: string, id: string) {
  if (id === "short-feat-m-0") {
    return (
      <div className="text-center font-serif tracking-wide text-white space-y-5">
        <div className="text-[28px] sm:text-[34px] leading-tight">
          <span className="not-italic">lim</span>{" "}
          <span className="italic">f</span>
          <sup className="italic text-[19px] sm:text-[22px] -top-3 relative ml-0.5">g</sup>
          <span className="mx-2">=</span>
          <span className="italic">e</span>
          <sup className="text-[17px] sm:text-[20px] -top-3.5 relative ml-0.5">
            lim(<span className="italic">f</span>−1)<span className="italic">g</span>
          </sup>
        </div>
        <div className="text-[22px] sm:text-[26px] text-slate-100/95 font-serif">
          (<span className="italic">f</span> → 1, <span className="italic">g</span> → ∞)
        </div>
      </div>
    );
  }

  return (
    <div className="text-center font-serif text-[22px] sm:text-[27px] leading-snug tracking-wide text-white break-words">
      {expr}
    </div>
  );
}

function getCardTheme(short: StudyShortItem) {
  if (short.layout === "reaction") {
    return {
      bg: "radial-gradient(ellipse 92% 55% at 50% 6%, rgba(16, 120, 82, 0.44) 0%, rgba(5, 34, 24, 0.56) 44%, #030606 82%)",
      eyebrow: "text-emerald-400",
    };
  }
  if (short.layout === "graph") {
    return {
      bg: "radial-gradient(ellipse 92% 55% at 50% 6%, rgba(18, 92, 128, 0.48) 0%, rgba(6, 24, 38, 0.56) 44%, #030608 82%)",
      eyebrow: "text-sky-400",
    };
  }
  if (short.layout === "formula") {
    if (short.subject === "Maths") {
      return {
        bg: "radial-gradient(ellipse 92% 55% at 50% 6%, rgba(132, 102, 12, 0.44) 0%, rgba(30, 22, 4, 0.58) 44%, #050504 82%)",
        eyebrow: "text-amber-400",
        boxBorder: "border-amber-400/25",
        boxGlow: "rgba(245, 158, 11, 0.14)",
      };
    }
    if (short.subject === "Physics") {
      return {
        bg: "radial-gradient(ellipse 92% 55% at 50% 6%, rgba(14, 104, 148, 0.44) 0%, rgba(6, 26, 42, 0.58) 44%, #03060a 82%)",
        eyebrow: "text-sky-400",
        boxBorder: "border-sky-400/25",
        boxGlow: "rgba(56, 189, 248, 0.14)",
      };
    }
    return {
      bg: "radial-gradient(ellipse 92% 55% at 50% 6%, rgba(16, 118, 90, 0.44) 0%, rgba(6, 30, 24, 0.58) 44%, #030706 82%)",
      eyebrow: "text-emerald-400",
      boxBorder: "border-emerald-400/25",
      boxGlow: "rgba(16, 185, 129, 0.14)",
    };
  }
  // trap / exception
  return {
    bg: "radial-gradient(ellipse 92% 55% at 50% 6%, rgba(136, 42, 74, 0.40) 0%, rgba(28, 8, 18, 0.58) 44%, #050407 82%)",
    eyebrow: "text-rose-300",
  };
}

export const ShortsView: React.FC<ShortsViewProps> = ({
  onClose,
  isHi = false,
  onAwardXp,
}) => {
  const allShorts = useMemo(() => getAllStudyShorts(), []);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>(() =>
    readSavedShorts()
  );
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("All");
  const [index, setIndex] = useState(0);
  const [pyqOpen, setPyqOpen] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const touchStartYRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);

  const savedCount = useMemo(
    () => Object.values(savedMap).filter(Boolean).length,
    [savedMap]
  );

  const deck = useMemo(() => {
    return allShorts.filter((item) => {
      if (showSavedOnly && !savedMap[item.id]) return false;
      if (subjectFilter !== "All" && item.subject !== subjectFilter) return false;
      return true;
    });
  }, [allShorts, savedMap, showSavedOnly, subjectFilter]);

  useEffect(() => {
    if (deck.length === 0) {
      setIndex(0);
    } else if (index >= deck.length) {
      setIndex(deck.length - 1);
    }
  }, [deck.length, index]);

  const current = deck[index] ?? null;

  const goNext = useCallback(() => {
    if (pyqOpen || deck.length === 0) return;
    setSelectedOpt(null);
    setIndex((prev) => (prev + 1 < deck.length ? prev + 1 : 0));
  }, [pyqOpen, deck.length]);

  const goPrev = useCallback(() => {
    if (pyqOpen || deck.length === 0) return;
    setSelectedOpt(null);
    setIndex((prev) => (prev - 1 >= 0 ? prev - 1 : deck.length - 1));
  }, [pyqOpen, deck.length]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pyqOpen) {
          setPyqOpen(false);
          setSelectedOpt(null);
        } else {
          onClose();
        }
      } else if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, onClose, pyqOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (pyqOpen) return;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pyqOpen || touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const delta = touchStartYRef.current - endY;
    touchStartYRef.current = null;
    if (delta > 45) goNext();
    else if (delta < -45) goPrev();
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (pyqOpen) return;
    const now = Date.now();
    if (now - wheelLockRef.current < 260) return;
    if (Math.abs(e.deltaY) < 28) return;
    wheelLockRef.current = now;
    if (e.deltaY > 0) goNext();
    else goPrev();
  };

  const toggleSave = (id: string) => {
    setSavedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next[id]) delete next[id];
      writeSavedShorts(next);
      return next;
    });
  };

  const handleShare = async (item: StudyShortItem) => {
    const text = `${item.title} (${item.categoryTag})\n${
      item.formulaMain ? `${item.formulaMain}\n` : ""
    }${
      item.reactant && item.reagent && item.product
        ? `${item.reactant} --(${item.reagent})--> ${item.product}\n`
        : ""
    }${item.rightTruth ? `✓ ${item.rightTruth}\n` : ""}${item.takeaway}\n\n— padho Learn Pro Shorts`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text });
        return;
      }
    } catch {
      // fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
      setShareToast(isHi ? "कॉपी हो गया!" : "Copied!");
      window.setTimeout(() => setShareToast(null), 1600);
    } catch {
      setShareToast(isHi ? "शेयर तैयार" : "Ready");
      window.setTimeout(() => setShareToast(null), 1600);
    }
  };

  const handleAnswerPyq = (optIdx: number) => {
    if (!current || selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === current.pyq.correctIdx && onAwardXp) {
      onAwardXp(5);
    }
  };

  // Segmented story progress bars (10 visible segments)
  const SEGMENTS = 10;
  const activeSeg = deck.length > 0 ? index % SEGMENTS : 0;

  const theme = current ? getCardTheme(current) : null;
  const isSaved = current ? Boolean(savedMap[current.id]) : false;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black text-white overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      role="dialog"
      aria-modal="true"
      aria-label="Study Shorts"
    >
      {/* Reel Frame: full screen on mobile, phone-proportioned centered column on desktop */}
      <div
        className="relative flex h-full w-full max-w-[460px] flex-col justify-between overflow-hidden transition-[background] duration-300 md:border-x md:border-white/10"
        style={{
          background:
            theme?.bg ??
            "radial-gradient(ellipse 90% 55% at 50% 8%, rgba(30,41,59,0.5), #030608 82%)",
        }}
      >
        {/* TOP CHROME: Progress segments + pills + close */}
        <div className="relative z-20 px-4 pt-3 pb-2 space-y-3">
          {/* 10 Story Progress Bars */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: SEGMENTS }).map((_, i) => (
              <div
                key={i}
                className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/20"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    i < activeSeg
                      ? "w-full bg-white/90"
                      : i === activeSeg
                      ? "w-full bg-[#d4ff00]"
                      : "w-0"
                  }`}
                />
              </div>
            ))}
          </div>

          {/* All Shorts / Saved + Close button */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => {
                  setShowSavedOnly(false);
                  setIndex(0);
                  setSelectedOpt(null);
                }}
                className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors whitespace-nowrap ${
                  !showSavedOnly
                    ? "bg-white text-[#070a0f]"
                    : "bg-white/10 text-slate-200 hover:bg-white/15"
                }`}
              >
                {isHi
                  ? `${allShorts.length} Shorts`
                  : `${allShorts.length} shorts`}
              </button>
              <button
                onClick={() => {
                  setShowSavedOnly(true);
                  setIndex(0);
                  setSelectedOpt(null);
                }}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  showSavedOnly
                    ? "bg-white text-[#070a0f]"
                    : "bg-white/10 text-slate-200 hover:bg-white/15"
                }`}
              >
                {isHi ? "सेव किए" : "Saved"}
                {savedCount > 0 ? ` (${savedCount})` : ""}
              </button>
            </div>

            <button
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22 transition-colors"
              aria-label="Close Shorts"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Compact subject filter strip */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(["All", "Chemistry", "Physics", "Maths"] as SubjectFilter[]).map(
                (sub) => (
                  <button
                    key={sub}
                    onClick={() => {
                      setSubjectFilter(sub);
                      setIndex(0);
                      setSelectedOpt(null);
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap border ${
                      subjectFilter === sub
                        ? "border-white/35 bg-white/15 text-white"
                        : "border-transparent bg-transparent text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {sub}
                  </button>
                )
              )}
            </div>
            {deck.length > 0 && (
              <span className="shrink-0 text-[11px] font-medium tabular-nums text-slate-400">
                {index + 1} / {deck.length}
              </span>
            )}
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        {!current ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-slate-300">
              <Bookmark className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-white">
              {showSavedOnly
                ? isHi
                  ? "अभी कोई Short सेव नहीं है"
                  : "No saved shorts yet"
                : isHi
                ? "कोई Short नहीं मिला"
                : "No shorts found"}
            </h2>
            <p className="mt-2 text-sm text-slate-400 max-w-xs">
              {showSavedOnly
                ? isHi
                  ? "किसी भी Short पर बुकमार्क आइकन दबाकर रिवीज़न के लिए सेव करें।"
                  : "Tap the bookmark icon on any Short to save it for quick revision."
                : isHi
                ? "दूसरा विषय चुनें या सभी Shorts देखें।"
                : "Switch subject filter to browse all study shorts."}
            </p>
            <button
              onClick={() => {
                setShowSavedOnly(false);
                setSubjectFilter("All");
                setIndex(0);
              }}
              className="mt-5 rounded-full bg-[#d4ff00] px-5 py-2.5 text-sm font-bold text-[#0b1000]"
            >
              {isHi ? "सभी Shorts देखें" : "Explore all shorts"}
            </button>
          </div>
        ) : (
          <div
            key={current.id}
            className="relative z-10 flex flex-1 flex-col justify-center px-5 py-4 overflow-y-auto no-scrollbar animate-[fadeIn_0.22s_ease-out]"
          >
            {/* Eyebrow */}
            <div
              className={`text-[13px] font-semibold tracking-wide ${theme?.eyebrow}`}
            >
              {current.categoryTag}
            </div>

            {/* Headline */}
            <h1 className="mt-1.5 font-display text-[32px] sm:text-[36px] font-bold leading-[1.08] tracking-tight text-white">
              {current.title}
            </h1>

            {/* --- LAYOUT 1: REACTION (Ozonolysis style) --- */}
            {current.layout === "reaction" && (
              <div className="mt-6 space-y-4">
                <div className="w-full rounded-2xl border border-white/15 bg-white/[0.05] px-5 py-4 text-center text-[19px] font-bold text-white shadow-inner">
                  {current.reactant}
                </div>

                <div className="flex items-center justify-center gap-3">
                  <ArrowDown className="h-6 w-6 text-emerald-400 stroke-[2.8]" />
                  <span className="rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-[14px] font-bold text-white">
                    {current.reagent}
                  </span>
                </div>

                <div className="w-full rounded-2xl border border-emerald-400/85 bg-emerald-500/[0.11] px-5 py-4 text-center text-[19px] font-bold text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.20)]">
                  {current.product}
                </div>

                <p className="pt-2 text-[17px] leading-snug text-slate-100/95">
                  {current.takeaway}
                </p>
              </div>
            )}

            {/* --- LAYOUT 2: GRAPH TRAP (Ball thrown up: v-t style) --- */}
            {current.layout === "graph" && current.graphKind && (
              <div className="mt-4 space-y-4">
                <div className="w-full py-1">
                  <ShortGraphSvg kind={current.graphKind} />
                </div>

                <div className="space-y-3 pt-1">
                  {current.wrongMyth && (
                    <div className="flex items-start gap-2.5">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400 stroke-[2.8]" />
                      <p className="text-[15px] leading-snug text-rose-200/80 line-through decoration-rose-400/80">
                        {current.wrongMyth}
                      </p>
                    </div>
                  )}
                  {current.rightTruth && (
                    <div className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#d4ff00] stroke-[3]" />
                      <p className="text-[15.5px] leading-snug text-slate-100">
                        {current.rightTruth}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* --- LAYOUT 3: FORMULA / STANDARD RESULT (1^∞ style) --- */}
            {current.layout === "formula" && (
              <div className="mt-6 space-y-5">
                <div
                  className={`relative w-full overflow-hidden rounded-[26px] border ${
                    theme?.boxBorder ?? "border-amber-400/25"
                  } px-5 py-9 sm:py-11`}
                  style={{
                    backgroundColor: "rgba(10, 14, 18, 0.72)",
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.055) 1px, transparent 1px)",
                    backgroundSize: "26px 26px",
                    boxShadow: `0 0 42px ${theme?.boxGlow ?? "rgba(245,158,11,0.12)"}`,
                  }}
                >
                  {renderFormattedFormula(current.formulaMain ?? "", current.id)}
                  {current.id !== "short-feat-m-0" && current.formulaCond && (
                    <div className="mt-4 text-center text-[14px] font-medium text-slate-300/90">
                      ({current.formulaCond})
                    </div>
                  )}
                </div>

                <p className="text-[17px] leading-snug text-slate-100/95">
                  {current.takeaway}
                </p>
              </div>
            )}

            {/* --- LAYOUT 4: EXAM TRAP / EXCEPTION --- */}
            {current.layout === "trap" && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.08] p-4 flex items-start gap-2.5">
                  <X className="mt-0.5 h-5 w-5 shrink-0 text-rose-400 stroke-[2.8]" />
                  <p className="text-[15.5px] leading-snug text-rose-200/85 line-through decoration-rose-400/80">
                    {current.wrongMyth}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#d4ff00]/45 bg-[#d4ff00]/[0.08] p-4 flex items-start gap-2.5 shadow-[0_0_24px_rgba(212,255,0,0.10)]">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#d4ff00] stroke-[3]" />
                  <p className="text-[16px] font-medium leading-snug text-white">
                    {current.rightTruth}
                  </p>
                </div>

                <p className="pt-1 text-[15px] leading-snug text-slate-300">
                  {current.takeaway}
                </p>
              </div>
            )}
          </div>
        )}

        {/* BOTTOM AREA: Swipe up cue + Lime Solve 1 PYQ + Bookmark + Share */}
        {current && (
          <div className="relative z-20 px-4 pb-5 pt-1 space-y-3">
            {/* Swipe up hint */}
            <button
              onClick={goNext}
              className="mx-auto flex flex-col items-center gap-0.5 text-slate-300/80 hover:text-white transition-colors"
              aria-label="Next Short"
            >
              <ChevronUp className="h-4 w-4 animate-bounce" />
              <span className="text-[12px] font-semibold tracking-wide">
                {isHi ? "ऊपर स्वाइप करें" : "Swipe up"}
              </span>
            </button>

            {/* Action Bar */}
            <div className="flex items-stretch gap-2.5">
              <button
                onClick={() => {
                  setSelectedOpt(null);
                  setPyqOpen(true);
                }}
                className="flex flex-1 items-center gap-3 rounded-2xl bg-[#d4ff00] px-4 py-3 text-left text-[#0a0f00] shadow-[0_6px_28px_rgba(212,255,0,0.22)] hover:brightness-95 active:scale-[0.99] transition-all"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/10">
                  <Target className="h-5 w-5 stroke-[2.5]" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[16px] font-extrabold tracking-tight">
                    {isHi ? "Solve 1 PYQ" : "Solve 1 PYQ"}
                  </span>
                  <span className="block text-[12px] font-semibold text-black/75 truncate">
                    {current.pyq.shiftTag}
                  </span>
                </span>
              </button>

              <button
                onClick={() => toggleSave(current.id)}
                className={`flex h-auto w-[58px] shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                  isSaved
                    ? "border-[#d4ff00]/60 bg-[#d4ff00]/15 text-[#d4ff00]"
                    : "border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.14]"
                }`}
                aria-label={isSaved ? "Remove from Saved" : "Save Short"}
              >
                <Bookmark
                  className="h-5 w-5"
                  fill={isSaved ? "currentColor" : "none"}
                />
              </button>

              <button
                onClick={() => handleShare(current)}
                className="relative flex h-auto w-[58px] shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.14] transition-colors"
                aria-label="Share Short"
              >
                <Share2 className="h-5 w-5" />
                {shareToast && (
                  <span className="absolute -top-8 right-0 rounded-lg bg-white px-2 py-0.5 text-[10px] font-bold text-slate-900 shadow whitespace-nowrap">
                    {shareToast}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Desktop floating Up/Down controls */}
        {deck.length > 1 && (
          <div className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-2.5">
            <button
              onClick={goPrev}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors"
              aria-label="Previous Short"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
            <button
              onClick={goNext}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors"
              aria-label="Next Short"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Interactive SOLVE 1 PYQ bottom sheet */}
        {pyqOpen && current && (
          <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 backdrop-blur-xs">
            <div className="w-full max-w-[460px] rounded-t-3xl border-t border-white/15 bg-[#0c1118] px-5 pt-4 pb-6 text-white shadow-2xl max-h-[82vh] overflow-y-auto">
              <div className="mx-auto mb-4 h-1 w-11 rounded-full bg-white/20" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#d4ff00]">
                    {current.pyq.shiftTag} · {current.subject}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-white">
                    {current.chapterName}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setPyqOpen(false);
                    setSelectedOpt(null);
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-slate-300 hover:bg-white/20"
                  aria-label="Close PYQ"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-slate-100 font-medium">
                {current.pyq.question}
              </p>

              <div className="mt-4 space-y-2.5">
                {current.pyq.options.map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isCorrect = idx === current.pyq.correctIdx;
                  const isChosen = idx === selectedOpt;

                  let cls =
                    "border-white/12 bg-white/[0.04] text-slate-100 hover:border-white/30 hover:bg-white/[0.08]";
                  if (answered) {
                    if (isCorrect) {
                      cls = "border-emerald-400 bg-emerald-500/18 text-emerald-200";
                    } else if (isChosen) {
                      cls = "border-rose-400 bg-rose-500/18 text-rose-200";
                    } else {
                      cls = "border-white/8 bg-white/[0.02] text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswerPyq(idx)}
                      disabled={answered}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-[14px] font-medium transition-colors ${cls}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1 break-words">{opt}</span>
                      {answered && isCorrect && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {answered && isChosen && !isCorrect && (
                        <X className="h-4 w-4 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="mt-4 rounded-2xl border border-white/12 bg-white/[0.05] p-3.5">
                  <div
                    className={`text-xs font-bold uppercase tracking-wide ${
                      selectedOpt === current.pyq.correctIdx
                        ? "text-emerald-400"
                        : "text-rose-300"
                    }`}
                  >
                    {selectedOpt === current.pyq.correctIdx
                      ? isHi
                        ? "सही जवाब! +5 XP"
                        : "Correct! +5 XP"
                      : isHi
                      ? "गलत — यह समझ लो:"
                      : "Not quite — Explanation:"}
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-200">
                    {current.pyq.explanation}
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  onClick={() => {
                    setPyqOpen(false);
                    setSelectedOpt(null);
                    setIndex((prev) =>
                      prev + 1 < deck.length ? prev + 1 : 0
                    );
                  }}
                  className="flex-1 rounded-xl bg-[#d4ff00] py-3 text-sm font-extrabold text-[#0a0f00] hover:brightness-95"
                >
                  {isHi ? "अगला Short →" : "Next Short →"}
                </button>
                <button
                  onClick={() => {
                    setPyqOpen(false);
                    setSelectedOpt(null);
                  }}
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/15"
                >
                  {isHi ? "बंद करें" : "Close"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
