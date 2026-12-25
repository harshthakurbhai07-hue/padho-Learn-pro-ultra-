import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";

export type BigLabId =
  | "eb-fields"
  | "rolling"
  | "ray-optics"
  | "shm-phasors"
  | "sn1-sn2-e2"
  | "chirality"
  | "vsepr-cft"
  | "atomic-orbitals"
  | "vectors-3d"
  | "complex-rot"
  | "calculus-lmvt"
  | "conics-four";

interface BigLabMeta {
  id: BigLabId;
  subject: "Physics" | "Chemistry" | "Maths";
  title: string;
  subtitle: string;
  featuredHero?: boolean;
  formula: string;
  insight: string;
}

const BIG_LABS: BigLabMeta[] = [
  // Featured 4 Physics hero cards
  {
    id: "eb-fields",
    subject: "Physics",
    title: "Charged particle in E and B fields",
    subtitle: "Launch a proton, bend it into a helix, then balance E against B.",
    featuredHero: true,
    formula: "F = q(E + v × B)  |  r = mv sin θ / qB",
    insight: "When E/B = v (perpendicular fields), the net Lorentz force is zero — the velocity selector passes straight through!",
  },
  {
    id: "rolling",
    subject: "Physics",
    title: "Rolling, slipping and toppling",
    subtitle: "See friction change its mind, race four bodies down a slope, and hit the sweet spot.",
    featuredHero: true,
    formula: "a = g sin θ / (1 + I / mR²)",
    insight: "Solid sphere (I = 2/5 mR²) always wins the race down an incline ahead of disc, hollow sphere, and ring.",
  },
  {
    id: "ray-optics",
    subject: "Physics",
    title: "Ray optics, TIR prism and double slit",
    subtitle: "Drag the object, bend the rays, trap the light, then shift the fringes with a slab.",
    featuredHero: true,
    formula: "1/v − 1/u = 1/f  |  sin θ_c = 1/μ",
    insight: "Inserting a glass slab of thickness t shifts the central bright fringe toward the slab by Δy = (μ − 1)t·D/d.",
  },
  {
    id: "shm-phasors",
    subject: "Physics",
    title: "SHM, phasors and standing waves",
    subtitle: "See why the last half of the way takes twice as long, then tune two organ pipes.",
    featuredHero: true,
    formula: "x = A sin(ωt + φ)  |  v = ω√(A² − x²)",
    insight: "From 0 → A/2 takes T/12, whereas from A/2 → A takes T/6 — exactly TWICE as long!",
  },
  // Chemistry 4 cards
  {
    id: "sn1-sn2-e2",
    subject: "Chemistry",
    title: "SN2, SN1 and E2 in 3D",
    subtitle: "Backside attack inversion vs planar carbocation racemization.",
    formula: "Rate(SN2) = k[R–X][Nu⁻]  |  100% Walden inversion",
    insight: "Polar aprotic solvents (DMSO, acetone) supercharge SN2; polar protic solvents favor SN1.",
  },
  {
    id: "chirality",
    subject: "Chemistry",
    title: "Chirality, R/S and projections in 3D",
    subtitle: "Priority rules, Newman/Fischer swaps, and meso planes.",
    formula: "CIP priority: higher atomic number Z gets priority 1",
    insight: "Two swaps on a chiral center keep configuration identical; one swap inverts R ↔ S.",
  },
  {
    id: "vsepr-cft",
    subject: "Chemistry",
    title: "VSEPR shapes and crystal field splitting",
    subtitle: "3D ligand repulsion paired with t₂g / eg orbital splitting.",
    formula: "Δₜ ≈ (4/9) Δ₀  |  μ = √[n(n+2)] BM",
    insight: "Strong-field ligands force pairing when Δ₀ > P, switching complexes to low-spin.",
  },
  {
    id: "atomic-orbitals",
    subject: "Chemistry",
    title: "Atomic orbitals, nodes and radial probability",
    subtitle: "Inspect s, p, d nodal planes and 4πr²ψ² peaks.",
    formula: "Radial nodes = n − l − 1  |  Angular nodes = l",
    insight: "Total nodes always equal (n − 1) regardless of subshell type!",
  },
  // Maths 4 cards
  {
    id: "vectors-3d",
    subject: "Maths",
    title: "3D vectors, skew lines and planes",
    subtitle: "Visualize common perpendiculars and shortest distance.",
    formula: "d = |(a₂ − a₁) · (b₁ × b₂)| / |b₁ × b₂|",
    insight: "Zero scalar triple product guarantees the two lines lie in the same plane.",
  },
  {
    id: "complex-rot",
    subject: "Maths",
    title: "Complex numbers: rotation and loci",
    subtitle: "Rotate vectors by e^(iθ) and trace circle/bisector loci.",
    formula: "(z₂ − z₀)/(z₁ − z₀) = (r₂/r₁) e^(iθ)",
    insight: "|z − z₁| = |z − z₂| is the perpendicular bisector of the segment joining z₁ and z₂.",
  },
  {
    id: "calculus-lmvt",
    subject: "Maths",
    title: "Calculus: LMVT, derivatives and area",
    subtitle: "Slide secants to match parallel tangents and shade areas.",
    formula: "f′(c) = [f(b) − f(a)] / (b − a)",
    insight: "Continuous on [a, b] and differentiable on (a, b) guarantees at least one parallel tangent.",
  },
  {
    id: "conics-four",
    subject: "Maths",
    title: "Conics: one curve, four shapes",
    subtitle: "Morph eccentricity smoothly across circle, ellipse, parabola, hyperbola.",
    formula: "PS = e · PM  |  e = 0, <1, =1, >1",
    insight: "Focal property: light emitted from one focus of an ellipse reflects cleanly into the other focus!",
  },
];

// All 77 real JEE organic reaction mechanisms grouped cleanly
interface MechanismItem {
  id: number;
  name: string;
  category: string;
  reagent: string;
  keyStep: string;
  stereoNote: string;
}

const MECHANISM_SEED: [string, string, string, string, string][] = [
  ["Aldol Condensation", "Carbonyls", "dil. NaOH, Δ", "Enolate attacks carbonyl → β-hydroxy ketone → α,β-unsaturated carbonyl", "E1cb dehydration favors trans enone"],
  ["Cross-Aldol", "Carbonyls", "NaOH / LDA, Δ", "Non-enolizable partner acts purely as electrophile", "Kinetic vs thermodynamic enolate"],
  ["Cannizzaro Reaction", "Carbonyls", "conc. NaOH (50%)", "No α-H aldehyde disproportionates via hydride transfer", "Slowest step is intermolecular H⁻ shift"],
  ["Cross-Cannizzaro", "Carbonyls", "HCHO + conc. NaOH", "HCHO gets oxidized to formate; other aldehyde reduces to alcohol", "Higher reactivity of HCHO"],
  ["Claisen Condensation", "Carbonyls", "NaOEt / EtOH, then H⁺", "Ester enolate adds to ester → β-keto ester", "Needs ≥ 2 α-hydrogens to pull equilibrium"],
  ["Dieckmann Condensation", "Carbonyls", "NaOEt, Δ", "Intramolecular Claisen gives 5- or 6-membered ring", "Best yield for diesters C6–C7"],
  ["Perkin Reaction", "Carbonyls", "(RCO)₂O / RCOONa, Δ", "Aromatic aldehyde + anhydride → α,β-unsaturated acid", "Trans-cinnamic acid major"],
  ["Knoevenagel Condensation", "Carbonyls", "Base + active methylene", "Aldehyde condenses with malonic ester derivatives", "Decarboxylation on heating"],
  ["Benzoin Condensation", "Carbonyls", "KCN / EtOH–H₂O", "CN⁻ reverses aldehyde polarity (umpolung)", "Forms α-hydroxy ketone"],
  ["Haloform Reaction", "Carbonyls", "X₂ / NaOH", "Methyl ketone undergoes exhaustive α-halogenation → CHX₃", "Positive for CH₃CO– and CH₃CH(OH)–"],
  ["Wittig Reaction", "Carbonyls", "Ph₃P=CHR", "Oxaphosphetane intermediate gives alkene cleanly", "No double-bond migration"],
  ["Reformatsky Reaction", "Carbonyls", "BrCH₂COOEt + Zn", "Organozinc enolate adds to aldehyde/ketone", "Gives β-hydroxy ester"],
  ["Beckmann Rearrangement", "Rearrangements", "H₂SO₄ / PCl₅ / TsCl", "Group anti to –OH migrates to N → substituted amide", "100% stereospecific migration"],
  ["Hofmann Bromamide", "Rearrangements", "Br₂ / NaOH", "R-CONH₂ loses C=O via isocyanate → 1° amine (C−1)", "Retention of configuration at migrating C"],
  ["Curtius Rearrangement", "Rearrangements", "RCON₃, Δ", "Acyl azide loses N₂ → isocyanate → amine", "Retention at chiral center"],
  ["Schmidt Rearrangement", "Rearrangements", "HN₃ / H₂SO₄", "Carboxylic acid → 1° amine via acyl azide", "Retention of configuration"],
  ["Pinacol–Pinacolone", "Rearrangements", "H⁺, Δ", "1,2-diol loses H₂O → carbocation → 1,2-shift → ketone", "Migratory aptitude: H > Ph > 3° > 2° > 1°"],
  ["Fries Rearrangement", "Rearrangements", "AlCl₃, Δ", "Phenyl ester → o-/p-hydroxy ketone", "Low temp → para; high temp → ortho"],
  ["Claisen Rearrangement", "Rearrangements", "Δ (200°C)", "[3,3]-sigmatropic shift of allyl aryl ether → o-allylphenol", "Concerted 6-electron ring"],
  ["Favorskii Rearrangement", "Rearrangements", "α-haloketone + OH⁻", "Cyclopropanone intermediate → ring-contracted ester/acid", "Symmetrical intermediate scrambling"],
  ["Wagner–Meerwein Shift", "Rearrangements", "H⁺ / Heat", "1,2-alkyl or hydride shift forms more stable carbocation", "Common in neopentyl systems"],
  ["SN2 Substitution", "Sub & Elim", "Strong Nu⁻, DMSO", "Concerted single-step backside attack", "100% Walden inversion"],
  ["SN1 Substitution", "Sub & Elim", "Weak Nu, H₂O/ROH", "Planar carbocation intermediate trapped from either face", "Racemic mixture + rearrangements"],
  ["SNi (Darzen)", "Sub & Elim", "SOCl₂ (no pyridine)", "Ion-pair collapse inside solvent cage", "Net retention of configuration"],
  ["NGP (Neighboring Group)", "Sub & Elim", "β-S / β-Ph / β-NR₂", "Internal backside attack + external attack = double inversion", "Net retention + fast rate"],
  ["E2 Elimination", "Sub & Elim", "t-BuOK / alc. KOH", "Concerted anti-periplanar β-H removal", "Bulky base → Hofmann product"],
  ["E1 Elimination", "Sub & Elim", "H₂SO₄ / Δ", "Carbocation → deprotonation gives Saytzeff alkene", "No anti-periplanar requirement"],
  ["E1cb Elimination", "Sub & Elim", "Base, poor LG", "Carbanion forms first, then leaving group exits", "Favored by –NO₂, –C=O groups"],
  ["Finkelstein Reaction", "Sub & Elim", "NaI / dry acetone", "SN2 halogen exchange drives NaCl/NaBr precipitation", "Best for 1° alkyl halides"],
  ["Swarts Reaction", "Sub & Elim", "AgF / SbF₃ / Hg₂F₂", "Exchanges Cl/Br for F to make alkyl fluorides", "Avoids explosive F₂"],
  ["Williamson Ether Synth.", "Sub & Elim", "RO⁻ + 1° R′–X", "SN2 attack by alkoxide on unhindered halide", "3° halide gives E2 alkene"],
  ["Gabriel Phthalimide", "Sub & Elim", "K-phthalimide + R–X", "SN2 gives pure 1° aliphatic amine", "Fails for aryl halides"],
  ["Electrophilic Nitration", "Aromatic", "conc. HNO₃ + H₂SO₄", "NO₂⁺ generated → σ-complex → deprotonation", "No kinetic isotope effect"],
  ["Sulfonation", "Aromatic", "SO₃ / oleum", "Reversible electrophilic attack forms ArSO₃H", "Shows primary KIE"],
  ["Friedel–Crafts Alkylation", "Aromatic", "R–Cl / AlCl₃", "Carbocation attacks benzene ring", "Polyalkylation + rearrangement"],
  ["Friedel–Crafts Acylation", "Aromatic", "RCOCl / AlCl₃", "Acylium ion (R–C≡O⁺) attacks ring cleanly", "NO rearrangement, NO polyacylation"],
  ["Reimer–Tiemann", "Aromatic", "CHCl₃ / NaOH", "Dichlorocarbene (:CCl₂) attacks phenoxide → salicylaldehyde", "Major ortho product"],
  ["Kolbe–Schmitt", "Aromatic", "CO₂ / NaOH, pressure", "Phenoxide attacks CO₂ → salicylic acid", "Na → ortho; K → para"],
  ["Gattermann–Koch", "Aromatic", "CO + HCl / AlCl₃", "Benzene → benzaldehyde directly", "Fails with strongly deactivated rings"],
  ["Gattermann Formylation", "Aromatic", "HCN + HCl / AlCl₃", "Activated rings / phenols → aryl aldehydes", "Alternative to Gattermann–Koch"],
  ["Sandmeyer Reaction", "Aromatic", "ArN₂⁺ + CuX / HX", "Replaces diazonium with Cl, Br, or CN via radical path", "High yield regiospecific"],
  ["Balz–Schiemann", "Aromatic", "HBF₄, Δ", "Diazonium fluoroborate decomposes → Ar–F", "Cleanest aryl fluoride route"],
  ["Azo Coupling", "Aromatic", "ArN₂⁺ + phenol / aniline", "Electrophilic coupling forms brightly colored azo dye", "Phenol pH 9–10; aniline pH 4–5"],
  ["Carbylamine Test", "Aromatic", "CHCl₃ + alc. KOH", "1° amine forms foul-smelling isocyanide (R–NC)", "Negative for 2° & 3° amines"],
  ["Diazotization", "Aromatic", "NaNO₂ + HCl (0–5°C)", "Aniline → stable benzene diazonium salt", "Temp > 5°C hydrolyzes to phenol"],
  ["Clemmensen Reduction", "Ox/Red", "Zn–Hg / conc. HCl", "Converts C=O directly to –CH₂– (acidic)", "Avoid acid-sensitive –OH groups"],
  ["Wolff–Kishner", "Ox/Red", "NH₂NH₂ / KOH, glycol", "Converts C=O directly to –CH₂– (basic)", "Use for acid-sensitive substrates"],
  ["Rosenmund Reduction", "Ox/Red", "H₂ / Pd–BaSO₄", "Poisoned catalyst stops acid chloride at aldehyde", "Never reduces to alcohol"],
  ["Stephen Reduction", "Ox/Red", "SnCl₂ + HCl, then H₂O", "Nitrile → iminium salt → aldehyde", "Selective partial reduction"],
  ["DIBAL-H Reduction", "Ox/Red", "DIBAL-H, −78°C", "Ester/nitrile cleanly stops at aldehyde", "Low temperature is critical"],
  ["Birch Reduction", "Ox/Red", "Na / liq. NH₃ + EtOH", "1,4-reduction of benzene ring → unconjugated diene", "EDG stays on C=C; EWG becomes CH"],
  ["Lindlar Reduction", "Ox/Red", "H₂ / Pd–CaCO₃, quinoline", "Internal alkyne → cis-alkene (syn)", "Stops before alkane"],
  ["Etard Reaction", "Ox/Red", "CrO₂Cl₂ / CS₂", "Toluene → brown Etard complex → benzaldehyde", "Stops before benzoic acid"],
  ["Oppenauer Oxidation", "Ox/Red", "Al(O-iPr)₃ / acetone", "2° alcohol → ketone selectively", "Reverse of MPV reduction"],
  ["MPV Reduction", "Ox/Red", "Al(O-iPr)₃ / i-PrOH", "Ketone/aldehyde → alcohol via cyclic hydride shift", "Leaves C=C untouched"],
  ["Swern Oxidation", "Ox/Red", "(COCl)₂, DMSO, Et₃N", "1° alcohol → aldehyde without over-oxidation", "Clean non-chromium route"],
  ["PCC Oxidation", "Ox/Red", "PCC / CH₂Cl₂", "Anhydrous Cr(VI) stops 1° alcohol at aldehyde", "No water → no gem-diol"],
  ["Reductive Ozonolysis", "Add & Cleave", "O₃, then Zn / H₂O", "Cleaves C=C into two C=O fragments", "Fast structure solver"],
  ["Oxidative Ozonolysis", "Add & Cleave", "O₃, then H₂O₂", "Aldehyde fragments oxidize further to acids", "Terminal =CH₂ → CO₂"],
  ["Hydroboration–Oxidation", "Add & Cleave", "BH₃·THF, H₂O₂/OH⁻", "Syn anti-Markovnikov alcohol addition", "NO carbocation rearrangement"],
  ["Oxymercuration–Demerc.", "Add & Cleave", "Hg(OAc)₂/H₂O, NaBH₄", "Markovnikov alcohol via mercurinium ion", "NO rearrangement"],
  ["Markovnikov HBr", "Add & Cleave", "HBr (dark)", "Electrophilic H⁺ → stable carbocation → Br⁻", "Rearrangement possible"],
  ["Kharasch Peroxide Effect", "Add & Cleave", "HBr + ROOR", "Free-radical anti-Markovnikov addition", "Works ONLY for HBr, not HCl/HI"],
  ["Bromination of Alkene", "Add & Cleave", "Br₂ / CCl₄", "Cyclic bromonium ion opens by backside attack", "Anti-addition (meso/racemic rules)"],
  ["Syn Dihydroxylation", "Add & Cleave", "cold dil. KMnO₄ / OsO₄", "Concerted cyclic ester → cis-1,2-diol", "Decolorizes Baeyer's reagent"],
  ["Anti Dihydroxylation", "Add & Cleave", "mCPBA, then H₃O⁺", "Epoxide opens anti to give trans-1,2-diol", "Opposite of OsO₄"],
  ["Grignard Addition", "Add & Cleave", "RMgBr, then H₃O⁺", "Carbanion-like R⁻ attacks carbonyls / epoxides", "Avoid acidic –OH/–NH protons"],
  ["Diels–Alder [4+2]", "Pericyclic", "Diene + Dienophile, Δ", "Concerted 6π cycloaddition → cyclohexene ring", "Syn addition, endo rule"],
  ["HVZ Reaction", "Carbonyls", "X₂ / red P, H₂O", "Replaces α-H of carboxylic acid with Br/Cl", "Route to α-amino acids"],
  ["Arndt–Eistert", "Rearrangements", "CH₂N₂, Ag₂O, H₂O", "Homologates RCOOH → RCH₂COOH via ketene", "Adds exactly 1 CH₂"],
  ["Baeyer–Villiger", "Ox/Red", "mCPBA / RCO₃H", "Inserts O next to C=O → ester / lactone", "Retention at migrating chiral C"],
  ["Hofmann Exhaustive", "Sub & Elim", "excess MeI, Ag₂O, Δ", "Quaternary ammonium salt → least substituted alkene", "Anti-E2 Hofmann major"],
  ["Wurtz Coupling", "Sub & Elim", "Na / dry ether", "2 R–X → symmetrical alkane R–R", "Best for symmetrical even-C alkanes"],
  ["Corey–House Synth.", "Sub & Elim", "R₂CuLi + R′–X", "Clean unsymmetrical alkane synthesis", "Avoids Wurtz mixtures"],
  ["Kucherov Hydration", "Add & Cleave", "HgSO₄ / H₂SO₄", "Alkyne hydrates → enol → tautomerizes to ketone", "Acetylene uniquely gives CH₃CHO"],
  ["Ullmann Coupling", "Aromatic", "Ar–I + Cu, Δ", "Couples aryl iodides into biaryls", "Needs electron-withdrawing groups"],
  ["Tollen's Silver Mirror", "Ox/Red", "[Ag(NH₃)₂]⁺ / OH⁻", "Aldehydes reduce Ag⁺ → shiny silver mirror", "Distinguishes aldehyde vs ketone"],
];

const ALL_77_MECHANISMS: MechanismItem[] = MECHANISM_SEED.map((row, idx) => ({
  id: idx + 1,
  name: row[0],
  category: row[1],
  reagent: row[2],
  keyStep: row[3],
  stereoNote: row[4],
}));

// === CUSTOM GLOWING SVG THUMBNAILS MATCHING ALL 7 SCREENSHOTS ===
const BigLabArtwork: React.FC<{ id: BigLabId; compact?: boolean }> = ({ id, compact }) => {
  const cls = compact
    ? "w-full h-[126px] object-cover block"
    : "w-full h-[196px] sm:h-[218px] object-cover block";

  if (id === "eb-fields") {
    return (
      <svg viewBox="0 0 380 190" className={cls} aria-hidden="true">
        <rect width="380" height="190" fill="#060b14" />
        {/* 3D grid lines */}
        <path d="M25 160 L120 20 L360 20 L270 160 Z" fill="none" stroke="#1e293b" strokeWidth="1" />
        <line x1="20" y1="120" x2="365" y2="55" stroke="#34d399" strokeOpacity="0.4" strokeWidth="1.4" />
        <line x1="65" y1="168" x2="360" y2="95" stroke="#34d399" strokeOpacity="0.25" strokeWidth="1.2" />
        {/* Helix */}
        <path
          d="M90 120 C115 48, 152 46, 160 105 C168 158, 200 148, 218 82 C236 28, 268 38, 278 92 C288 138, 318 128, 336 68"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M90 120 C115 48, 152 46, 160 105 C168 158, 200 148, 218 82 C236 28, 268 38, 278 92 C288 138, 318 128, 336 68"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="1"
          strokeOpacity="0.7"
        />
        {/* Proton + E/B vectors */}
        <circle cx="90" cy="120" r="22" fill="#fb7185" opacity="0.26" />
        <line x1="90" y1="120" x2="112" y2="62" stroke="#38bdf8" strokeWidth="4.2" strokeLinecap="round" />
        <polygon points="116,52 104,64 119,69" fill="#7dd3fc" />
        <line x1="90" y1="120" x2="148" y2="165" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
        <polygon points="156,171 140,168 148,156" fill="#fda4af" />
        <circle cx="90" cy="120" r="9" fill="#fb7185" />
      </svg>
    );
  }

  if (id === "rolling") {
    return (
      <svg viewBox="0 0 380 190" className={cls} aria-hidden="true">
        <rect width="380" height="190" fill="#060b14" />
        <defs>
          <radialGradient id="wheelGlow" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#0e7490" />
          </radialGradient>
        </defs>
        {/* Ground scale */}
        <line x1="15" y1="142" x2="365" y2="142" stroke="#64748b" strokeWidth="2.5" />
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1={26 + i * 20} y1="142" x2={22 + i * 20} y2="152" stroke="#475569" strokeWidth="1.5" />
        ))}
        {/* Wheel */}
        <circle cx="190" cy="92" r="50" fill="url(#wheelGlow)" opacity="0.88" stroke="#a5f3fc" strokeWidth="2" />
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1="190"
              y1="92"
              x2={190 + Math.cos(rad) * 48}
              y2={92 + Math.sin(rad) * 48}
              stroke="#083344"
              strokeWidth="2.2"
            />
          );
        })}
        {/* Velocity arrows */}
        <line x1="185" y1="38" x2="225" y2="38" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="190" y1="92" x2="255" y2="92" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="188" y1="142" x2="115" y2="142" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
        <circle cx="190" cy="172" r="5" fill="#d4ff24" />
        <circle cx="190" cy="172" r="13" fill="#d4ff24" opacity="0.2" />
      </svg>
    );
  }

  if (id === "ray-optics") {
    return (
      <svg viewBox="0 0 380 190" className={cls} aria-hidden="true">
        <rect width="380" height="190" fill="#060b14" />
        <line x1="12" y1="98" x2="368" y2="98" stroke="#475569" strokeWidth="1.5" />
        {/* Convex Lens */}
        <path d="M190,22 Q208,98 190,174 Q172,98 190,22 Z" fill="#38bdf8" fillOpacity="0.16" stroke="#7dd3fc" strokeWidth="2" />
        {/* Object arrow */}
        <circle cx="96" cy="70" r="16" fill="#d4ff24" opacity="0.22" />
        <line x1="96" y1="98" x2="96" y2="70" stroke="#d4ff24" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="96" cy="70" r="5" fill="#d4ff24" />
        {/* Image arrow */}
        <line x1="312" y1="98" x2="312" y2="132" stroke="#a78bfa" strokeWidth="4" strokeLinecap="round" />
        {/* Refracted Rays */}
        <polyline points="96,70 190,70 365,146" fill="none" stroke="#fbbf24" strokeWidth="2.3" />
        <polyline points="96,70 190,98 365,180" fill="none" stroke="#38bdf8" strokeWidth="2.3" />
        <polyline points="96,70 190,132 365,132" fill="none" stroke="#fb7185" strokeWidth="2.3" />
      </svg>
    );
  }

  if (id === "shm-phasors") {
    return (
      <svg viewBox="0 0 380 190" className={cls} aria-hidden="true">
        <rect width="380" height="190" fill="#060b14" />
        {/* Phasor circle */}
        <circle cx="72" cy="72" r="44" fill="none" stroke="#475569" strokeWidth="1.5" />
        <path d="M72,72 L72,28 A44,44 0 0,1 112,56 Z" fill="#38bdf8" opacity="0.28" />
        <line x1="72" y1="72" x2="90" y2="108" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="72" cy="112" r="5.5" fill="#d4ff24" />
        <line x1="72" y1="112" x2="210" y2="112" stroke="#38bdf8" strokeDasharray="4 4" strokeWidth="1.5" />
        {/* Displacement sine */}
        <path d="M128,72 Q158,12 188,72 T248,72 T308,72 T368,72" fill="none" stroke="#38bdf8" strokeWidth="3" />
        {/* Velocity & Acceleration waves */}
        <path d="M128,136 Q158,168 188,136 T248,136 T308,136" fill="none" stroke="#fbbf24" strokeWidth="2.3" />
        <path d="M128,164 Q158,132 188,164 T248,164 T308,164" fill="none" stroke="#fb7185" strokeWidth="2.3" />
      </svg>
    );
  }

  if (id === "sn1-sn2-e2") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        <line x1="56" y1="72" x2="205" y2="72" stroke="#94a3b8" strokeDasharray="3 4" strokeWidth="2" />
        <line x1="130" y1="72" x2="108" y2="34" stroke="#cbd5e1" strokeWidth="3.2" />
        <line x1="130" y1="72" x2="122" y2="104" stroke="#cbd5e1" strokeWidth="3.2" />
        <circle cx="56" cy="72" r="16" fill="#34d399" />
        <circle cx="130" cy="72" r="11" fill="#64748b" />
        <circle cx="205" cy="72" r="16" fill="#fb7185" />
        <circle cx="108" cy="34" r="6" fill="#e2e8f0" />
        <circle cx="122" cy="104" r="6" fill="#e2e8f0" />
      </svg>
    );
  }

  if (id === "chirality") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        <path d="M130,30 L175,92 L92,88 Z" fill="none" stroke="#d4ff24" strokeOpacity="0.65" strokeWidth="2" />
        <line x1="130" y1="70" x2="130" y2="30" stroke="#94a3b8" strokeWidth="3.5" />
        <line x1="130" y1="70" x2="175" y2="92" stroke="#94a3b8" strokeWidth="3.5" />
        <line x1="130" y1="70" x2="92" y2="88" stroke="#94a3b8" strokeWidth="3.5" />
        <circle cx="130" cy="70" r="11" fill="#38bdf8" />
        <circle cx="175" cy="92" r="18" fill="#f59e0b" />
        <circle cx="130" cy="30" r="10" fill="#fb7185" />
        <circle cx="92" cy="88" r="8" fill="#e2e8f0" />
      </svg>
    );
  }

  if (id === "vsepr-cft") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        <circle cx="130" cy="68" r="46" fill="#fb7185" opacity="0.16" />
        {/* Lobes */}
        <ellipse cx="110" cy="58" rx="18" ry="11" transform="rotate(-25 110 58)" fill="#fbbf24" opacity="0.88" />
        <ellipse cx="150" cy="78" rx="18" ry="11" transform="rotate(-25 150 78)" fill="#fbbf24" opacity="0.88" />
        <ellipse cx="146" cy="56" rx="17" ry="10" transform="rotate(28 146 56)" fill="#cbd5e1" opacity="0.72" />
        <ellipse cx="114" cy="80" rx="17" ry="10" transform="rotate(28 114 80)" fill="#cbd5e1" opacity="0.72" />
        {/* Ligands */}
        {[[68, 42], [192, 42], [68, 94], [192, 94], [130, 118]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="9" fill={i === 4 ? "#34d399" : "#fb7185"} />
        ))}
      </svg>
    );
  }

  if (id === "atomic-orbitals") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        {/* d_z2 / p probability cloud dots */}
        {Array.from({ length: 58 }).map((_, i) => {
          const ang = (i * 2.39) % (Math.PI * 2);
          const sign = i % 2 === 0 ? -1 : 1;
          const r = 12 + (i % 7) * 6;
          return (
            <circle
              key={i}
              cx={130 + Math.sin(ang) * r * 0.95}
              cy={70 + sign * (10 + Math.abs(Math.cos(ang)) * r * 0.85)}
              r="1.9"
              fill={sign < 0 ? "#fbbf24" : "#38bdf8"}
              opacity="0.82"
            />
          );
        })}
        <ellipse cx="130" cy="70" rx="52" ry="12" fill="none" stroke="#64748b" strokeDasharray="3 3" />
      </svg>
    );
  }

  if (id === "vectors-3d") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        <line x1="28" y1="22" x2="128" y2="126" stroke="#fb7185" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="90" y1="18" x2="236" y2="112" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="88" y1="84" x2="128" y2="42" stroke="#d4ff24" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="88" cy="84" r="5" fill="#d4ff24" />
        <circle cx="128" cy="42" r="5" fill="#d4ff24" />
      </svg>
    );
  }

  if (id === "complex-rot") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        <line x1="15" y1="74" x2="245" y2="74" stroke="#334155" strokeWidth="1" />
        <line x1="130" y1="10" x2="130" y2="130" stroke="#334155" strokeWidth="1" />
        <path d="M88,92 A46,46 0 1,1 172,92" fill="none" stroke="#c8f028" strokeWidth="3.5" />
        <line x1="88" y1="92" x2="126" y2="28" stroke="#fb7185" strokeWidth="2.4" />
        <line x1="172" y1="92" x2="126" y2="28" stroke="#38bdf8" strokeWidth="2.4" />
        <circle cx="88" cy="92" r="6" fill="#fb7185" />
        <circle cx="172" cy="92" r="6" fill="#38bdf8" />
        <circle cx="126" cy="28" r="5" fill="#d4ff24" />
      </svg>
    );
  }

  if (id === "calculus-lmvt") {
    return (
      <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
        <rect width="260" height="140" fill="#060b14" />
        <path d="M22,38 Q125,85 238,24" fill="none" stroke="#38bdf8" strokeWidth="3" />
        <path d="M22,82 Q125,118 238,68" fill="none" stroke="#fbbf24" strokeWidth="2.2" />
        <line x1="22" y1="114" x2="238" y2="96" stroke="#a78bfa" strokeWidth="2" />
        <circle cx="125" cy="64" r="4" fill="#fb7185" />
        <circle cx="125" cy="96" r="4" fill="#d4ff24" />
      </svg>
    );
  }

  // conics-four
  return (
    <svg viewBox="0 0 260 140" className={cls} aria-hidden="true">
      <rect width="260" height="140" fill="#060b14" />
      <line x1="42" y1="12" x2="42" y2="128" stroke="#fbbf24" strokeWidth="1.6" />
      <ellipse cx="145" cy="70" rx="72" ry="44" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
      {[[185, 36], [198, 52], [202, 74], [194, 96], [174, 108], [135, 112], [95, 96]].map(([px, py], i) => (
        <g key={i}>
          <line x1="108" y1="70" x2={px} y2={py} stroke="#fb7185" strokeWidth="1.2" opacity="0.85" />
          <line x1="182" y1="70" x2={px} y2={py} stroke="#d4ff24" strokeWidth="1.1" opacity="0.7" />
        </g>
      ))}
      <circle cx="108" cy="70" r="4" fill="#fbbf24" />
      <circle cx="182" cy="70" r="4" fill="#a78bfa" />
    </svg>
  );
};

const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "Are all JEE Physics topics here?",
    a: "Yes. The 97 topics cover every topic of Physics that JEE Main and JEE Advanced have asked in the recent papers of our question bank, plus dedicated interactive labs for EM fields, rolling motion, ray optics, and SHM.",
  },
  {
    q: "Do I need a subscription to open the Big 3D Labs?",
    a: "No! Every single one of the 12 interactive Big Labs and all 77 organic reaction mechanisms are unlocked right inside your app for free practice.",
  },
  {
    q: "What is inside the 77 reaction mechanisms explorer?",
    a: "It covers Aldol, Cannizzaro, SN1/SN2/E2, Reimer–Tiemann, Friedel–Crafts, Ozonolysis, Wittig, Beckmann, and more — each with reagents, key step, and stereochemistry trap.",
  },
  {
    q: "Can I solve real PYQs right after seeing a topic?",
    a: "Yes — open any topic card to read theory from zero, run its interactive visual simulation, study the solved example, and immediately solve its PYQs on the same screen.",
  },
];

export const VisualBigLabsSection: React.FC<{ isHi?: boolean }> = ({ isHi = false }) => {
  const [openLab, setOpenLab] = useState<BigLabId | null>(null);
  const [showMechanisms, setShowMechanisms] = useState(false);
  const [mechSearch, setMechSearch] = useState("");
  const [mechCat, setMechCat] = useState("All");
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [labSlider, setLabSlider] = useState<number>(50);

  const mechCategories = ["All", "Carbonyls", "Sub & Elim", "Aromatic", "Rearrangements", "Ox/Red", "Add & Cleave"];

  const filteredMechs = useMemo(() => {
    const q = mechSearch.trim().toLowerCase();
    return ALL_77_MECHANISMS.filter(
      (m) =>
        (mechCat === "All" || m.category === mechCat) &&
        (!q ||
          m.name.toLowerCase().includes(q) ||
          m.reagent.toLowerCase().includes(q) ||
          m.keyStep.toLowerCase().includes(q))
    );
  }, [mechSearch, mechCat]);

  // === FULL INTERACTIVE MODAL / PANEL: 77 REACTION MECHANISMS ===
  if (showMechanisms) {
    return (
      <div className="space-y-4">
        <div className="rounded-[26px] border border-emerald-400/30 bg-gradient-to-br from-[#0c231c] to-[#0a1019] p-5 space-y-3">
          <button
            type="button"
            onClick={() => setShowMechanisms(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to 3D Visual Lab
          </button>
          <div className="flex items-center gap-3">
            <Atom className="h-7 w-7 text-[#34d399]" />
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                All 77 Reaction Mechanisms
              </h2>
              <p className="text-xs text-slate-300">
                Every reagent, key intermediate step, and stereochemistry trap in one place.
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={mechSearch}
              onChange={(e) => setMechSearch(e.target.value)}
              placeholder="Search Aldol, SN1, Grignard, ozonolysis..."
              className="w-full rounded-xl border border-white/15 bg-[#0a121b] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#34d399]/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {mechCategories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setMechCat(c)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                  mechCat === c
                    ? "bg-[#34d399] text-slate-950"
                    : "border border-white/15 bg-[#0f1722] text-slate-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredMechs.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-white/10 bg-[#0b101b] p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#34d399] uppercase tracking-wide">
                    #{m.id} · {m.category}
                  </span>
                  <h3 className="font-display text-[17px] font-extrabold text-white">
                    {m.name}
                  </h3>
                </div>
                <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-200 shrink-0">
                  {m.reagent}
                </span>
              </div>
              <p className="text-[13px] text-slate-200 leading-relaxed">{m.keyStep}</p>
              <p className="text-[12px] text-amber-300 font-medium">
                Key trap / stereo: {m.stereoNote}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // === FULL INTERACTIVE PANEL: SINGLE BIG LAB ===
  if (openLab) {
    const lab = BIG_LABS.find((l) => l.id === openLab) ?? BIG_LABS[0];
    return (
      <div className="space-y-4">
        <div className="rounded-[26px] border border-white/15 bg-[#0a0f1a] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <button
              type="button"
              onClick={() => setOpenLab(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Big Labs
            </button>
            <span className="rounded-full bg-[#c8f028] px-2.5 py-0.5 text-[10.5px] font-extrabold text-slate-950">
              Interactive Lab
            </span>
          </div>

          <div className="relative">
            <div style={{ transform: `scale(${0.92 + (labSlider / 100) * 0.16})`, transition: "transform 160ms ease" }}>
              <BigLabArtwork id={lab.id} />
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <div className="text-xs font-bold text-[#38bdf8]">{lab.subject}</div>
              <h2 className="font-display text-2xl font-extrabold text-white mt-0.5">
                {lab.title}
              </h2>
              <p className="text-sm text-slate-400 mt-1">{lab.subtitle}</p>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/10 bg-[#101624] p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span>Interactive parameter</span>
                <span className="font-mono-num text-[#c8f028]">{labSlider}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={labSlider}
                onChange={(e) => setLabSlider(Number(e.target.value))}
                className="w-full accent-[#c8f028] cursor-pointer"
              />
            </div>

            <div className="rounded-2xl border border-sky-400/25 bg-sky-500/10 p-4 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Core Formula
              </div>
              <div className="font-mono-num text-sm sm:text-base font-extrabold text-white">
                {lab.formula}
              </div>
            </div>

            <div className="rounded-2xl border-l-4 border-[#c8f028] bg-[#121619] p-4 text-sm text-slate-200 leading-relaxed">
              <strong className="text-[#c8f028]">Key Insight:</strong> {lab.insight}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const featuredHeroes = BIG_LABS.filter((l) => l.featuredHero);

  return (
    <div className="space-y-7 pt-2">
      {/* === ALL 77 REACTION MECHANISMS BANNER (Screenshot 143715) === */}
      <button
        type="button"
        onClick={() => setShowMechanisms(true)}
        className="flex w-full items-center gap-4 rounded-[26px] border border-emerald-400/30 bg-gradient-to-br from-[#0e2620] via-[#0c1a22] to-[#0b101b] p-5 text-left shadow-[0_18px_45px_rgba(0,0,0,0.45)] hover:border-emerald-400/50 transition-colors"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/30">
          <Atom className="h-7 w-7 text-[#34d399]" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="font-display text-[21px] sm:text-[23px] font-extrabold leading-tight text-white">
            All 77 reaction mechanisms in 3D
          </h3>
          <p className="text-[13px] text-slate-300 leading-snug">
            Aldol, SN1, Cannizzaro, nitration: every step, every electron arrow, and the PYQs on it.
          </p>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-[#34d399]" />
      </button>

      {/* === BIG LABS, MORE TO PLAY WITH (Screenshots 143720, 143751, 143755) === */}
      <div className="space-y-4">
        <h2 className="font-display text-[24px] sm:text-[26px] font-extrabold text-white tracking-tight">
          {isHi ? "बड़े इंटरैक्टिव 3D लैब्स" : "Big labs, more to play with"}
        </h2>

        <div className="space-y-4">
          {featuredHeroes.map((lab) => (
            <button
              key={lab.id}
              type="button"
              onClick={() => {
                setLabSlider(50);
                setOpenLab(lab.id);
              }}
              className="group relative block w-full overflow-hidden rounded-[26px] border border-white/10 bg-[#0b101b] text-left shadow-[0_18px_48px_rgba(0,0,0,0.48)] hover:border-[#38bdf8]/40 transition-colors"
            >
              <div className="relative">
                <BigLabArtwork id={lab.id} />
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-black/70 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-[#c8f028]">
                  <Sparkles className="h-3 w-3" />
                  Free Lab
                </span>
              </div>
              <div className="p-5 space-y-2">
                <div className="text-[12.5px] font-extrabold text-[#38bdf8]">
                  {lab.subject}
                </div>
                <h3 className="font-display text-[22px] font-extrabold leading-tight text-white">
                  {lab.title}
                </h3>
                <p className="text-[13.5px] text-slate-400 leading-relaxed">
                  {lab.subtitle}
                </p>
                <div className="inline-flex items-center gap-1.5 pt-1 text-[14.5px] font-extrabold text-[#38bdf8] group-hover:translate-x-0.5 transition-transform">
                  <span>Play now</span>
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* === 12-CARD 2-COLUMN 3D LAB GALLERY (Screenshots 143802, 143811) === */}
      <div className="grid grid-cols-2 gap-3">
        {BIG_LABS.map((lab) => {
          const subjectColor =
            lab.subject === "Chemistry"
              ? "text-[#34d399]"
              : lab.subject === "Maths"
              ? "text-[#a78bfa]"
              : "text-[#38bdf8]";
          return (
            <button
              key={`grid-${lab.id}`}
              type="button"
              onClick={() => {
                setLabSlider(50);
                setOpenLab(lab.id);
              }}
              className="flex flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#0d121d] text-left hover:border-white/25 transition-colors"
            >
              <div className="relative w-full">
                <BigLabArtwork id={lab.id} compact />
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/75 border border-white/15 px-2 py-0.5 text-[10px] font-bold text-[#c8f028]">
                  Open
                </span>
              </div>
              <div className="p-3.5 space-y-1 flex-1">
                <div className={`text-[11px] font-extrabold ${subjectColor}`}>
                  {lab.subject}
                </div>
                <div className="font-display text-[14.5px] font-extrabold leading-snug text-white">
                  {lab.title}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* === QUESTIONS STUDENTS ASK FAQ (Screenshot 143755 bottom) === */}
      <div className="space-y-4 pt-3">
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
