import type { Subject } from "../types";
import { ALL_CHAPTERS } from "./syllabusData";

export interface PhysicalQuantity {
  id: string;
  name: string;
  shortFormula: string;
  powers: [number, number, number, number]; // [M, L, T, A]
}

// All 18 quantities shown in the Dimensional Analysis comparator
export const PHYSICAL_QUANTITIES: PhysicalQuantity[] = [
  { id: "speed", name: "Speed", shortFormula: "L T⁻¹", powers: [0, 1, -1, 0] },
  { id: "force", name: "Force", shortFormula: "M L T⁻²", powers: [1, 1, -2, 0] },
  { id: "momentum", name: "Momentum", shortFormula: "M L T⁻¹", powers: [1, 1, -1, 0] },
  { id: "impulse", name: "Impulse", shortFormula: "M L T⁻¹", powers: [1, 1, -1, 0] },
  { id: "energy", name: "Energy", shortFormula: "M L² T⁻²", powers: [1, 2, -2, 0] },
  { id: "torque", name: "Torque", shortFormula: "M L² T⁻²", powers: [1, 2, -2, 0] },
  { id: "power", name: "Power", shortFormula: "M L² T⁻³", powers: [1, 2, -3, 0] },
  { id: "pressure", name: "Pressure", shortFormula: "M L⁻¹ T⁻²", powers: [1, -1, -2, 0] },
  { id: "energy-density", name: "Energy density", shortFormula: "M L⁻¹ T⁻²", powers: [1, -1, -2, 0] },
  { id: "planck", name: "Planck's constant", shortFormula: "M L² T⁻¹", powers: [1, 2, -1, 0] },
  { id: "angular-momentum", name: "Angular momentum", shortFormula: "M L² T⁻¹", powers: [1, 2, -1, 0] },
  { id: "surface-tension", name: "Surface tension", shortFormula: "M T⁻²", powers: [1, 0, -2, 0] },
  { id: "spring-constant", name: "Spring constant", shortFormula: "M T⁻²", powers: [1, 0, -2, 0] },
  { id: "grav-constant", name: "Gravitational constant", shortFormula: "M⁻¹ L³ T⁻²", powers: [-1, 3, -2, 0] },
  { id: "voltage", name: "Voltage", shortFormula: "M L² T⁻³ A⁻¹", powers: [1, 2, -3, -1] },
  { id: "resistance", name: "Resistance", shortFormula: "M L² T⁻³ A⁻²", powers: [1, 2, -3, -2] },
  { id: "magnetic-field", name: "Magnetic field", shortFormula: "M T⁻² A⁻¹", powers: [1, 0, -2, -1] },
  { id: "permittivity", name: "Permittivity", shortFormula: "M⁻¹ L⁻³ T⁴ A²", powers: [-1, -3, 4, 2] },
];

export type VisualSimKind =
  | "dimensions"
  | "em-wave"
  | "projectile"
  | "pv-cycle"
  | "bohr"
  | "molecule"
  | "conic";

export interface VisualLabTopic {
  id: string;
  subject: Subject;
  chapterTitle: string;
  title: string;
  advSubtopics?: string;
  pyqMain: number;
  pyqAdv: number;
  isFreeFeatured?: boolean;
  simKind: VisualSimKind;
  theoryParagraphs: string[];
  advancedNote: string;
  formulas: { label: string; expr: string }[];
  rememberNote: string;
  solvedExample: {
    question: string;
    steps: string[];
    answer: string;
  };
  searchKeyword: string;
}

export interface VisualLabChapterGroup {
  id: string;
  subject: Subject;
  title: string;
  pyqMainTotal: number;
  pyqAdvTotal: number;
  topics: VisualLabTopic[];
}

const FEATURED_PHYSICS_CHAPTERS: VisualLabChapterGroup[] = [
  {
    id: "vl-units",
    subject: "Physics",
    title: "Units and Dimensions",
    pyqMainTotal: 173,
    pyqAdvTotal: 26,
    topics: [
      {
        id: "units-dimensional-analysis",
        subject: "Physics",
        chapterTitle: "Units and Dimensions",
        title: "Units and dimensional analysis",
        advSubtopics: "Units and dimensions · Dimensional analysis",
        pyqMain: 122,
        pyqAdv: 16,
        isFreeFeatured: true,
        simKind: "dimensions",
        theoryParagraphs: [
          "Every quantity in physics is built from a few base ones: mass M, length L, time T, current A, temperature K. Speed is length divided by time, so its dimensions are L T⁻¹. Force is mass × acceleration, so M L T⁻².",
          "You can only add, subtract or equate things with the same dimensions. That one rule checks a formula in seconds: if the two sides differ, the formula is wrong.",
          "Whatever sits inside sin, log or the power of e has no dimensions at all. So in e⁻ᵃᵗ, a must be T⁻¹.",
        ],
        advancedNote:
          "A quantity written from c, G, h or from E, B, ρ: put unknown powers, compare M, L, T (and A) one by one and solve.",
        formulas: [
          { label: "Force", expr: "[F] = M L T⁻²" },
          { label: "Energy and torque", expr: "[E] = [τ] = M L² T⁻²" },
          { label: "Planck's constant and angular momentum", expr: "[h] = [L] = M L² T⁻¹" },
          { label: "Permittivity", expr: "[ε₀] = M⁻¹ L⁻³ T⁴ A²" },
        ],
        rememberNote:
          "Same dimensions does not mean the same quantity: torque and energy both have M L² T⁻², and impulse shares M L T⁻¹ with momentum.",
        solvedExample: {
          question:
            "If Energy (E), Velocity (v), and Time (T) are chosen as fundamental quantities, find the dimensional formula of surface tension (S).",
          steps: [
            "Write surface tension as S = k · Eᵃ · vᵇ · Tᶜ.",
            "Substitute standard dimensions: [S] = M T⁻², [E] = M L² T⁻², [v] = L T⁻¹.",
            "Equate powers: M → a = 1; L → 2a + b = 0 ⇒ b = −2; T → −2a − b + c = −2 ⇒ −2 + 2 + c = −2 ⇒ c = −2.",
          ],
          answer: "[S] = E¹ v⁻² T⁻²",
        },
        searchKeyword: "Units",
      },
      {
        id: "errors-significant-figures",
        subject: "Physics",
        chapterTitle: "Units and Dimensions",
        title: "Errors and significant figures",
        advSubtopics: "Significant figures · Error analysis",
        pyqMain: 51,
        pyqAdv: 10,
        simKind: "dimensions",
        theoryParagraphs: [
          "Every measurement carries a small uncertainty. When quantities are added or subtracted, absolute errors always add up — never subtract.",
          "When quantities are multiplied, divided, or raised to powers, fractional (percentage) errors add up weighted by the magnitude of each exponent.",
          "In a power formula Q = aᵐ bⁿ / cᵖ, the maximum percentage error is m(%a) + n(%b) + p(%c).",
        ],
        advancedNote:
          "Watch out for correlated variables or least-count rounding in multi-step experiments — take total differential d(ln Q) first, then switch signs to positive.",
        formulas: [
          { label: "Sum / Difference", expr: "Δ(A ± B) = ΔA + ΔB" },
          { label: "Power Rule", expr: "ΔQ/Q = |m|(Δa/a) + |n|(Δb/b)" },
          { label: "Least Count", expr: "LC = 1 MSD − 1 VSD" },
        ],
        rememberNote:
          "Relative errors ALWAYS add, even when two measured quantities are divided!",
        solvedExample: {
          question:
            "A physical quantity P = a³b² / (√c·d). If percentage errors in a, b, c, d are 1%, 3%, 4%, and 2% respectively, find the max percentage error in P.",
          steps: [
            "% error in P = 3(%a) + 2(%b) + (1/2)(%c) + 1(%d).",
            "= 3(1%) + 2(3%) + 0.5(4%) + 2%.",
            "= 3 + 6 + 2 + 2 = 13%.",
          ],
          answer: "13%",
        },
        searchKeyword: "Error",
      },
    ],
  },
  {
    id: "vl-exp-physics",
    subject: "Physics",
    title: "Experimental Physics",
    pyqMainTotal: 58,
    pyqAdvTotal: 13,
    topics: [
      {
        id: "vernier-screw-gauge",
        subject: "Physics",
        chapterTitle: "Experimental Physics",
        title: "Vernier callipers and screw gauge",
        advSubtopics: "Vernier callipers and screw gauge",
        pyqMain: 44,
        pyqAdv: 8,
        simKind: "dimensions",
        theoryParagraphs: [
          "Vernier callipers measure lengths down to 0.1 mm (typical) using the difference between 1 main scale division and 1 vernier scale division.",
          "A screw gauge measures even finer thickness (~0.01 mm) via pitch divided by the number of circular scale divisions.",
          "Always subtract zero error (with sign!) from your observed reading: True reading = Observed − Zero error.",
        ],
        advancedNote:
          "In non-standard JEE Advanced verniers where N VSD = (N − 2) MSD, derive LC directly from first principles instead of memorizing LC = MSD/N.",
        formulas: [
          { label: "Vernier Reading", expr: "R = MSR + (VSR × LC) − e₀" },
          { label: "Screw Gauge LC", expr: "LC = Pitch / N_CSD" },
          { label: "Positive Zero Error", expr: "True = Observed − (+e)" },
        ],
        rememberNote:
          "Negative zero error means the instrument reads less than zero — subtracting a negative number ADDS to the observed reading.",
        solvedExample: {
          question:
            "A screw gauge has pitch 1 mm and 100 divisions on circular scale. Zero error is −0.02 mm. MSR is 2 mm and CSR is 45. Find true diameter.",
          steps: [
            "LC = 1 / 100 = 0.01 mm.",
            "Observed reading = 2 + 45 × 0.01 = 2.45 mm.",
            "True reading = 2.45 − (−0.02) = 2.47 mm.",
          ],
          answer: "2.47 mm",
        },
        searchKeyword: "Vernier",
      },
      {
        id: "lab-experiments-18",
        subject: "Physics",
        chapterTitle: "Experimental Physics",
        title: "All 18 lab experiments",
        advSubtopics: "Errors in prescribed experiments (g, Y, focal length)",
        pyqMain: 14,
        pyqAdv: 5,
        simKind: "projectile",
        theoryParagraphs: [
          "JEE Main tests exact formulas and error sources from the 18 prescribed NCERT lab experiments: simple pendulum, Searle's apparatus, resonance tube, optical bench, meter bridge, and potentiometer.",
          "Focus on which parameter has the largest exponent — it dominates the final percentage error.",
        ],
        advancedNote:
          "For resonance column end-correction e = (l₂ − 3l₁)/2, remember speed of sound is v = 2f(l₂ − l₁), independent of end correction.",
        formulas: [
          { label: "Simple Pendulum", expr: "g = 4π² L / T²" },
          { label: "Resonance Tube", expr: "v = 2f (l₂ − l₁)" },
          { label: "Young's Modulus", expr: "Y = 4FL / (π d² Δl)" },
        ],
        rememberNote:
          "In a meter bridge, balance near 50 cm minimizes percentage error in unknown resistance.",
        solvedExample: {
          question:
            "In a resonance column experiment with f = 512 Hz, first and second resonances occur at 16 cm and 50 cm. Find the speed of sound.",
          steps: [
            "Use v = 2f(l₂ − l₁) to cancel end correction.",
            "l₂ − l₁ = 50 − 16 = 34 cm = 0.34 m.",
            "v = 2 × 512 × 0.34 = 348.16 m/s.",
          ],
          answer: "348.2 m/s",
        },
        searchKeyword: "Pendulum",
      },
    ],
  },
  {
    id: "vl-vectors",
    subject: "Physics",
    title: "Vectors",
    pyqMainTotal: 62,
    pyqAdvTotal: 12,
    topics: [
      {
        id: "vectors-adding-splitting",
        subject: "Physics",
        chapterTitle: "Vectors",
        title: "Vectors: adding and splitting",
        advSubtopics: "Resolution · Dot & cross products",
        pyqMain: 62,
        pyqAdv: 12,
        simKind: "projectile",
        theoryParagraphs: [
          "Split any vector into perpendicular components Aₓ = A cos θ and Aᵧ = A sin θ before adding multiple vectors together.",
          "Dot product A·B = AB cos θ gives a scalar and checks perpendicularity; cross product A×B gives a perpendicular vector whose magnitude is the parallelogram area.",
        ],
        advancedNote:
          "Scalar triple product [A B C] equals zero iff the three vectors are coplanar — a classic Advanced shortcut for geometry proofs.",
        formulas: [
          { label: "Resultant", expr: "R = √(A² + B² + 2AB cos θ)" },
          { label: "Dot Product", expr: "A · B = AB cos θ" },
          { label: "Cross Product", expr: "|A × B| = AB sin θ" },
        ],
        rememberNote:
          "Projection of A onto B is (A · B) / |B|, never divide by |A|!",
        solvedExample: {
          question:
            "Find the angle between A = î + ĵ and B = î − ĵ.",
          steps: [
            "Compute dot product: A·B = (1)(1) + (1)(−1) = 0.",
            "Since |A| ≠ 0 and |B| ≠ 0, cos θ = 0.",
            "Therefore θ = 90°.",
          ],
          answer: "90°",
        },
        searchKeyword: "Vector",
      },
    ],
  },
  {
    id: "vl-em-waves-group",
    subject: "Physics",
    title: "Electromagnetic Waves & Optics",
    pyqMainTotal: 133,
    pyqAdvTotal: 18,
    topics: [
      {
        id: "em-waves-topic",
        subject: "Physics",
        chapterTitle: "Electromagnetic Waves",
        title: "Electromagnetic waves",
        advSubtopics: "Maxwell's equations · Poynting vector · Spectrum",
        pyqMain: 133,
        pyqAdv: 18,
        isFreeFeatured: true,
        simKind: "em-wave",
        theoryParagraphs: [
          "An electromagnetic wave consists of mutually perpendicular electric (E) and magnetic (B) fields oscillating in phase, both perpendicular to the direction of wave propagation.",
          "The cross product E × B always points along the direction of propagation k̂, and E₀ / B₀ = c = 3 × 10⁸ m/s in vacuum.",
        ],
        advancedNote:
          "Average energy density is split equally between E and B fields: u_avg = ½ε₀E₀² = B₀²/(2μ₀). Radiation pressure doubles on a perfectly reflecting surface.",
        formulas: [
          { label: "Speed in Vacuum", expr: "c = 1 / √(μ₀ε₀) = E₀ / B₀" },
          { label: "Poynting Vector", expr: "S = (E × B) / μ₀" },
          { label: "Intensity", expr: "I = ½ ε₀ c E₀²" },
        ],
        rememberNote:
          "E and B oscillate IN PHASE — they reach zero and peak together, never 90° out of phase.",
        solvedExample: {
          question:
            "If the peak magnetic field of an EM wave in vacuum is B₀ = 200 nT, find the peak electric field E₀.",
          steps: [
            "Use E₀ = c · B₀.",
            "E₀ = (3 × 10⁸) × (200 × 10⁻⁹) = 60 V/m.",
          ],
          answer: "60 V/m",
        },
        searchKeyword: "Electromagnetic",
      },
    ],
  },
  {
    id: "vl-thermo-group",
    subject: "Physics",
    title: "Thermodynamics",
    pyqMainTotal: 129,
    pyqAdvTotal: 22,
    topics: [
      {
        id: "first-law-pv",
        subject: "Physics",
        chapterTitle: "Thermodynamics",
        title: "First law and P–V processes",
        advSubtopics: "Polytropic processes · Cyclic efficiency",
        pyqMain: 129,
        pyqAdv: 22,
        simKind: "pv-cycle",
        theoryParagraphs: [
          "The First Law states energy conservation for a gas: Q = ΔU + W. Internal energy change ΔU = nCᵥΔT depends only on temperature for an ideal gas.",
          "Work done W = ∫P dV is the signed area under the P–V curve: positive during expansion, negative during compression.",
        ],
        advancedNote:
          "For a polytropic process PVⁿ = const, molar heat capacity is C = Cᵥ + R/(1 − n). Check where C changes sign!",
        formulas: [
          { label: "First Law", expr: "Q = ΔU + W" },
          { label: "Isothermal Work", expr: "W = nRT ln(V₂ / V₁)" },
          { label: "Adiabatic Law", expr: "PV^γ = const" },
        ],
        rememberNote:
          "Clockwise P–V cycle gives positive net work output (heat engine); anticlockwise gives negative work (refrigerator).",
        solvedExample: {
          question:
            "An ideal gas absorbs 500 J of heat and does 200 J of work. Find the change in its internal energy ΔU.",
          steps: [
            "By First Law: ΔU = Q − W.",
            "ΔU = 500 − 200 = +300 J.",
          ],
          answer: "+300 J",
        },
        searchKeyword: "Thermodynamics",
      },
    ],
  },
  {
    id: "vl-atoms-group",
    subject: "Physics",
    title: "Atoms & Nuclei",
    pyqMainTotal: 110,
    pyqAdvTotal: 19,
    topics: [
      {
        id: "bohr-atom-spectrum",
        subject: "Physics",
        chapterTitle: "Atoms & Nuclei",
        title: "Bohr's atom and the hydrogen spectrum",
        advSubtopics: "Energy levels · Recoil · Series limits",
        pyqMain: 110,
        pyqAdv: 19,
        simKind: "bohr",
        theoryParagraphs: [
          "Electrons revolve in quantized orbits where angular momentum L = nh / (2π). Orbit radius grows as n²/Z while speed scales as Z/n.",
          "When an electron drops from higher orbit n₂ to lower orbit n₁, it emits a photon with energy ΔE = 13.6 Z² (1/n₁² − 1/n₂²) eV.",
        ],
        advancedNote:
          "For hydrogen-like ions with finite nuclear mass, replace electron mass m with reduced mass μ = mM/(m + M).",
        formulas: [
          { label: "Orbit Radius", expr: "rₙ = 0.529 (n² / Z) Å" },
          { label: "Orbit Energy", expr: "Eₙ = −13.6 (Z² / n²) eV" },
          { label: "Rydberg Formula", expr: "1/λ = RZ²(1/n₁² − 1/n₂²)" },
        ],
        rememberNote:
          "Maximum number of distinct emission lines from level n down to ground state is n(n − 1)/2.",
        solvedExample: {
          question:
            "Find the energy of the photon emitted when an electron in H-atom jumps from n = 3 to n = 2.",
          steps: [
            "E₃ = −13.6/9 = −1.51 eV; E₂ = −13.6/4 = −3.40 eV.",
            "ΔE = E₃ − E₂ = 1.89 eV (red Hα line).",
          ],
          answer: "1.89 eV",
        },
        searchKeyword: "Bohr",
      },
    ],
  },
];

function inferSimKind(subject: Subject, name: string): VisualSimKind {
  const s = name.toLowerCase();
  if (s.includes("unit") || s.includes("dimension") || s.includes("error")) return "dimensions";
  if (s.includes("wave") || s.includes("oscillat") || s.includes("ac") || s.includes("shm") || s.includes("optics") || s.includes("electromagnetic")) return "em-wave";
  if (s.includes("thermo") || s.includes("kinetic") || s.includes("heat") || s.includes("gas")) return "pv-cycle";
  if (s.includes("atom") || s.includes("bohr") || s.includes("nucle") || s.includes("modern") || s.includes("quantum")) return "bohr";
  if (subject === "Chemistry") return "molecule";
  if (subject === "Maths") return "conic";
  return "projectile";
}

function buildAllChapterGroups(): VisualLabChapterGroup[] {
  const existingTitles = new Set(
    FEATURED_PHYSICS_CHAPTERS.map((c) => c.title.toLowerCase())
  );

  const generated: VisualLabChapterGroup[] = [];

  for (const ch of ALL_CHAPTERS) {
    if (
      ch.subject === "Physics" &&
      (existingTitles.has(ch.name.toLowerCase()) ||
        ch.name.toLowerCase().includes("unit") ||
        ch.name.toLowerCase().includes("dimension") ||
        ch.name.toLowerCase().includes("experimental"))
    ) {
      continue;
    }

    const simKind = inferSimKind(ch.subject, ch.name);
    const topics: VisualLabTopic[] = ch.topics.slice(0, 4).map((t, idx) => {
      const mCount = Math.max(8, Math.round(ch.pyqCountMain / Math.max(1, ch.topics.length)));
      const aCount = Math.max(2, Math.round(ch.pyqCountAdv / Math.max(1, ch.topics.length)));
      return {
        id: `${ch.id}-${idx}`,
        subject: ch.subject,
        chapterTitle: ch.name,
        title: t.name,
        advSubtopics: ch.name,
        pyqMain: mCount,
        pyqAdv: aCount,
        isFreeFeatured: idx === 0 && ch.chance2027 >= 85,
        simKind,
        theoryParagraphs: [
          t.theory || ch.summary,
          `This concept sits inside ${ch.name} and carries high frequency in JEE Main (${t.chance2027}% expected chance in 2027).`,
        ],
        advancedNote:
          ch.examTraps[0] ||
          t.trap ||
          "Check edge cases, domain restrictions, and sign conventions before locking your answer.",
        formulas: [
          { label: t.name, expr: t.formula || ch.keyFormulas[0]?.expr || "Standard relation" },
          ...ch.keyFormulas.slice(0, 3).map((f) => ({ label: f.name, expr: f.expr })),
        ],
        rememberNote: t.trap || ch.exceptions[0] || ch.summary,
        solvedExample: {
          question: t.example || `Apply the core formula of ${t.name} from ${ch.name}.`,
          steps: [
            `Identify the governing rule: ${t.formula || ch.keyFormulas[0]?.expr || "core relation"}.`,
            "Substitute the given values carefully in SI / standard units.",
            `Verify against the common trap: ${t.trap || "watch signs and units"}.`,
          ],
          answer: `Follow the derived expression using ${t.formula || ch.name}.`,
        },
        searchKeyword: ch.name,
      };
    });

    if (topics.length > 0) {
      generated.push({
        id: `vl-${ch.id}`,
        subject: ch.subject,
        title: ch.name,
        pyqMainTotal: ch.pyqCountMain,
        pyqAdvTotal: ch.pyqCountAdv,
        topics,
      });
    }
  }

  return [...FEATURED_PHYSICS_CHAPTERS, ...generated];
}

const FEATURED_CHEM_MATH_GROUPS: VisualLabChapterGroup[] = [
  {
    id: "vl-chem-featured",
    subject: "Chemistry",
    title: "Coordination & Bonding",
    pyqMainTotal: 462,
    pyqAdvTotal: 96,
    topics: [
      {
        id: "vbt-cft",
        subject: "Chemistry",
        chapterTitle: "Coordination Compounds",
        title: "Valence bond and crystal field theory",
        advSubtopics: "Octahedral vs tetrahedral splitting · Pairing energy",
        pyqMain: 186,
        pyqAdv: 41,
        isFreeFeatured: true,
        simKind: "molecule",
        theoryParagraphs: [
          "Valence Bond Theory (VBT) explains complex geometry using inner (d²sp³) vs outer (sp³d²) hybridization, while Crystal Field Theory (CFT) explains color and magnetic moment through d-orbital splitting Δ₀ and Δₜ.",
          "Strong-field ligands (CN⁻, CO, en) cause Δ₀ > P so electrons pair up (low-spin), whereas weak-field ligands (F⁻, Cl⁻, H₂O) keep them unpaired (high-spin).",
        ],
        advancedNote:
          "Tetrahedral splitting Δₜ ≈ (4/9) Δ₀ is almost always smaller than pairing energy P, so tetrahedral 3d complexes are virtually always high-spin!",
        formulas: [
          { label: "CFSE (Octahedral)", expr: "CFSE = (−0.4 t₂g + 0.6 eg) Δ₀ + nP" },
          { label: "Spin-only Magnetic Moment", expr: "μ = √[n(n + 2)] BM" },
          { label: "Splitting Ratio", expr: "Δₜ ≈ (4/9) Δ₀" },
        ],
        rememberNote:
          "Always count unpaired electrons AFTER checking ligand strength in spectrochemical series.",
        solvedExample: {
          question: "Find the spin-only magnetic moment of [Fe(CN)₆]³⁻.",
          steps: [
            "Fe is in +3 state → 3d⁵ configuration.",
            "CN⁻ is a strong-field ligand → pairs into t₂g⁵ eg⁰ leaving 1 unpaired electron.",
            "μ = √(1 × 3) = √3 ≈ 1.73 BM.",
          ],
          answer: "1.73 BM",
        },
        searchKeyword: "Coordination",
      },
      {
        id: "periodic-trends",
        subject: "Chemistry",
        chapterTitle: "Periodic Properties",
        title: "Periodic trends",
        advSubtopics: "IE exceptions · Electron gain enthalpy · Screening",
        pyqMain: 151,
        pyqAdv: 24,
        simKind: "bohr",
        theoryParagraphs: [
          "Atomic radius shrinks left-to-right due to higher Z_eff and grows top-to-bottom as new shells are added.",
          "Ionization energy and electronegativity rise across a period, except at half-filled (N > O) and fully filled (Be > B) subshells.",
        ],
        advancedNote:
          "Watch d- and f-block contractions: Ga ≈ Al in size, and Zr ≈ Hf due to lanthanoid contraction.",
        formulas: [
          { label: "Effective Nuclear Charge", expr: "Z_eff = Z − σ" },
          { label: "IE₁ Exception (Period 2)", expr: "N (2p³) > O (2p⁴)" },
          { label: "EA₁ Exception (Halogens)", expr: "Cl > F > Br > I" },
        ],
        rememberNote:
          "Chlorine has a MORE negative electron gain enthalpy than fluorine because of electron-electron repulsion in compact 2p.",
        solvedExample: {
          question: "Arrange B, C, N, O in increasing order of first ionization enthalpy.",
          steps: [
            "General trend across Period 2 increases left to right.",
            "Exception: half-filled 2p³ in N makes IE₁(N) > IE₁(O).",
          ],
          answer: "B < C < O < N",
        },
        searchKeyword: "Periodic",
      },
      {
        id: "vsepr-shapes",
        subject: "Chemistry",
        chapterTitle: "Chemical Bonding",
        title: "VSEPR shapes and bond parameters",
        advSubtopics: "Bent's rule · Lone-pair repulsion · Dipole moment",
        pyqMain: 125,
        pyqAdv: 22,
        simKind: "molecule",
        theoryParagraphs: [
          "Electron pairs around the central atom arrange themselves in 3D to minimize repulsion in the order LP–LP > LP–BP > BP–BP.",
          "Hybridization fixes electron-domain geometry; lone pairs then bend the observed molecular shape (e.g. NH₃ pyramidal 107°, H₂O bent 104.5°).",
        ],
        advancedNote:
          "By Bent's rule, more electronegative substituents prefer orbitals with higher p-character (axial positions in trigonal bipyramidal PCl₃F₂).",
        formulas: [
          { label: "Steric Number", expr: "SN = Bonded atoms + Lone pairs" },
          { label: "Bond Order (MOT)", expr: "BO = ½ (N_b − N_a)" },
        ],
        rememberNote:
          "In sp³d (TBP), lone pairs ALWAYS occupy equatorial positions to minimize 90° repulsions.",
        solvedExample: {
          question: "Predict the shape of SF₄.",
          steps: [
            "S has 6 valence electrons; 4 bond with F + 1 lone pair → SN = 5 (sp³d).",
            "Lone pair sits at an equatorial site → See-saw shape.",
          ],
          answer: "See-saw",
        },
        searchKeyword: "Bonding",
      },
      {
        id: "alkenes-alkynes",
        subject: "Chemistry",
        chapterTitle: "Hydrocarbons",
        title: "Alkenes and alkynes",
        advSubtopics: "Ozonolysis · Stereospecific addition · Hydration",
        pyqMain: 114,
        pyqAdv: 19,
        simKind: "molecule",
        theoryParagraphs: [
          "Alkenes undergo electrophilic addition via carbocation intermediates (Markovnikov) or cyclic halonium ions (anti-addition).",
          "Reductive ozonolysis (O₃ / Zn–H₂O) cleaves C=C directly into two carbonyls (C=O + O=C) — the fastest way to deduce unknown alkene structure.",
        ],
        advancedNote:
          "Compare hydroboration–oxidation (syn, anti-Markovnikov) vs oxymercuration–demercuration (Markovnikov, NO rearrangement!).",
        formulas: [
          { label: "Ozonolysis", expr: "R₁R₂C=CR₃R₄ → R₁R₂C=O + O=CR₃R₄" },
          { label: "Lindlar Catalyst", expr: "Alkyne → cis-Alkene (syn)" },
          { label: "Birch (Na / liq. NH₃)", expr: "Alkyne → trans-Alkene (anti)" },
        ],
        rememberNote:
          "Terminal alkynes (RC≡CH) react with Tollen's or ammoniacal CuCl to give a precipitate; internal alkynes do not.",
        solvedExample: {
          question: "What product forms when 2-butyne is treated with Na / liquid NH₃?",
          steps: [
            "Na / liq. NH₃ performs anti-addition of hydrogen across the triple bond.",
            "This selectively gives the trans-alkene.",
          ],
          answer: "trans-2-butene",
        },
        searchKeyword: "Alkene",
      },
    ],
  },
  {
    id: "vl-math-featured",
    subject: "Maths",
    title: "High-Weightage Maths",
    pyqMainTotal: 661,
    pyqAdvTotal: 118,
    topics: [
      {
        id: "pnc-topic",
        subject: "Maths",
        chapterTitle: "Permutations & Combinations",
        title: "Permutations and combinations",
        advSubtopics: "Beggar's method · Derangements · Grouping",
        pyqMain: 183,
        pyqAdv: 34,
        isFreeFeatured: true,
        simKind: "conic",
        theoryParagraphs: [
          "Use permutations (ⁿPᵣ) when order matters and combinations (ⁿCᵣ) when only selection matters.",
          "For distributing n identical objects into r distinct boxes, Stars & Bars gives ⁿ⁺ʳ⁻¹Cᵣ₋₁ ways.",
        ],
        advancedNote:
          "For identical groups of size k in equal-sized teams, always divide by m! where m is the number of equal groups.",
        formulas: [
          { label: "Circular Permutations", expr: "(n − 1)!  (necklace: (n−1)!/2)" },
          { label: "Stars & Bars", expr: "ⁿ⁺ʳ⁻¹Cᵣ₋₁" },
          { label: "Derangements", expr: "Dₙ = n! Σ (−1)ᵏ / k!" },
        ],
        rememberNote:
          "D₁ = 0, D₂ = 1, D₃ = 2, D₄ = 9, D₅ = 44 — memorize these five values for instant exam speed!",
        solvedExample: {
          question: "In how many ways can 4 letters be placed in 4 addressed envelopes so NONE goes to the right envelope?",
          steps: ["This is directly D₄.", "D₄ = 4!(1/2 − 1/6 + 1/24) = 12 − 4 + 1 = 9."],
          answer: "9",
        },
        searchKeyword: "Permutation",
      },
      {
        id: "lines-shortest-distance",
        subject: "Maths",
        chapterTitle: "3D Geometry",
        title: "Lines in space and shortest distance",
        advSubtopics: "Skew lines · Image of a point · Coplanarity",
        pyqMain: 172,
        pyqAdv: 30,
        simKind: "conic",
        theoryParagraphs: [
          "Two lines in 3D that are neither parallel nor intersecting are skew lines. Their shortest distance lies along the unique common perpendicular parallel to b₁ × b₂.",
          "If the shortest distance equals zero, the lines intersect and are coplanar.",
        ],
        advancedNote:
          "For parallel lines (b₁ ∥ b₂), don't divide by |b₁ × b₂| = 0; instead use |(a₂ − a₁) × b| / |b|.",
        formulas: [
          { label: "Skew Line Distance", expr: "d = |(a₂ − a₁) · (b₁ × b₂)| / |b₁ × b₂|" },
          { label: "Parallel Lines", expr: "d = |(a₂ − a₁) × b| / |b|" },
        ],
        rememberNote:
          "Always verify whether direction ratios b₁ and b₂ are proportional before applying the skew-line formula.",
        solvedExample: {
          question: "Find the condition for two 3D lines r = a₁ + λb₁ and r = a₂ + μb₂ to be coplanar.",
          steps: ["Coplanar iff shortest distance = 0.", "Hence scalar triple product [a₂ − a₁, b₁, b₂] = 0."],
          answer: "(a₂ − a₁) · (b₁ × b₂) = 0",
        },
        searchKeyword: "3D",
      },
      {
        id: "binomial-general-term",
        subject: "Maths",
        chapterTitle: "Binomial Theorem",
        title: "Binomial theorem and general term",
        advSubtopics: "Independent term · Remainder · Series sums",
        pyqMain: 156,
        pyqAdv: 26,
        simKind: "conic",
        theoryParagraphs: [
          "The (r + 1)-th term in (a + b)ⁿ is Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ bʳ. Almost every JEE Main question reduces to equating the exponent of x in Tᵣ₊₁ to the required power.",
          "Sum of all binomial coefficients is 2ⁿ; alternating sum is 0.",
        ],
        advancedNote:
          "For remainders like 7¹⁰³ mod 25, rewrite base near a multiple of the divisor: 7² = 49 = 50 − 1.",
        formulas: [
          { label: "General Term", expr: "Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ bʳ" },
          { label: "Middle Term (n even)", expr: "T_(n/2 + 1)" },
          { label: "Coefficient Sum", expr: "Σ ⁿCᵣ = 2ⁿ" },
        ],
        rememberNote:
          "Always check that r is a non-negative integer with 0 ≤ r ≤ n after solving the exponent equation.",
        solvedExample: {
          question: "Find the term independent of x in (x² + 1/x)⁹.",
          steps: ["Tᵣ₊₁ = ⁹Cᵣ x^(18 − 3r).", "Set 18 − 3r = 0 ⇒ r = 6.", "Coefficient = ⁹C₆ = ⁹C₃ = 84."],
          answer: "84",
        },
        searchKeyword: "Binomial",
      },
      {
        id: "area-between-curves",
        subject: "Maths",
        chapterTitle: "Area Under Curves",
        title: "Area between curves",
        advSubtopics: "Intersection points · Symmetry · Parabola shortcuts",
        pyqMain: 150,
        pyqAdv: 28,
        simKind: "conic",
        theoryParagraphs: [
          "Always sketch the curves first, mark intersection points, and integrate (Upper − Lower) along x (or Right − Left along y).",
          "Exploit symmetry about axes to cut computation in half and avoid sign errors.",
        ],
        advancedNote:
          "Memorize standard parabola-line and parabola-parabola areas — they save 2–3 minutes on almost every JEE Main shift!",
        formulas: [
          { label: "Two Curves", expr: "A = ∫ₐᵇ |f(x) − g(x)| dx" },
          { label: "y² = 4ax & x² = 4by", expr: "A = 16ab / 3" },
          { label: "y² = 4ax & y = mx", expr: "A = 8a² / (3m³)" },
        ],
        rememberNote:
          "Area is always non-negative — wrap in absolute value or split whenever the two curves cross inside [a, b].",
        solvedExample: {
          question: "Find the area enclosed between y² = 4x and x² = 4y.",
          steps: ["Both have a = b = 1.", "Shortcut: A = 16ab/3 = 16/3 sq. units."],
          answer: "16/3 sq. units",
        },
        searchKeyword: "Area",
      },
    ],
  },
];

export const VISUAL_LAB_GROUPS: VisualLabChapterGroup[] = [
  ...FEATURED_CHEM_MATH_GROUPS,
  ...buildAllChapterGroups(),
];

export const LANDING_TOPICS_BY_SUBJECT: Record<
  "Physics" | "Chemistry" | "Maths",
  { id: string; title: string; pyqs: number }[]
> = {
  Physics: [
    { id: "em-waves-topic", title: "Electromagnetic waves", pyqs: 133 },
    { id: "first-law-pv", title: "First law and P–V processes", pyqs: 129 },
    { id: "units-dimensional-analysis", title: "Units and dimensional analysis", pyqs: 122 },
    { id: "bohr-atom-spectrum", title: "Bohr's atom and the hydrogen spectrum", pyqs: 110 },
  ],
  Chemistry: [
    { id: "vbt-cft", title: "Valence bond and crystal field theory", pyqs: 186 },
    { id: "periodic-trends", title: "Periodic trends", pyqs: 151 },
    { id: "vsepr-shapes", title: "VSEPR shapes and bond parameters", pyqs: 125 },
    { id: "alkenes-alkynes", title: "Alkenes and alkynes", pyqs: 114 },
  ],
  Maths: [
    { id: "pnc-topic", title: "Permutations and combinations", pyqs: 183 },
    { id: "lines-shortest-distance", title: "Lines in space and shortest distance", pyqs: 172 },
    { id: "binomial-general-term", title: "Binomial theorem and general term", pyqs: 156 },
    { id: "area-between-curves", title: "Area between curves", pyqs: 150 },
  ],
};

export function findVisualTopicById(id: string): VisualLabTopic | undefined {
  for (const g of VISUAL_LAB_GROUPS) {
    const found = g.topics.find((t) => t.id === id);
    if (found) return found;
  }
  return undefined;
}
