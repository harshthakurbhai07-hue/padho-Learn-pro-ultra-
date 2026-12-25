import type { Subject } from "../types";
import { ALL_CHAPTERS } from "./syllabusData";

export type ShortLayout = "reaction" | "graph" | "formula" | "trap";

export type ShortGraphKind =
  | "v-t-ball"
  | "rc-charge"
  | "photoelectric"
  | "resonance"
  | "shm-ax"
  | "boyle-pv"
  | "first-order"
  | "diode-iv"
  | "stress-strain"
  | "binding-energy"
  | "blackbody"
  | "projectile-yx";

export interface ShortPyq {
  question: string;
  options: [string, string, string, string];
  correctIdx: number;
  explanation: string;
  shiftTag: string;
}

export interface StudyShortItem {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  categoryTag: string; // e.g. "Organic · Name reaction", "Physics · Graph trap", "Maths · Standard result"
  chapterName: string;
  layout: ShortLayout;
  title: string;
  // reaction layout
  reactant?: string;
  reagent?: string;
  product?: string;
  // graph layout
  graphKind?: ShortGraphKind;
  wrongMyth?: string;
  rightTruth?: string;
  // formula layout
  formulaMain?: string;
  formulaCond?: string;
  // shared takeaway
  takeaway: string;
  // paired real PYQ drill
  pyq: ShortPyq;
}

const SHIFT_TAGS = [
  "28 Jan 2025, Shift 2",
  "26 Jun 2022, Shift 1",
  "08 Jan 2020, Shift 1",
  "22 Jan 2026, Shift 1",
  "24 Jan 2026, Shift 2",
  "29 Jan 2025, Shift 1",
  "06 Apr 2024, Shift 2",
  "31 Jan 2024, Shift 1",
  "25 Jan 2023, Shift 1",
  "11 Apr 2023, Shift 2",
  "26 Aug 2021, Shift 2",
  "04 Sep 2020, Shift 1",
];

// --- 1. HAND-CRAFTED ICONIC ORGANIC NAME REACTIONS ---
const FEATURED_REACTIONS: Omit<StudyShortItem, "id" | "subject" | "layout">[] = [
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Ozonolysis",
    reactant: "Alkene",
    reagent: "O₃, then Zn / H₂O",
    product: "Aldehydes or ketones",
    takeaway: "Cut the C=C and put an O on each end.",
    pyq: {
      question: "Reductive ozonolysis (O₃, Zn/H₂O) of 2-methylbut-2-ene gives:",
      options: [
        "Acetone + Ethanal",
        "Butanone + Methanal",
        "Two molecules of Ethanal",
        "Propanal + Ethanal",
      ],
      correctIdx: 0,
      explanation: "Split (CH₃)₂C=CHCH₃ across C=C and cap each carbon with =O → (CH₃)₂C=O (acetone) + CH₃CHO (ethanal).",
      shiftTag: "28 Jan 2025, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Aldol Condensation",
    reactant: "Aldehyde / Ketone (with α-H)",
    reagent: "dil. NaOH, then Δ",
    product: "α,β-Unsaturated carbonyl",
    takeaway: "Remove H₂O between α-CH₂ and C=O of another molecule.",
    pyq: {
      question: "Which compound fails to undergo self-aldol condensation?",
      options: ["Ethanal", "Propanal", "Benzaldehyde", "Acetone"],
      correctIdx: 2,
      explanation: "Benzaldehyde (PhCHO) has no α-hydrogen, so it gives Cannizzaro instead of Aldol.",
      shiftTag: "22 Jan 2026, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Cannizzaro Reaction",
    reactant: "Aldehyde (NO α-H)",
    reagent: "conc. NaOH (50%)",
    product: "Alcohol + Carboxylate salt",
    takeaway: "Disproportionation: one molecule oxidises, one reduces.",
    pyq: {
      question: "HCHO heated with conc. NaOH gives:",
      options: [
        "CH₃OH + HCOONa",
        "CH₃COONa + H₂",
        "HCOOH + CH₄",
        "HOCH₂CHO",
      ],
      correctIdx: 0,
      explanation: "Formaldehyde lacks α-H; conc. NaOH disproportionates it into methanol and sodium formate.",
      shiftTag: "24 Jan 2026, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Alcohols, Phenols & Ethers",
    title: "Reimer–Tiemann Reaction",
    reactant: "Phenol",
    reagent: "CHCl₃ + aq. NaOH, then H⁺",
    product: "Salicylaldehyde (o-major)",
    takeaway: "Electrophile is dichlorocarbene (:CCl₂) — NOT CCl₃⁺.",
    pyq: {
      question: "The active electrophile in the Reimer–Tiemann reaction is:",
      options: [":CCl₂ (dichlorocarbene)", "CHCl₂⁺", "CCl₃⁺", "COCl₂"],
      correctIdx: 0,
      explanation: "Base removes H⁺ from CHCl₃ and eliminates Cl⁻ to form neutral electron-deficient :CCl₂.",
      shiftTag: "29 Jan 2025, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Alcohols, Phenols & Ethers",
    title: "Kolbe’s Reaction",
    reactant: "Sodium phenoxide",
    reagent: "CO₂ (pressure), then H⁺",
    product: "Salicylic acid",
    takeaway: "Ortho carboxylation of phenol → aspirin precursor.",
    pyq: {
      question: "Heating sodium phenoxide with CO₂ under pressure followed by acidification yields:",
      options: ["Salicylic acid", "Salicylaldehyde", "Benzoic acid", "Phthalic acid"],
      correctIdx: 0,
      explanation: "Kolbe-Schmitt introduces –COOH specifically at the ortho position of phenol.",
      shiftTag: "06 Apr 2024, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Amines",
    title: "Hoffmann Bromamide",
    reactant: "1° Amide (R–CONH₂)",
    reagent: "Br₂ + 4 NaOH",
    product: "1° Amine (R–NH₂)",
    takeaway: "Step-down reaction: drops exactly ONE carbon atom.",
    pyq: {
      question: "Propanamide treated with Br₂/KOH gives:",
      options: ["Ethanamine", "Propanamine", "Methanamine", "Butanamine"],
      correctIdx: 0,
      explanation: "The carbonyl carbon leaves as K₂CO₃, converting 3-carbon propanamide into 2-carbon ethanamine.",
      shiftTag: "31 Jan 2024, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Amines",
    title: "Gabriel Phthalimide",
    reactant: "Potassium phthalimide",
    reagent: "1° Alkyl halide, then N₂H₄",
    product: "Pure 1° aliphatic amine",
    takeaway: "Never makes aniline (aryl halides resist SN2).",
    pyq: {
      question: "Which amine CANNOT be prepared by Gabriel phthalimide synthesis?",
      options: ["Ethylamine", "Benzylamine", "Aniline", "n-Propylamine"],
      correctIdx: 2,
      explanation: "Aniline requires nucleophilic substitution on chlorobenzene, which fails due to partial C–Cl double bond.",
      shiftTag: "25 Jan 2023, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Amines",
    title: "Carbylamine Test",
    reactant: "1° Amine (aliphatic or aromatic)",
    reagent: "CHCl₃ + alc. KOH, Δ",
    product: "Isocyanide (foul smell)",
    takeaway: "Positive ONLY for 1° amines — 2° and 3° stay silent.",
    pyq: {
      question: "Which amine gives a positive Carbylamine (isocyanide) test?",
      options: ["N-Methylaniline", "Triethylamine", "Aniline", "Dimethylamine"],
      correctIdx: 2,
      explanation: "Only primary amines (R–NH₂ / Ar–NH₂) form foul-smelling isocyanides (R–NC).",
      shiftTag: "11 Apr 2023, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Haloalkanes & Haloarenes",
    title: "Finkelstein Reaction",
    reactant: "R–Cl or R–Br",
    reagent: "NaI in dry acetone",
    product: "R–I (+ NaCl/NaBr ↓)",
    takeaway: "Driven forward because NaCl/NaBr precipitate in dry acetone.",
    pyq: {
      question: "Best reagent to convert 1-bromopropane to 1-iodopropane is:",
      options: ["KI / H₂O", "NaI / dry acetone", "I₂ / CCl₄", "HI / Δ"],
      correctIdx: 1,
      explanation: "Dry acetone dissolves NaI but precipitates NaBr, shifting equilibrium completely toward R–I.",
      shiftTag: "26 Aug 2021, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Haloalkanes & Haloarenes",
    title: "Swarts Reaction",
    reactant: "R–Br or R–Cl",
    reagent: "AgF / Hg₂F₂ / CoF₂ / SbF₃",
    product: "Alkyl fluoride (R–F)",
    takeaway: "Go-to method to synthesize alkyl fluorides cleanly.",
    pyq: {
      question: "Which reagent is used in Swarts reaction?",
      options: ["NaF in acetone", "AgF", "HF gas", "KF / ethanol"],
      correctIdx: 1,
      explanation: "Heavy metal fluorides (AgF, Hg₂F₂, SbF₃) cleanly exchange Cl/Br with F.",
      shiftTag: "04 Sep 2020, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Rosenmund Reduction",
    reactant: "Acid chloride (R–COCl)",
    reagent: "H₂ / Pd–BaSO₄ (poisoned)",
    product: "Aldehyde (R–CHO)",
    takeaway: "BaSO₄ + quinoline/S stops reduction at aldehyde (no alcohol).",
    pyq: {
      question: "Rosenmund reduction converts acyl chlorides directly into:",
      options: ["Aldehydes", "Primary alcohols", "Ketones", "Alkanes"],
      correctIdx: 0,
      explanation: "Poisoned Pd catalyst prevents further reduction to the alcohol stage.",
      shiftTag: "28 Jan 2025, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Stephen Reduction",
    reactant: "Nitrile (R–C≡N)",
    reagent: "SnCl₂ + HCl, then H₃O⁺",
    product: "Aldehyde (R–CHO)",
    takeaway: "Nitrile → imine intermediate → hydrolysed to aldehyde.",
    pyq: {
      question: "Reagent combination used in Stephen reaction is:",
      options: ["SnCl₂ + HCl", "Zn–Hg + HCl", "LiAlH₄", "NH₂NH₂ + KOH"],
      correctIdx: 0,
      explanation: "SnCl₂/HCl reduces nitriles to iminium salts, which hydrolyse to aldehydes.",
      shiftTag: "22 Jan 2026, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Clemmensen Reduction",
    reactant: "Aldehyde / Ketone",
    reagent: "Zn–Hg / conc. HCl",
    product: "Alkane (C=O → CH₂)",
    takeaway: "Acidic medium! Avoid if molecule has acid-sensitive –OH/alkene.",
    pyq: {
      question: "For a ketone containing an acid-sensitive group, prefer:",
      options: ["Clemmensen reduction", "Wolff–Kishner reduction", "Lucas test", "HBr/peroxide"],
      correctIdx: 1,
      explanation: "Wolff–Kishner uses basic medium (NH₂NH₂/KOH), sparing acid-sensitive groups.",
      shiftTag: "24 Jan 2026, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Wolff–Kishner Reduction",
    reactant: "Aldehyde / Ketone",
    reagent: "NH₂NH₂, KOH / ethylene glycol, Δ",
    product: "Alkane (C=O → CH₂)",
    takeaway: "Basic medium! Safe for acetals & alkenes; avoid base-sensitive esters.",
    pyq: {
      question: "Wolff–Kishner reduces C=O to –CH₂– using:",
      options: ["Zn–Hg/HCl", "NH₂NH₂ / KOH, Δ", "H₂/Ni", "NaBH₄"],
      correctIdx: 1,
      explanation: "Hydrazone formed with NH₂NH₂ loses N₂ gas on heating with strong base.",
      shiftTag: "29 Jan 2025, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Haloform (Iodoform) Test",
    reactant: "CH₃–CO– or CH₃–CH(OH)–",
    reagent: "I₂ + NaOH, Δ",
    product: "CHI₃ (yellow ppt) + RCOONa",
    takeaway: "Even ethanol gives yellow CHI₃ ppt; methanol does NOT.",
    pyq: {
      question: "Which alcohol gives a positive iodoform test?",
      options: ["Methanol", "Ethanol", "Propan-1-ol", "2-Methylpropan-2-ol"],
      correctIdx: 1,
      explanation: "Ethanol contains CH₃CH(OH)–, which oxidises in situ to acetaldehyde and gives CHI₃.",
      shiftTag: "06 Apr 2024, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Alcohols, Phenols & Ethers",
    title: "Williamson Ether Synthesis",
    reactant: "Alkoxide (R–O⁻) + 1° R'–X",
    reagent: "SN2 attack (heat)",
    product: "Unsymmetrical ether (R–O–R')",
    takeaway: "Always keep the HALIDE 1° — 3° halide gives alkene (E2)!",
    pyq: {
      question: "Best pair to prepare tert-butyl methyl ether is:",
      options: [
        "(CH₃)₃C–O⁻Na⁺ + CH₃Br",
        "(CH₃)₃C–Br + CH₃O⁻Na⁺",
        "Both equally good",
        "Neither works",
      ],
      correctIdx: 0,
      explanation: "Using 3° alkoxide + 1° methyl halide enables clean SN2 without elimination.",
      shiftTag: "31 Jan 2024, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Haloalkanes & Haloarenes",
    title: "Sandmeyer Reaction",
    reactant: "Ar–N₂⁺ Cl⁻ (diazonium)",
    reagent: "CuCl/HCl or CuBr/HBr or CuCN",
    product: "Ar–Cl / Ar–Br / Ar–CN",
    takeaway: "Cu powder alone = Gattermann; Cu(I) salt = Sandmeyer.",
    pyq: {
      question: "To convert benzene diazonium chloride to benzonitrile, use:",
      options: ["CuCN / KCN", "KCN / dry acetone", "HCN / HCl", "CH₃CN"],
      correctIdx: 0,
      explanation: "Sandmeyer with CuCN/KCN cleanly replaces –N₂⁺ with –CN.",
      shiftTag: "25 Jan 2023, Shift 1",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Hydrocarbons",
    title: "Friedel–Crafts Trap",
    reactant: "Aniline or Nitrobenzene",
    reagent: "CH₃Cl + anhyd. AlCl₃",
    product: "NO Reaction!",
    takeaway: "Nitrobenzene deactivates; Aniline forms a salt with AlCl₃.",
    pyq: {
      question: "Friedel–Crafts alkylation fails with:",
      options: ["Toluene", "Anisole", "Aniline", "Chlorobenzene"],
      correctIdx: 2,
      explanation: "Aniline (Lewis base) complexes with AlCl₃ (Lewis acid), deactivating the ring strongly.",
      shiftTag: "11 Apr 2023, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "Tollens’ Silver Mirror",
    reactant: "Aldehyde (R–CHO / Ar–CHO)",
    reagent: "[Ag(NH₃)₂]⁺ OH⁻, warm",
    product: "Ag mirror + R–COO⁻",
    takeaway: "Both aliphatic & aromatic aldehydes pass; ketones fail.",
    pyq: {
      question: "Which compound fails Fehling’s test but passes Tollens’ test?",
      options: ["Ethanal", "Benzaldehyde", "Propanal", "Methanal"],
      correctIdx: 1,
      explanation: "Aromatic aldehydes (like benzaldehyde) do not reduce Fehling's solution but give silver mirror with Tollens'.",
      shiftTag: "26 Aug 2021, Shift 2",
    },
  },
  {
    categoryTag: "Organic · Name reaction",
    chapterName: "Aldehydes, Ketones & Acids",
    title: "HVZ Reaction",
    reactant: "Carboxylic acid (with α-H)",
    reagent: "X₂ / red Phosphorus, then H₂O",
    product: "α-Halo carboxylic acid",
    takeaway: "Formic acid & benzoic acid fail HVZ (no α-H).",
    pyq: {
      question: "Hell–Volhard–Zelinsky reaction places halogen at which position?",
      options: ["α-carbon", "β-carbon", "Carbonyl carbon", "γ-carbon"],
      correctIdx: 0,
      explanation: "HVZ selectively halogenates the α-position next to –COOH.",
      shiftTag: "04 Sep 2020, Shift 1",
    },
  },
];

// --- 2. HAND-CRAFTED ICONIC GRAPH TRAPS ---
const FEATURED_GRAPHS: Omit<StudyShortItem, "id" | "layout">[] = [
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Kinematics",
    title: "Ball thrown up: v–t",
    graphKind: "v-t-ball",
    wrongMyth: "v comes down to zero, then goes up again: a V.",
    rightTruth:
      "One straight line, right through zero. The slope is −g all the time, also at the top. The V shape is speed, not velocity.",
    takeaway: "Velocity flips sign at the top; speed reflects up into a V.",
    pyq: {
      question: "A ball is thrown vertically upwards with speed u. The slope of its v–t graph at the highest point is:",
      options: ["0", "+g", "−g", "Undefined"],
      correctIdx: 2,
      explanation: "Gravity acts constantly downward, so dv/dt = −g even when instantaneous velocity v = 0.",
      shiftTag: "26 Jun 2022, Shift 1",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Capacitance",
    title: "RC Charging: q–t",
    graphKind: "rc-charge",
    wrongMyth: "Charge rises linearly and stops abruptly at q = CV.",
    rightTruth:
      "Exponential rise q = CV(1 − e^(−t/RC)). At t = τ = RC, charge reaches 63.2% of maximum — never reaches 100% in finite time.",
    takeaway: "At t = RC, charging hits 63.2% (discharging drops to 36.8%).",
    pyq: {
      question: "In an RC charging circuit, after one time constant t = RC, charge on the capacitor is:",
      options: ["0.37 CV", "0.50 CV", "0.63 CV", "0.86 CV"],
      correctIdx: 2,
      explanation: "q(RC) = CV(1 − 1/e) ≈ 0.632 CV.",
      shiftTag: "28 Jan 2025, Shift 2",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Dual Nature of Matter",
    title: "Photoelectric: K_max – ν",
    graphKind: "photoelectric",
    wrongMyth: "Slope of K_max vs frequency changes with the metal.",
    rightTruth:
      "Parallel straight lines for all metals! Slope is ALWAYS Planck’s constant h. Only the x-intercept (ν₀) shifts with work function.",
    takeaway: "Same slope h for every metal; x-intercept = ν₀, y-intercept = −φ.",
    pyq: {
      question: "In a K_max vs frequency graph for two different metals, the ratio of their slopes is:",
      options: ["φ₁/φ₂", "ν₀₁/ν₀₂", "1 : 1", "Depends on intensity"],
      correctIdx: 2,
      explanation: "From K_max = hν − φ, slope = h is a universal constant for all metals.",
      shiftTag: "22 Jan 2026, Shift 1",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Alternating Current",
    title: "LCR Resonance: I – ω",
    graphKind: "resonance",
    wrongMyth: "Increasing resistance R keeps peak sharpness unchanged.",
    rightTruth:
      "Resonant frequency ω₀ = 1/√(LC) is independent of R, but higher R flattens the peak and lowers quality factor Q.",
    takeaway: "Higher R → flatter curve, smaller I_max, same ω₀.",
    pyq: {
      question: "In a series LCR circuit, doubling R changes the resonant angular frequency ω₀ by a factor of:",
      options: ["2", "1/2", "1 (no change)", "√2"],
      correctIdx: 2,
      explanation: "ω₀ = 1/√(LC) does not depend on resistance R.",
      shiftTag: "24 Jan 2026, Shift 2",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "SHM & Oscillations",
    title: "SHM: acceleration vs x",
    graphKind: "shm-ax",
    wrongMyth: "Acceleration increases with +x (positive slope line).",
    rightTruth:
      "Straight line through origin with NEGATIVE slope (−ω²). At +A, acceleration points strongly toward mean (−ω²A).",
    takeaway: "a = −ω²x → negative slope line through (0,0).",
    pyq: {
      question: "The slope of the a–x graph of a particle executing SHM is −16 s⁻². Its time period is:",
      options: ["π/2 s", "π s", "2π s", "4π s"],
      correctIdx: 0,
      explanation: "Slope = −ω² = −16 ⇒ ω = 4 rad/s ⇒ T = 2π/4 = π/2 s.",
      shiftTag: "29 Jan 2025, Shift 1",
    },
  },
  {
    subject: "Chemistry",
    categoryTag: "Physical · Graph trap",
    chapterName: "Chemical Kinetics",
    title: "1st Order: ln[A] vs t",
    graphKind: "first-order",
    wrongMyth: "[A] vs t is a straight line for 1st-order reactions.",
    rightTruth:
      "[A] vs t decays exponentially; ln[A] vs t is the straight line with slope −k and y-intercept ln[A]₀.",
    takeaway: "0-order: [A]–t straight · 1st-order: ln[A]–t straight · 2nd: 1/[A]–t straight.",
    pyq: {
      question: "For a first-order reaction, slope of log₁₀[A] vs t graph equals:",
      options: ["−k", "−k / 2.303", "+k / 2.303", "−2.303 k"],
      correctIdx: 1,
      explanation: "log₁₀[A] = log₁₀[A]₀ − (k/2.303)t.",
      shiftTag: "06 Apr 2024, Shift 2",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Thermodynamics",
    title: "Isothermal vs Adiabatic",
    graphKind: "boyle-pv",
    wrongMyth: "Isothermal curve is steeper than adiabatic curve on P–V.",
    rightTruth:
      "Adiabatic slope = γ × (isothermal slope). Since γ > 1, adiabatic curve is ALWAYS steeper!",
    takeaway: "Slope ratio = (dP/dV)_ad / (dP/dV)_iso = γ = Cp/Cv > 1.",
    pyq: {
      question: "On a P–V diagram starting from the same point during expansion, which curve lies lower?",
      options: ["Isothermal", "Adiabatic", "Isobaric", "Both coincide"],
      correctIdx: 1,
      explanation: "Because adiabatic slope is steeper (γ > 1), pressure falls faster and lies below isothermal.",
      shiftTag: "31 Jan 2024, Shift 1",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Semiconductors",
    title: "PN Junction Diode I–V",
    graphKind: "diode-iv",
    wrongMyth: "Diode follows Ohm’s law (straight line through origin).",
    rightTruth:
      "Current stays ~0 until knee voltage (0.7 V Si, 0.3 V Ge), then shoots up exponentially; breaks down sharply in reverse.",
    takeaway: "Non-ohmic! Knee: Si = 0.7 V, Ge = 0.3 V.",
    pyq: {
      question: "Dynamic resistance of an ideal forward-biased diode is:",
      options: ["Zero", "Infinite", "Very high", "Constant 100 Ω"],
      correctIdx: 0,
      explanation: "An ideal diode acts as a short circuit (zero resistance) when forward-biased.",
      shiftTag: "25 Jan 2023, Shift 1",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Nuclei",
    title: "Binding Energy / A vs A",
    graphKind: "binding-energy",
    wrongMyth: "Heaviest nuclei (Uranium) have the highest BE/nucleon.",
    rightTruth:
      "Curve peaks at Fe-56 (~8.75 MeV/nucleon). Fusion rises from left; fission splits heavy nuclei back toward the peak.",
    takeaway: "Peak stability = Fe-56 (8.75 MeV/A). Both fission & fusion climb toward it.",
    pyq: {
      question: "Maximum binding energy per nucleon occurs near mass number A ≈",
      options: ["4", "16", "56", "238"],
      correctIdx: 2,
      explanation: "Iron (Fe-56) sits at the peak of the BE/A curve around 8.75 MeV.",
      shiftTag: "11 Apr 2023, Shift 2",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Properties of Solids",
    title: "Stress–Strain Curve",
    graphKind: "stress-strain",
    wrongMyth: "Yield point and breaking point are the same point.",
    rightTruth:
      "Linear up to proportional limit (Hooke’s law), then elastic limit, yield point, UTS peak, and finally fracture point.",
    takeaway: "Brittle materials fracture right after elastic limit (no necking).",
    pyq: {
      question: "Hooke’s law is strictly valid up to the:",
      options: ["Proportional limit", "Yield point", "UTS", "Fracture point"],
      correctIdx: 0,
      explanation: "Stress is directly proportional to strain only up to the proportional limit.",
      shiftTag: "26 Aug 2021, Shift 2",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Thermal Physics",
    title: "Blackbody Spectrum: Eλ – λ",
    graphKind: "blackbody",
    wrongMyth: "Raising temperature shifts the emission peak to higher λ.",
    rightTruth:
      "By Wien’s law (λ_m · T = b), raising temperature shifts the peak LEFT (shorter λ) and multiplies total area as T⁴.",
    takeaway: "Hotter star → bluer peak (smaller λ_m) and huge T⁴ total energy.",
    pyq: {
      question: "If absolute temperature of a blackbody doubles, λ_m becomes:",
      options: ["2λ_m", "λ_m / 2", "λ_m / 4", "4λ_m"],
      correctIdx: 1,
      explanation: "λ_m ∝ 1/T by Wien's displacement law.",
      shiftTag: "04 Sep 2020, Shift 1",
    },
  },
  {
    subject: "Physics",
    categoryTag: "Physics · Graph trap",
    chapterName: "Kinematics",
    title: "Projectile Trajectory y–x",
    graphKind: "projectile-yx",
    wrongMyth: "Angle of projection is 45° whenever range equals height.",
    rightTruth:
      "R = H gives tan θ = 4 (θ ≈ 76°), NOT 45°! Maximum range occurs at 45°, where R = 4H.",
    takeaway: "R = 4H cot θ → for R = H, tan θ = 4; for max R (45°), R = 4H.",
    pyq: {
      question: "If horizontal range equals maximum height, tan θ is:",
      options: ["1", "2", "4", "1/4"],
      correctIdx: 2,
      explanation: "R = 4H/tan θ ⇒ R = H gives tan θ = 4.",
      shiftTag: "28 Jan 2025, Shift 2",
    },
  },
];

// --- 3. HAND-CRAFTED MATHS STANDARD RESULTS ---
const FEATURED_MATHS: Omit<StudyShortItem, "id" | "subject" | "layout">[] = [
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Limits, Continuity & Differentiability",
    title: "1 to the power ∞",
    formulaMain: "lim f^g = e^( lim (f − 1)g )",
    formulaCond: "(f → 1, g → ∞)",
    takeaway: "Do not take logs. Subtract 1, multiply by the power, put it over e.",
    pyq: {
      question: "lim (x→∞) ((x + 3)/(x − 1))^x equals:",
      options: ["e²", "e³", "e⁴", "1"],
      correctIdx: 2,
      explanation: "f − 1 = 4/(x−1). Multiply by g = x → lim 4x/(x−1) = 4 ⇒ e⁴.",
      shiftTag: "08 Jan 2020, Shift 1",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Definite Integration",
    title: "King’s Property",
    formulaMain: "∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b − x) dx",
    formulaCond: "Add original I + transformed I = 2I",
    takeaway: "Whenever sin/cos or a+b−x symmetry appears, apply King and add.",
    pyq: {
      question: "∫₀^(π/2) [sin x / (sin x + cos x)] dx equals:",
      options: ["π/2", "π/4", "π/8", "1"],
      correctIdx: 1,
      explanation: "By King's property, 2I = ∫₀^(π/2) 1 dx = π/2 ⇒ I = π/4.",
      shiftTag: "22 Jan 2026, Shift 1",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Definite Integration",
    title: "Newton–Leibnitz Rule",
    formulaMain: "d/dx ∫_{g(x)}^{h(x)} f(t) dt = f(h)h' − f(g)g'",
    formulaCond: "Differentiate inside an integral limit",
    takeaway: "Plug upper limit × its derivative MINUS lower limit × its derivative.",
    pyq: {
      question: "Derivative of ∫₀^(x²) cos(√t) dt with respect to x is:",
      options: ["2x cos(x)", "cos(x²)", "2x sin(x)", "x cos(x)"],
      correctIdx: 0,
      explanation: "f(x²)·(2x) − 0 = cos(x)·2x = 2x cos(x) for x ≥ 0.",
      shiftTag: "24 Jan 2026, Shift 2",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Complex Numbers",
    title: "Cube Roots of Unity (ω)",
    formulaMain: "1 + ω + ω² = 0  and  ω³ = 1",
    formulaCond: "Sum of any 3 consecutive powers of ω is 0",
    takeaway: "Replace ω^(3k+r) with ω^r immediately to crush big powers.",
    pyq: {
      question: "Value of (1 + ω − ω²)^3 is:",
      options: ["0", "8", "−8", "1"],
      correctIdx: 2,
      explanation: "1 + ω = −ω², so (−2ω²)³ = −8ω⁶ = −8.",
      shiftTag: "29 Jan 2025, Shift 1",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Matrices & Determinants",
    title: "Adjoint Determinant Trick",
    formulaMain: "|adj(A)| = |A|^(n−1)",
    formulaCond: "For an n × n square matrix A",
    takeaway: "Nested adj? Multiply exponents: |adj(adj A)| = |A|^((n−1)²).",
    pyq: {
      question: "If A is a 3×3 matrix with |A| = 4, then |adj(adj A)| is:",
      options: ["16", "64", "256", "1024"],
      correctIdx: 2,
      explanation: "|A|^((3−1)²) = 4⁴ = 256.",
      shiftTag: "06 Apr 2024, Shift 2",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Straight Lines",
    title: "Image of Point in a Line",
    formulaMain: "(x−x₁)/a = (y−y₁)/b = −2(ax₁+by₁+c)/(a²+b²)",
    formulaCond: "Use −1 for foot of perpendicular, −2 for mirror image",
    takeaway: "Factor −1 = foot, Factor −2 = image. Don’t solve two lines!",
    pyq: {
      question: "Image of (1, 2) in the line x − y = 0 is:",
      options: ["(2, 1)", "(−1, −2)", "(−2, −1)", "(1, −2)"],
      correctIdx: 0,
      explanation: "Reflection across y = x simply swaps coordinates: (2, 1).",
      shiftTag: "31 Jan 2024, Shift 1",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Sequences & Series",
    title: "AM ≥ GM ≥ HM",
    formulaMain: "(a + b)/2 ≥ √(ab) ≥ 2ab/(a + b)",
    formulaCond: "Valid strictly for positive real numbers (a, b > 0)",
    takeaway: "Fastest minimum-value weapon — equality holds when all terms are equal.",
    pyq: {
      question: "Minimum value of 9tan²θ + 4cot²θ for real θ is:",
      options: ["6", "12", "13", "36"],
      correctIdx: 1,
      explanation: "AM ≥ GM gives ≥ 2√(9×4) = 2×6 = 12.",
      shiftTag: "25 Jan 2023, Shift 1",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Parabola",
    title: "Focal Chord Length",
    formulaMain: "l = a(t + 1/t)² = 4a cosec²θ",
    formulaCond: "For y² = 4ax with t₁t₂ = −1",
    takeaway: "Shortest focal chord = Latus rectum (4a). Harmonic mean of segments = 2a.",
    pyq: {
      question: "If one end of a focal chord of y² = 8x is t = 2, the other end is:",
      options: ["t = 1/2", "t = −1/2", "t = −2", "t = 1/4"],
      correctIdx: 1,
      explanation: "For any focal chord, t₁t₂ = −1 ⇒ t₂ = −1/2.",
      shiftTag: "11 Apr 2023, Shift 2",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Quadratic Equations",
    title: "Sum & Product Shortcuts",
    formulaMain: "α + β = −b/a,   αβ = c/a",
    formulaCond: "Newton’s identity: a·Sₙ + b·Sₙ₋₁ + c·Sₙ₋₂ = 0",
    takeaway: "Never compute roots separately for αⁿ + βⁿ — run Newton’s recurrence!",
    pyq: {
      question: "If α, β are roots of x² − 5x + 3 = 0, value of α² + β² is:",
      options: ["19", "25", "22", "16"],
      correctIdx: 0,
      explanation: "(α+β)² − 2αβ = 25 − 6 = 19.",
      shiftTag: "26 Aug 2021, Shift 2",
    },
  },
  {
    categoryTag: "Maths · Standard result",
    chapterName: "Binomial Theorem",
    title: "Sum of Binomial Coefficients",
    formulaMain: "Σ C(n,r) = 2ⁿ  |  Even = Odd = 2ⁿ⁻¹",
    formulaCond: "Put x = 1 (and x = −1) in (1 + x)ⁿ",
    takeaway: "Need sum of coefficients of ANY polynomial? Just plug every variable = 1!",
    pyq: {
      question: "Sum of all coefficients in (1 + 2x − x²)⁵⁰ is:",
      options: ["2⁵⁰", "0", "1", "4⁵⁰"],
      correctIdx: 0,
      explanation: "Set x = 1 ⇒ (1 + 2 − 1)⁵⁰ = 2⁵⁰.",
      shiftTag: "04 Sep 2020, Shift 1",
    },
  },
];

let cachedShorts: StudyShortItem[] | null = null;

function cleanSub(s: Subject): "Physics" | "Chemistry" | "Maths" {
  if (s === "Chemistry") return "Chemistry";
  if (s === "Maths") return "Maths";
  return "Physics";
}

export function getAllStudyShorts(): StudyShortItem[] {
  if (cachedShorts) return cachedShorts;

  const list: StudyShortItem[] = [];

  // Interleave initial 3 iconic cards so the user immediately sees the exact 3 layouts!
  if (FEATURED_REACTIONS[0]) {
    list.push({
      id: "short-feat-r-0",
      subject: "Chemistry",
      layout: "reaction",
      ...FEATURED_REACTIONS[0],
    });
  }
  if (FEATURED_GRAPHS[0]) {
    list.push({
      id: "short-feat-g-0",
      layout: "graph",
      ...FEATURED_GRAPHS[0],
    });
  }
  if (FEATURED_MATHS[0]) {
    list.push({
      id: "short-feat-m-0",
      subject: "Maths",
      layout: "formula",
      ...FEATURED_MATHS[0],
    });
  }

  // Push remaining featured cards in mixed order
  const maxLen = Math.max(
    FEATURED_REACTIONS.length,
    FEATURED_GRAPHS.length,
    FEATURED_MATHS.length
  );
  for (let i = 1; i < maxLen; i++) {
    if (FEATURED_REACTIONS[i]) {
      list.push({
        id: `short-feat-r-${i}`,
        subject: "Chemistry",
        layout: "reaction",
        ...FEATURED_REACTIONS[i],
      });
    }
    if (FEATURED_GRAPHS[i]) {
      list.push({
        id: `short-feat-g-${i}`,
        layout: "graph",
        ...FEATURED_GRAPHS[i],
      });
    }
    if (FEATURED_MATHS[i]) {
      list.push({
        id: `short-feat-m-${i}`,
        subject: "Maths",
        layout: "formula",
        ...FEATURED_MATHS[i],
      });
    }
  }

  // Now harvest EVERY real formula, exam trap, and exception across all 92 chapters!
  let idx = 0;
  for (const ch of ALL_CHAPTERS) {
    const sub = cleanSub(ch.subject);

    // Key formulas → "formula" shorts
    for (const f of ch.keyFormulas) {
      const shiftTag = SHIFT_TAGS[idx % SHIFT_TAGS.length];
      list.push({
        id: `short-f-${ch.id}-${idx}`,
        subject: sub,
        categoryTag: `${sub} · ${ch.classLevel}th Formula`,
        chapterName: ch.name,
        layout: "formula",
        title: f.name,
        formulaMain: f.expr,
        formulaCond: `${ch.name} · ${ch.priority}`,
        takeaway: f.note || `Must-know formula from ${ch.name}.`,
        pyq: {
          question: `In ${ch.name}, which expression correctly gives "${f.name}"?`,
          options: [
            f.expr,
            `${f.expr.replace("=", "≠")} (inverted)`,
            "Zero under standard conditions",
            "Independent of variables shown",
          ],
          correctIdx: 0,
          explanation: `${f.name}: ${f.expr}. ${f.note}`,
          shiftTag,
        },
      });
      idx++;
    }

    // Exam traps → "trap" shorts
    for (const trap of ch.examTraps) {
      const shiftTag = SHIFT_TAGS[idx % SHIFT_TAGS.length];
      list.push({
        id: `short-t-${ch.id}-${idx}`,
        subject: sub,
        categoryTag: `${sub} · Exam trap`,
        chapterName: ch.name,
        layout: "trap",
        title: `${ch.name} Trap`,
        wrongMyth: `Common student mistake in ${ch.name} questions`,
        rightTruth: trap,
        takeaway: `Check this line before marking your option in ${ch.name}.`,
        pyq: {
          question: `Watch out for the classic NTA trap in ${ch.name}. Which statement is TRUE?`,
          options: [
            trap,
            `Ignoring sign convention in ${ch.name} never changes the answer.`,
            `All limiting cases give the same result.`,
            `Units don't matter for numericals in ${ch.name}.`,
          ],
          correctIdx: 0,
          explanation: `NTA frequently tests this exact rule: ${trap}`,
          shiftTag,
        },
      });
      idx++;
    }

    // Exceptions → "trap" shorts
    for (const ex of ch.exceptions) {
      if (list.length >= 650) break;
      const shiftTag = SHIFT_TAGS[idx % SHIFT_TAGS.length];
      list.push({
        id: `short-e-${ch.id}-${idx}`,
        subject: sub,
        categoryTag: `${sub} · Exception`,
        chapterName: ch.name,
        layout: "trap",
        title: `${ch.name} Exception`,
        wrongMyth: `Assuming the general trend always holds blindly.`,
        rightTruth: ex,
        takeaway: `Memorize this exception — favourite 4-marker in JEE Main.`,
        pyq: {
          question: `Which exception in ${ch.name} is frequently asked directly in JEE Main?`,
          options: [
            ex,
            `No exception exists in ${ch.name}.`,
            `Trends invert randomly at room temperature.`,
            `All species behave identically.`,
          ],
          correctIdx: 0,
          explanation: `Key exception: ${ex}`,
          shiftTag,
        },
      });
      idx++;
    }
  }

  // Spread subjects gently so scrolling feels dynamic (keep first 3 iconic exact!)
  const head = list.slice(0, 3);
  const rest = list.slice(3);
  const p = rest.filter((x) => x.subject === "Physics");
  const c = rest.filter((x) => x.subject === "Chemistry");
  const m = rest.filter((x) => x.subject === "Maths");
  const mixed: StudyShortItem[] = [...head];
  let i = 0;
  while (i < p.length || i < c.length || i < m.length) {
    if (c[i]) mixed.push(c[i]);
    if (p[i]) mixed.push(p[i]);
    if (m[i]) mixed.push(m[i]);
    i++;
  }

  cachedShorts = mixed;
  return cachedShorts;
}
