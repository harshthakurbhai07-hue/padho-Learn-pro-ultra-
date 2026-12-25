import type { AppState, ChapterData, ExamType, RouteId, Subject } from "../types";
import type { HTAction } from "../components/HTAssistant";
import { ALL_CHAPTERS } from "../data/syllabusData";
import { ALL_EXTRA_CHAPTERS } from "../data/examChapters";
import { toHinglish } from "./hinglish";

interface LocalHTResult {
  reply: string;
  actions: HTAction[];
}

const ALL_SEARCHABLE_CHAPTERS: ChapterData[] = [...ALL_CHAPTERS, ...ALL_EXTRA_CHAPTERS];

const STOP_WORDS = new Set([
  "what", "is", "are", "the", "a", "an", "of", "in", "on", "for", "to", "with", "and", "or",
  "tell", "me", "about", "explain", "give", "show", "please", "can", "you", "how", "why",
  "which", "when", "where", "who", "do", "does", "did", "my", "this", "that", "from", "by",
  "kya", "hai", "hain", "ka", "ki", "ke", "ko", "se", "mein", "me", "par", "pe", "aur", "ya",
  "batao", "bata", "btaiye", "bataiye", "samjhao", "samjha", "dikhao", "dikha", "karo", "kar",
  "kuch", "mujhe", "mera", "meri", "mere", "ye", "yeh", "wo", "woh", "iska", "iski", "iske",
  "ke", "liye", "wala", "wali", "wale", "hota", "hoti", "hote", "hua", "bhai", "yaar", "sir",
  "ji", "please", "plz", "bro", "app", "padho", "jee", "main", "mains", "adv", "advanced",
  "neet", "class", "chapter", "topic", "question", "questions", "formula", "formulas", "law",
  "important", "imp", "notes", "note", "short", "quick", "easy", "full", "detail", "details",
  "क्या", "है", "हैं", "का", "की", "के", "को", "से", "में", "पर", "और", "बताओ", "बताइए", "समझाओ",
  "दिखाओ", "करो", "मुझे", "मेरा", "यह", "वो", "चैप्टर", "फ़ॉर्मूला", "फॉर्मूला",
]);

const CHAPTER_ALIASES: Record<string, string[]> = {
  "phy-units": ["unit", "dimension", "error", "vernier", "screw gauge", "significant"],
  "phy-kin1d": ["1d", "straight line", "kinematics", "stopping distance", "gravity", "free fall"],
  "phy-kin2d": ["2d", "projectile", "river boat", "rain man", "relative motion", "plane"],
  "phy-nlm": ["nlm", "newton", "friction", "pulley", "laws of motion", "f=ma", "pseudo force", "tension"],
  "phy-wep": ["wep", "wpe", "work energy", "power", "kinetic energy", "potential energy", "conservative"],
  "phy-com": ["com", "centre of mass", "center of mass", "collision", "momentum", "impulse", "restitution"],
  "phy-rot": ["rotat", "torque", "moi", "moment of inertia", "rolling", "angular momentum", "gyration"],
  "phy-grav": ["grav", "kepler", "escape velocity", "orbital", "satellite", "g value"],
  "phy-solids": ["solid", "elastic", "young modulus", "hooke", "stress", "strain", "bulk modulus"],
  "phy-fluids": ["fluid", "bernoulli", "archimedes", "buoyancy", "viscosity", "stokes", "surface tension", "pascal"],
  "phy-thermal": ["thermal", "calorimetry", "expansion", "conduction", "radiation", "wien", "stefan", "cooling"],
  "phy-ktg": ["ktg", "kinetic theory", "ideal gas", "rms speed", "mean free path", "degree of freedom"],
  "phy-thermo": ["thermodynamics", "carnot", "adiabatic", "isothermal", "isobaric", "isochoric", "entropy"],
  "phy-shm": ["shm", "oscillation", "pendulum", "spring block", "simple harmonic"],
  "phy-waves": ["wave", "sound", "doppler", "organ pipe", "beats", "standing wave", "resonance"],
  "phy-electro": ["electrostatic", "coulomb", "gauss", "electric field", "electric potential", "dipole", "flux"],
  "phy-cap": ["capacitor", "capacitance", "dielectric", "rc circuit"],
  "phy-current": ["current electricity", "ohm", "kirchhoff", "wheatstone", "meter bridge", "potentiometer", "drift"],
  "phy-mag": ["biot savart", "ampere", "lorentz", "moving charge", "cyclotron", "solenoid", "galvanometer"],
  "phy-mat": ["bar magnet", "magnetism", "ferromagnetic", "diamagnetic", "paramagnetic", "hysteresis"],
  "phy-emi": ["emi", "faraday", "lenz", "inductance", "self induction", "mutual induction", "motional emf"],
  "phy-ac": ["alternating current", "lcr", "impedance", "power factor", "resonance frequency", "transformer"],
  "phy-emw": ["em wave", "electromagnetic wave", "displacement current", "spectrum"],
  "phy-ray": ["ray optics", "snell", "mirror", "lens", "prism", "tir", "total internal", "microscope", "telescope"],
  "phy-waveopt": ["wave optics", "ydse", "interference", "diffraction", "polarization", "brewster", "malus"],
  "phy-dual": ["dual nature", "photoelectric", "de broglie", "einstein equation", "work function"],
  "phy-atom": ["bohr", "hydrogen spectrum", "rydberg", "lyman", "balmer", "atomic"],
  "phy-nuc": ["nuclear", "binding energy", "radioactiv", "half life", "fission", "fusion", "mass defect"],
  "phy-semi": ["semiconductor", "diode", "zener", "transistor", "logic gate", "rectifier", "p-n junction"],
  "chem-mole": ["mole", "stoich", "molarity", "molality", "limiting reagent", "empirical", "normality"],
  "chem-atom": ["structure of atom", "quantum number", "orbital", "aufbau", "pauli", "hund", "heisenberg"],
  "chem-period": ["periodic", "electronegativity", "ionization", "electron gain", "atomic radius"],
  "chem-bond": ["chemical bonding", "vsepr", "hybridization", "mot", "molecular orbital", "dipole moment", "fajan"],
  "chem-thermo": ["enthalpy", "gibbs", "hess", "entropy", "spontaneity", "first law", "second law"],
  "chem-eq": ["chemical equilibrium", "kp", "kc", "le chatelier", "reaction quotient"],
  "chem-ionic": ["ionic", "ph", "buffer", "henderson", "solubility product", "ksp", "hydrolysis"],
  "chem-redox": ["redox", "oxidation number", "disproportionation", "balancing", "equivalent"],
  "chem-sol": ["solution", "colligative", "raoult", "henry", "vant hoff", "osmotic", "elevation", "depression"],
  "chem-echem": ["electrochem", "nernst", "faraday law", "kohlrausch", "conductance", "emf", "cell"],
  "chem-kin": ["kinetics", "rate law", "order of reaction", "arrhenius", "activation energy", "first order"],
  "chem-pblock": ["p-block", "p block", "group 13", "group 14", "group 15", "group 16", "group 17", "group 18", "noble gas", "halogen"],
  "chem-dblock": ["d-block", "f-block", "d block", "lanthanoid", "actinoid", "kmno4", "k2cr2o7"],
  "chem-coord": ["coordination", "cft", "crystal field", "ligand", "werner", "vbt", "chelate", "spectrochemical"],
  "chem-goc": ["goc", "inductive", "resonance", "mesomeric", "hyperconjugation", "aromatic", "huckel", "acidic strength", "basic strength"],
  "chem-iso": ["isomer", "optical", "geometrical", "chiral", "enantiomer", "diastereomer", "conformation", "tautomer"],
  "chem-hydro": ["hydrocarbon", "alkane", "alkene", "alkyne", "markovnikov", "ozonolysis", "benzene", "friedel"],
  "chem-halo": ["haloalkane", "haloarene", "sn1", "sn2", "e1", "e2", "wurtz", "grignard"],
  "chem-alc": ["alcohol", "phenol", "ether", "lucas", "reimer tiemann", "kolbe", "williamson"],
  "chem-ald": ["aldehyde", "ketone", "carboxylic", "aldol", "cannizzaro", "tollens", "fehling", "iodoform"],
  "chem-amine": ["amine", "diazonium", "gabriel", "hoffmann", "carbylamine", "hinsberg"],
  "chem-bio": ["biomolecule", "carbohydrate", "glucose", "protein", "amino acid", "dna", "rna", "vitamin"],
  "math-quad": ["quadratic", "roots", "discriminant", "vieta", "location of roots"],
  "math-seq": ["sequence", "series", "ap", "gp", "hp", "am gm", "arithmetic progression", "geometric"],
  "math-complex": ["complex", "argand", "de moivre", "cube root", "unity", "modulus", "argument"],
  "math-binom": ["binomial", "general term", "multinomial", "remainder"],
  "math-pnc": ["pnc", "permutation", "combination", "derangement", "distribution"],
  "math-prob": ["probability", "bayes", "conditional", "binomial distribution", "expected value"],
  "math-mat": ["matrix", "matrices", "determinant", "cramer", "adjoint", "inverse", "eigen", "cayley"],
  "math-trig": ["trig", "trigonometry", "sin", "cos", "tan", "inverse trig", "itf"],
  "math-line": ["straight line", "slope", "centroid", "orthocenter", "circumcenter", "pair of lines"],
  "math-circle": ["circle", "tangent", "chord", "radical axis", "orthogonal circle"],
  "math-para": ["parabola", "focus", "directrix", "latus rectum", "focal chord"],
  "math-ell": ["ellipse", "eccentricity", "auxiliary circle"],
  "math-hyp": ["hyperbola", "asymptote", "rectangular hyperbola"],
  "math-lim": ["limit", "continuity", "differentiability", "l'hopital", "sandwich", "lcd"],
  "math-aod": ["aod", "application of derivative", "maxima", "minima", "monotonicity", "rolle", "lagrange", "mvt"],
  "math-indef": ["indefinite", "integration by parts", "partial fraction", "substitution"],
  "math-def": ["definite integration", "king property", "leibniz", "walli", "area under curve"],
  "math-de": ["differential equation", "linear de", "bernoulli de", "exact", "homogeneous"],
  "math-vec": ["vector", "dot product", "cross product", "scalar triple", "stp", "vtp"],
  "math-3d": ["3d", "three dimensional", "skew lines", "shortest distance", "plane", "direction cosine"],
  "math-stat": ["statistics", "variance", "standard deviation", "mean", "median", "mode"],
};

function tokenizeQuery(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s+-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function matchesToken(haystack: string, token: string): boolean {
  if (token.length < 3) return false;
  if (token.length <= 4) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(haystack);
  }
  return haystack.includes(token);
}

function findBestChapterAndTopic(text: string): {
  chapter: ChapterData | null;
  topicIndex: number;
  score: number;
} {
  const lower = text.toLowerCase();
  const tokens = tokenizeQuery(text).filter(
    (w) => !["focus", "table", "time", "age", "man", "men", "rate", "name", "life", "heat", "work", "light", "wave", "ring", "line", "set", "map", "law", "rule", "test", "plan", "unit", "order", "mean", "area", "form", "data", "step", "pair", "base", "acid", "body", "move", "slow", "fast", "zero", "real", "root", "power", "padhai", "nahi", "raha", "rahi", "lag", "shuru", "aage", "baad", "update", "reset", "mode", "baje"].includes(w)
      || tokensAllowSingle(lower, w)
  );
  let bestChapter: ChapterData | null = null;
  let bestTopicIndex = -1;
  let bestScore = 0;

  for (const ch of ALL_SEARCHABLE_CHAPTERS) {
    let score = 0;
    const nameLower = ch.name.toLowerCase();
    const idLower = ch.id.toLowerCase();

    if (lower.includes(nameLower)) score += 40;
    if (lower.includes(idLower)) score += 35;

    const aliases = CHAPTER_ALIASES[ch.id] || [];
    for (const alias of aliases) {
      if (alias.includes(" ")) {
        if (lower.includes(alias)) score += 26;
      } else if (alias.length >= 5) {
        if (lower.includes(alias)) score += 16;
      } else {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(lower)) {
          score += alias.length >= 3 ? 16 : 12;
        }
      }
    }

    for (const tok of tokens) {
      if (matchesToken(nameLower, tok)) {
        score += 10;
      }
    }

    let chBestTopicIdx = -1;
    let chBestTopicScore = 0;

    for (let i = 0; i < ch.keyFormulas.length; i++) {
      const fName = ch.keyFormulas[i].name.toLowerCase();
      if (fName.length >= 5 && lower.includes(fName)) {
        score += 22;
      } else {
        let tokHits = 0;
        for (const tok of tokens) {
          if (matchesToken(fName, tok)) tokHits++;
        }
        if (tokHits > 0) score += tokHits * 6;
      }
    }

    for (let i = 0; i < ch.topics.length; i++) {
      const tName = ch.topics[i].name.toLowerCase();
      let tScore = 0;
      if (tName.length >= 5 && lower.includes(tName)) {
        tScore += 28;
      } else {
        for (const tok of tokens) {
          if (matchesToken(tName, tok)) tScore += 8;
        }
      }
      if (tScore > chBestTopicScore) {
        chBestTopicScore = tScore;
        chBestTopicIdx = i;
      }
    }

    score += Math.min(24, chBestTopicScore);

    if (score > bestScore) {
      bestScore = score;
      bestChapter = ch;
      bestTopicIndex = chBestTopicIdx >= 0 ? chBestTopicIdx : -1;
    }
  }

  if (bestScore < 10) {
    return { chapter: null, topicIndex: -1, score: 0 };
  }
  return { chapter: bestChapter, topicIndex: bestTopicIndex, score: bestScore };
}

function tokensAllowSingle(lower: string, word: string): boolean {
  if (word === "focus" && /parabola|ellipse|hyperbola|conic|mirror|lens|optics|directrix|latus|focal/.test(lower)) return true;
  if (word === "table" && /periodic/.test(lower)) return true;
  if (word === "acid" && /chem|organic|carboxylic|buffer|ph|base/.test(lower)) return true;
  if (word === "work" && /energy|power|force|joule|therm/.test(lower)) return true;
  if (word === "wave" && /optics|sound|doppler|em|standing/.test(lower)) return true;
  if (word === "heat" && /therm|calori|specific|latent/.test(lower)) return true;
  if (word === "law" && /newton|gauss|ohm|faraday|lenz|hooke|kepler|kirchhoff|raoult|hess|snell|bohr/.test(lower)) return true;
  return false;
}

function findChapterInText(text: string): ChapterData | undefined {
  return findBestChapterAndTopic(text).chapter || undefined;
}

function detectSubject(text: string): Subject | undefined {
  const lower = text.toLowerCase();
  if (/phys|फ़िज़िक्स|फिजिक्स|electro|kinemat|newton|rotat|optic|thermo|magnet|wave/.test(lower)) {
    return "Physics";
  }
  if (/chem|केमिस्ट्री|mole|atom|organic|inorganic|bond|equilib|acid|redox/.test(lower)) {
    return "Chemistry";
  }
  if (/math|मैथ|calculus|integr|deriv|matrix|vector|probab|quad|trig|seq/.test(lower)) {
    return "Maths";
  }
  return undefined;
}

// Safe recursive-descent arithmetic calculator (no eval / no Function)
function tryEvaluateMath(text: string): string | null {
  const cleanedRaw = text
    .toLowerCase()
    .replace(/^(solve|calculate|calc|compute|evaluate|find|what\s+is|kitna\s+hoga|hisab|batao)\s+/i, "")
    .replace(/[=?]/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\bpi\b/g, String(Math.PI))
    .replace(/\s+/g, "");

  if (!cleanedRaw || cleanedRaw.length > 80) return null;
  // Must contain at least one digit and an operator or known math function
  if (!/\d/.test(cleanedRaw)) return null;
  if (!/[+\-*/^%]|sqrt|sin|cos|tan|log|ln|abs/.test(cleanedRaw)) return null;
  // Restrict to safe tokens only
  if (!/^[0-9+\-*/^%.()sqrtaincoelgb]+$/.test(cleanedRaw)) return null;

  let pos = 0;
  const src = cleanedRaw;

  const peek = () => src[pos];
  const consume = () => src[pos++];

  const parseNumber = (): number => {
    const start = pos;
    while (pos < src.length && /[0-9.]/.test(src[pos])) pos++;
    const val = Number(src.slice(start, pos));
    if (pos === start || !Number.isFinite(val)) throw new Error("bad number");
    return val;
  };

  const parseFactor = (): number => {
    if (peek() === "+") {
      consume();
      return parseFactor();
    }
    if (peek() === "-") {
      consume();
      return -parseFactor();
    }
    if (peek() === "(") {
      consume();
      const val = parseExpr();
      if (consume() !== ")") throw new Error("unclosed");
      return val;
    }
    for (const fn of ["sqrt", "sin", "cos", "tan", "log", "ln", "abs"] as const) {
      if (src.startsWith(fn, pos)) {
        pos += fn.length;
        if (peek() !== "(") throw new Error("need paren");
        consume();
        const arg = parseExpr();
        if (consume() !== ")") throw new Error("unclosed fn");
        if (fn === "sqrt") return Math.sqrt(arg);
        if (fn === "sin") return Math.sin((arg * Math.PI) / 180);
        if (fn === "cos") return Math.cos((arg * Math.PI) / 180);
        if (fn === "tan") return Math.tan((arg * Math.PI) / 180);
        if (fn === "log") return Math.log10(arg);
        if (fn === "ln") return Math.log(arg);
        return Math.abs(arg);
      }
    }
    if (peek() === "e" && !/[a-z]/.test(src[pos + 1] || "")) {
      consume();
      return Math.E;
    }
    return parseNumber();
  };

  const parsePower = (): number => {
    let base = parseFactor();
    if (peek() === "^") {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = consume();
      const right = parsePower();
      if (op === "*") val *= right;
      else if (op === "/") val /= right;
      else val %= right;
    }
    return val;
  };

  const parseExpr = (): number => {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  };

  try {
    const result = parseExpr();
    if (pos !== src.length || !Number.isFinite(result)) return null;
    const rounded = Math.abs(result - Math.round(result)) < 1e-9
      ? String(Math.round(result))
      : result.toFixed(6).replace(/\.?0+$/, "");
    return rounded;
  } catch {
    return null;
  }
}

function daysUntil(isoDate: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return 0;
  const target = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((target - today) / 86400000));
}

const ROUTE_MATCHERS: Array<{ pattern: RegExp; route: RouteId; labelEn: string; labelHi: string }> = [
  { pattern: /mock\s*game\s*review|game\s*review|chess\s*review/, route: "mock-game-review", labelEn: "Mock Game Review", labelHi: "Mock Game Review" },
  { pattern: /topper\s*ghost|ghost\s*mode|ghost\s*race/, route: "topper-ghost-mode", labelEn: "Topper Ghost Mode", labelHi: "Topper Ghost Mode" },
  { pattern: /exam\s*day|warm[\s-]*up/, route: "exam-day-warmup", labelEn: "Exam Day Warm-Up", labelHi: "Exam Day Warm-Up" },
  { pattern: /calculation\s*gym|calc\s*gym|कैलकुलेशन\s*जिम/, route: "calculation-gym", labelEn: "Calculation Gym", labelHi: "Calculation Gym" },
  { pattern: /3d\s*visual|visual\s*lab|विज़ुअल\s*लैब/, route: "visual-lab", labelEn: "3D Visual Lab", labelHi: "3D Visual Lab" },
  { pattern: /dream\s*college|ड्रीम\s*कॉलेज/, route: "dream-college", labelEn: "Dream College", labelHi: "Dream College" },
  { pattern: /daily\s*boss|डेली\s*बॉस/, route: "daily-boss", labelEn: "Daily Boss", labelHi: "Daily Boss" },
  { pattern: /drill\s*by\s*format|format\s*drill/, route: "drill-by-format", labelEn: "Drill by Format", labelHi: "Drill by Format" },
  { pattern: /top\s*200/, route: "top-200-pyqs", labelEn: "Top 200 PYQs", labelHi: "Top 200 PYQs" },
  { pattern: /today'?s?\s*10/, route: "todays-10", labelEn: "Today's 10", labelHi: "Today's 10" },
  { pattern: /1v1\s*pact|pact/, route: "one-v-one-pact", labelEn: "1v1 Pact", labelHi: "1v1 Pact" },
  { pattern: /shorts?\b/, route: "shorts", labelEn: "Shorts", labelHi: "Shorts" },
  { pattern: /self[\s-]*test\s*analysis|test\s*iq/, route: "self-test-analysis", labelEn: "Self-Test Analysis", labelHi: "Self-Test Analysis" },
  { pattern: /practice\s*log|प्रैक्टिस\s*लॉग/, route: "practice-log", labelEn: "Practice Log", labelHi: "Practice Log" },
  { pattern: /study\s*hours?|स्टडी\s*आवर्स|पढ़ाई\s*के\s*घंटे/, route: "study-hours", labelEn: "Study Hours", labelHi: "Study Hours" },
  { pattern: /test\s*analysis|overall\s*analysis|विश्लेषण|ओवरऑल\s*एनालिसिस/, route: "test-analysis", labelEn: "Overall Test Analysis", labelHi: "टेस्ट एनालिसिस" },
  { pattern: /jee\s*adv.*test|adv.*paper|एडवांस्ड\s*टेस्ट|एडवांस्ड\s*पेपर/, route: "test-series-advanced", labelEn: "JEE Advanced Tests", labelHi: "JEE Advanced टेस्ट" },
  { pattern: /jee\s*main.*test|मेन\s*टेस्ट/, route: "test-series-main", labelEn: "JEE Main Tests", labelHi: "JEE Main टेस्ट" },
  { pattern: /test\s*series|mock\s*test|टेस्ट\s*सीरीज़|मॉक\s*टेस्ट/, route: "test-series", labelEn: "Test Series Hub", labelHi: "टेस्ट सीरीज़ हब" },
  { pattern: /flash\s*card|फ़्लैश\s*कार्ड|फ्लैश\s*कार्ड/, route: "flash-cards", labelEn: "Flash Cards", labelHi: "फ्लैश कार्ड्स" },
  { pattern: /mind\s*map|माइंड\s*मैप/, route: "mind-maps", labelEn: "Mind Maps", labelHi: "माइंड मैप्स" },
  { pattern: /priority\s*map|प्रायोरिटी\s*मैप/, route: "priority-map", labelEn: "Chapter Priority Map", labelHi: "प्रायोरिटी मैप" },
  { pattern: /topic\s*list|टॉपिक\s*लिस्ट/, route: "topic-lists", labelEn: "Topic Lists", labelHi: "टॉपिक लिस्ट" },
  { pattern: /formula\s*sheet|फ़ॉर्मूला\s*शीट|फॉर्मूला\s*शीट/, route: "formula-sheets", labelEn: "Formula Sheets", labelHi: "फ़ॉर्मूला शीट्स" },
  { pattern: /mistake|गलति|डायरी/, route: "mistakes-journal", labelEn: "Mistakes Journal", labelHi: "गलतियों की डायरी" },
  { pattern: /daily\s*plan|डेली\s*प्लान/, route: "daily-plan", labelEn: "My Daily Plan", labelHi: "डेली प्लान" },
  { pattern: /focus\s*mode|फोकस\s*मोड/, route: "focus-mode", labelEn: "Focus Mode", labelHi: "फोकस मोड" },
  { pattern: /doubt\s*solver|डाउट\s*सॉल्वर/, route: "doubt-solver", labelEn: "Doubt Solver", labelHi: "डाउट सॉल्वर" },
  { pattern: /rank\s*booster|रैंक\s*बूस्टर/, route: "rank-booster", labelEn: "Rank Booster", labelHi: "रैंक बूस्टर" },
  { pattern: /notes?\s*library|नोट्स\s*लाइब्रेरी/, route: "notes-library", labelEn: "Notes Library", labelHi: "नोट्स लाइब्रेरी" },
  { pattern: /pyq\s*paper|pyq\s*list|pyq\s*खोल/, route: "pyq-papers", labelEn: "PYQ Papers", labelHi: "PYQ पेपर्स" },
  { pattern: /profile|प्रोफ़ाइल|प्रोफाइल/, route: "profile", labelEn: "My Profile", labelHi: "मेरी प्रोफ़ाइल" },
  { pattern: /home|होम|dashboard|डैशबोर्ड/, route: "home", labelEn: "Home Dashboard", labelHi: "होम डैशबोर्ड" },
];

const QUESTION_WORDS_RE =
  /\?|(\b(what|how|why|when|where|who|which|explain|guide|tips|help|use|benefit|advantage|best|worth|mean|difference|should|can|tell|kya|kaise|kyu|kyon|kab|kahan|kaun|batao|bata|samjhao|fayda|faayda|tareeka|tarika|sahayata)\b)|(क्या|कैसे|क्यों|कब|कहाँ|कौन|बताओ|समझाओ|फायदा|तरीका)/i;

export function runLocalHTFallback(
  rawText: string,
  state: AppState,
  hasImage: boolean
): LocalHTResult {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const isHi = state.preferences.language === "hi";
  const actions: HTAction[] = [];
  const notes: string[] = [];

  // 1. Language switching & Flashcard Hinglish translation
  const wantsEnglish =
    /(translate|convert|switch|change|set|turn|make|put|karo|karna|kar|kardo|बदलो|करो|लगाओ|रखो|अनुवाद|ट्रांसलेट).*(english|इंग्लिश)|(english|इंग्लिश).*(translate|convert|switch|change|set|turn|make|karo|karna|kar|kardo|बदलो|करो|लगाओ|रखो|mein|me|में)|^(english|इंग्लिश)$/i.test(
      text
    );
  const mentionsFlashcard = /(flash\s*card|फ़्लैश\s*कार्ड|फ्लैश\s*कार्ड|card)/i.test(lower);
  const bareTranslate =
    !wantsEnglish &&
    /(translate|अनुवाद|ट्रांसलेट)/i.test(lower) &&
    (mentionsFlashcard || /["'“”]([^"'“”]{8,})["'“”]/.test(text));
  const wantsHinglish =
    /(translate|convert|switch|change|set|turn|make|put|karo|karna|kar|kardo|बदलो|करो|लगाओ|रखो|अनुवाद|ट्रांसलेट).*(hinglish|hindi|हिन्दी|हिंग्लिश)|(hinglish|hindi|हिन्दी|हिंग्लिश).*(translate|convert|switch|change|set|turn|make|karo|karna|kar|kardo|बदलो|करो|लगाओ|रखो|mein|me|में)|^(hinglish|hindi|हिन्दी|हिंग्लिश)$/i.test(
      text
    ) || bareTranslate;

  if (wantsHinglish) {
    actions.push({ type: "set_language", value: "hi", label: "Language: Hinglish" });
    if (mentionsFlashcard) {
      const quoted = text.match(/["'“”]([^"'“”]{8,})["'“”]/);
      if (quoted) {
        notes.push(`Hinglish version:\n"${toHinglish(quoted[1], true)}"\n\nSaare flashcards bhi Hinglish mode mein switch kar diye!`);
      } else {
        actions.push({ type: "navigate", target: "flash-cards", label: "Flash Cards (Hinglish)" });
        notes.push(
          "Saare flashcards aur theory ab Hinglish mode mein kar diye hain! Flash Cards khol diya hai — ab English formulas intact rehte hue explanations Hinglish mein dikhengi."
        );
      }
    } else {
      const quoted = text.match(/["'“”]([^"'“”]{8,})["'“”]/);
      if (quoted) {
        notes.push(`Hinglish version:\n"${toHinglish(quoted[1], true)}"`);
      } else {
        notes.push("App aur flashcards ko Hinglish mode mein switch kar diya hai!");
      }
    }
  } else if (wantsEnglish) {
    actions.push({ type: "set_language", value: "en", label: "Language: English" });
    notes.push(mentionsFlashcard ? "Switched flashcards & app back to English!" : "Switched the app to English!");
  }

  // 2. Accent / Theme switching
  const accentMap: Array<[RegExp, "lime" | "blue" | "amber" | "purple" | "emerald"]> = [
    [/\b(blue|sky|cyan|नीला|ब्लू)\b/, "blue"],
    [/\b(amber|gold|yellow|पीला|गोल्ड)\b/, "amber"],
    [/\b(purple|violet|बैंगनी|पर्पल)\b/, "purple"],
    [/\b(emerald|mint|हरा|ग्रीन|green)\b/, "emerald"],
    [/\b(lime|लाइम)\b/, "lime"],
  ];
  if (/(theme|accent|color|colour|रंग|थीम)/.test(lower)) {
    for (const [re, theme] of accentMap) {
      if (re.test(lower)) {
        actions.push({ type: "set_accent", value: theme, label: `Theme: ${theme}` });
        notes.push(isHi ? `Theme ${theme} set kar di!` : `Updated theme to ${theme}.`);
        break;
      }
    }
    if (/customize|कस्टमाइज़|settings|सेटिंग/.test(lower)) {
      actions.push({ type: "open_customize", label: "Opened Customize" });
    }
  }

  // 3. Target year
  const yrMatch = lower.match(/\b(2027|2028|2029|2030)\b/);
  if (yrMatch && /(target|year|टारगेट|साल|set|change|karo|करो)/.test(lower)) {
    actions.push({
      type: "set_target_year",
      value: yrMatch[1],
      label: `Target: ${yrMatch[1]}`,
    });
    notes.push(isHi ? `Target year ${yrMatch[1]} set kar diya.` : `Set target year to ${yrMatch[1]}.`);
  }

  // 4. Focus timer start/pause
  if (/(start|resume|begin|शुरू|चालू|on).*(focus|timer|फोकस|टाइमर)|(focus|timer|फोकस|टाइमर).*(start|resume|शुरू|चालू)/.test(lower)) {
    actions.push({ type: "start_focus", label: "Focus Started" });
    notes.push(isHi ? "Focus timer shuru kar diya — padhai shuru!" : "Focus timer started! Stay locked in.");
  } else if (/(pause|stop|रोक|बंद|off).*(focus|timer|फोकस|टाइमर)|(focus|timer|फोकस|टाइमर).*(pause|stop|रोक|बंद)/.test(lower)) {
    actions.push({ type: "pause_focus", label: "Focus Paused" });
    notes.push(isHi ? "Focus timer rok diya." : "Focus timer paused.");
  }

  // 5. Add Task
  const taskMatch = text.match(/(?:add\s+task|task\s*:|टास्क\s+जोड़ो|टास्क\s*:)\s*(.+)/i);
  if (taskMatch && taskMatch[1].trim()) {
    const taskText = taskMatch[1].trim();
    actions.push({
      type: "add_task",
      value: taskText,
      subject: detectSubject(taskText) || "General",
      label: "Task Added",
    });
    notes.push(
      isHi
        ? `Daily Plan mein task jod diya: "${taskText}"`
        : `Added to your Daily Plan: "${taskText}"`
    );
  }

  // 6. Add Flashcard
  if (
    /(add|create|make|जोड़ो|बनाओ|डालो).*(flash\s*card|फ़्लैश\s*कार्ड|फ्लैश\s*कार्ड)|(flash\s*card|फ़्लैश\s*कार्ड|फ्लैश\s*कार्ड).*(add|create|make|जोड़ो|बनाओ|डालो)/.test(
      lower
    )
  ) {
    const ch = findChapterInText(text) || ALL_CHAPTERS[0];
    const exam: ExamType = /adv|एडवांस्ड/.test(lower) ? "advanced" : "main";
    actions.push({
      type: "add_flashcard",
      payload: {
        chapter: ch.name,
        exam,
        kind: "Concept",
        front: text.replace(/^(add|create|make|जोड़ो|बनाओ|डालो)\s*/i, "").trim().slice(0, 120),
        back: `Quick revision card for ${ch.name} (${exam === "advanced" ? "JEE Advanced" : "JEE Main"}). Edit or add more details anytime in Flash Cards!`,
      },
      label: `Card Added (${ch.name})`,
    });
    notes.push(
      isHi
        ? `${ch.name} (${exam === "advanced" ? "JEE Advanced" : "JEE Main"}) mein flashcard jod diya!`
        : `Added a flashcard to ${ch.name} (${exam === "advanced" ? "JEE Advanced" : "JEE Main"}).`
    );
  }

  // 7. Add Theory Note
  if (
    /(add|save|write|जोड़ो|लिखो|सेव|डालो).*(theory|थ्योरी)|(theory|थ्योरी).*(add|save|write|जोड़ो|लिखो|सेव|डालो)/.test(
      lower
    )
  ) {
    const ch = findChapterInText(text);
    const sub = detectSubject(text) || ch?.subject || "Physics";
    actions.push({
      type: "save_theory",
      payload: {
        title: ch ? `${ch.name} — Quick Note` : "HT Quick Theory Note",
        subject: sub,
        chapter: ch?.name,
        content: text,
        exam: /adv|एडवांस्ड/.test(lower) ? "advanced" : "main",
      },
      label: "Theory Saved",
    });
    notes.push(
      isHi
        ? "Theory note save ho gaya — Notes Library mein dekh sakte ho!"
        : "Saved your theory note! View it in Notes Library."
    );
  }

  // 8. Update 15-day Biweekly Test
  if (/biweekly|15[\s-]*day|बायवीकली/.test(lower)) {
    const qMatch = lower.match(/(\d{1,3})\s*(q|qs|questions?|सवाल|प्रश्न)/);
    const mMatch = lower.match(/(\d{1,3})\s*(m|min|mins|minute|minutes|मिनट)/);
    const exam: ExamType | undefined = /adv|एडवांस्ड/.test(lower)
      ? "advanced"
      : /main|मेन/.test(lower)
      ? "main"
      : undefined;
    const ch = findChapterInText(text);
    const payload: Record<string, unknown> = {};
    if (qMatch) payload.totalQuestions = Number(qMatch[1]);
    if (mMatch) payload.durationMinutes = Number(mMatch[1]);
    if (exam) payload.exam = exam;
    if (ch) payload.chapterNames = [ch.name];
    if (Object.keys(payload).length > 0) {
      actions.push({ type: "update_biweekly_test", payload, label: "Biweekly Updated" });
      notes.push(
        isHi
          ? "15-day biweekly test update kar diya!"
          : "Updated your 15-day biweekly test settings!"
      );
    }
  }

  // 8b. Create / Swap Custom Test Paper
  if (
    /(create|add|make|new|replace|swap|change|बनाओ|डालो|जोड़ो|बदलो).*(paper|test|mock|टेस्ट|पेपर)/.test(
      lower
    ) &&
    !/biweekly|15[\s-]*day|बायवीकली|theme|accent/.test(lower)
  ) {
    const ch = findChapterInText(text);
    const sub = detectSubject(text) || ch?.subject;
    const exam: ExamType = /adv|एडवांस्ड/.test(lower) ? "advanced" : "main";
    const qMatch = lower.match(/(\d{1,3})\s*(q|qs|questions?|सवाल|प्रश्न)/);
    const mMatch = lower.match(/(\d{1,3})\s*(m|min|mins|minute|minutes|मिनट)/);
    const totalQuestions = qMatch ? Math.max(5, Math.min(180, Number(qMatch[1]))) : 25;
    const durationMinutes = mMatch ? Math.max(10, Math.min(240, Number(mMatch[1]))) : Math.round(totalQuestions * 2.4);
    const title = ch
      ? `${ch.name} (${exam === "advanced" ? "Adv" : "Main"} Sprint)`
      : sub
      ? `${sub} Custom ${exam === "advanced" ? "Adv" : "Main"} Test`
      : `Custom ${exam === "advanced" ? "JEE Adv" : "JEE Main"} Mock`;
    actions.push({
      type: "upsert_paper",
      label: `Paper Saved: ${title.slice(0, 22)}`,
      payload: {
        title,
        exam,
        subject: sub,
        totalQuestions,
        durationMinutes,
        markingCorrect: 4,
        markingWrong: -1,
        chapterNames: ch ? [ch.name] : undefined,
      },
    });
    actions.push({
      type: "navigate",
      target: "test-series",
      label: "Opened Test Series",
    });
    notes.push(
      isHi
        ? `Naya "${title}" (${totalQuestions} Qs, ${durationMinutes} min) Test Series mein daal diya hai! Test Series khol diya hai — seedha attempt kar sakte ho.`
        : `Added "${title}" (${totalQuestions} Qs, ${durationMinutes} min) to Test Series and opened it for you!`
    );
  }

  // 8c. Daily goal hours update
  const goalHrsMatch = lower.match(/(\d{1,2})\s*(h|hr|hrs|hour|hours|ghante|घंटे).*(goal|target|daily|सेट|करो|रखो|set|change)/i) ||
    lower.match(/(goal|target|daily\s*goal).{0,18}(\d{1,2})\s*(h|hr|hrs|hour|hours|ghante|घंटे)/i);
  if (goalHrsMatch) {
    const num = Number(goalHrsMatch[1]) || Number(goalHrsMatch[2]);
    if (num >= 1 && num <= 18) {
      actions.push({
        type: "update_preferences",
        label: `Goal: ${num}h/day`,
        payload: { dailyGoalHours: num },
      });
      notes.push(
        isHi
          ? `Aapka daily study goal ${num} ghante/din update kar diya hai!`
          : `Updated your daily study goal to ${num} hours/day!`
      );
    }
  }

  // 8d. Mark task done / toggle task
  if (/(complete|finish|done|tick|check|पूरा|कम्प्लीट|खत्म).*(task|टास्क)|(task|टास्क).*(complete|finish|done|पूरा|कम्प्लीट|खत्म)/.test(lower)) {
    const firstPending = state.tasks.find((t) => !t.done);
    if (firstPending) {
      actions.push({
        type: "toggle_task",
        value: firstPending.id,
        label: `Done: ${firstPending.text.slice(0, 20)}`,
      });
      notes.push(
        isHi
          ? `Badhiya! "${firstPending.text}" task ko completed mark kar diya!`
          : `Nice! Marked "${firstPending.text}" as completed!`
      );
    }
  }

  // 8e. Chapter status update
  const chForStatus = findChapterInText(text);
  if (chForStatus && /(mark|set|status|बनाओ|करो|डालो)/.test(lower)) {
    const statusMap: Array<[RegExp, string]> = [
      [/\b(done|complete|completed|finish|ho gaya|पूरा)\b/, "Done"],
      [/\b(revise|revision|रिवाइज़|रिवीजन)\b/, "Revise"],
      [/\b(ongoing|doing|running|chal raha|चालू)\b/, "Ongoing"],
      [/\b(not\s*done|pending|reset|बाकी)\b/, "Not Done"],
    ];
    for (const [re, st] of statusMap) {
      if (re.test(lower)) {
        actions.push({
          type: "set_chapter_status",
          target: chForStatus.name,
          value: st,
          label: `${chForStatus.name}: ${st}`,
        });
        notes.push(
          isHi
            ? `${chForStatus.name} ka status "${st}" kar diya hai!`
            : `Updated ${chForStatus.name} status to "${st}".`
        );
        break;
      }
    }
  }

  // 9. Navigation commands — ONLY explicit open/show commands OR bare non-question labels!
  const explicitNav = /(^|\s)(open|show|go\s*to|launch|take\s*me\s*to|kholo?|खोलो|खोल|दिखाओ|ले\s*चलो|chalo|jao)(\s|$)/i.test(lower);
  const looksLikeQuestion = QUESTION_WORDS_RE.test(text);
  if (explicitNav || (actions.length === 0 && !looksLikeQuestion && text.split(/\s+/).length <= 3)) {
    for (const m of ROUTE_MATCHERS) {
      if (m.pattern.test(lower)) {
        actions.push({
          type: "navigate",
          target: m.route,
          label: isHi ? `${m.labelHi} खोला` : `Opened ${m.labelEn}`,
        });
        notes.push(isHi ? `${m.labelHi} khol diya!` : `Opened ${m.labelEn}.`);
        break;
      }
    }
  }

  if (actions.length > 0) {
    return { reply: notes.join(" "), actions };
  }

  // 10. Photo upload honesty
  if (hasImage) {
    return {
      reply: isHi
        ? "Photo se doubt solve karne ke liye live AI server chahiye jo is free Vercel link par active nahi hai. Par aap chapter/topic ka naam likh kar mujhse formula, theory, traps aur PYQ weightage seedha pooch sakte ho!"
        : "Solving questions from photos requires the live AI server, which isn't running on this free static host. You can still type any JEE chapter or topic name to get instant formulas, theory, traps, and PYQ weightage!",
      actions: [],
    };
  }

  // 11. Safe math calculator
  const calcResult = tryEvaluateMath(text);
  if (calcResult !== null) {
    return {
      reply: isHi ? `Answer: ${calcResult}` : `Result: ${calcResult}`,
      actions: [],
    };
  }

  // 12. Status / Progress summary
  if (/(status|progress|score|report|kitni\s*padhai|कितनी पढ़ाई|प्रोग्रेस|हाल\s*चाल|my\s*stats)/.test(lower)) {
    const hrs = (state.focusSecondsToday / 3600).toFixed(1);
    const done = state.tasks.filter((t) => t.done).length;
    const total = state.tasks.length;
    const prac = state.practiceLogs.reduce((s, p) => s + p.questionsCount, 0);
    return {
      reply: isHi
        ? `Aaj ki report:\n• Focus time: ${hrs} hrs / ${state.preferences.dailyGoalHours} hrs goal\n• Tasks done: ${done}/${total}\n• Questions logged: ${prac}\n• Day streak: ${state.dayStreak} | Season XP: ${state.seasonXp}`
        : `Today's snapshot:\n• Focus time: ${hrs} hrs / ${state.preferences.dailyGoalHours} hrs goal\n• Tasks done: ${done}/${total}\n• Questions logged: ${prac}\n• Day streak: ${state.dayStreak} | Season XP: ${state.seasonXp}`,
      actions: [],
    };
  }

  // 12b. Focus Mode daily midnight rollover / reset question
  if (
    /(focus|timer|study\s*time|घंट|आवर|फोकस|टाइमर)/.test(lower) &&
    /(update|reset|rollover|zero|0\s*se|kab|when|next\s*day|kal|agle\s*din|midnight|12|shuru|aage|continue|रीसेट|अपडेट|कब|कल|जीरो|शुरू|आगे)/.test(
      lower
    )
  ) {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const msLeft = Math.max(0, nextMidnight.getTime() - now.getTime());
    const hrsLeft = Math.floor(msLeft / 3600000);
    const minsLeft = Math.floor((msLeft % 3600000) / 60000);
    const todayHrs = (state.focusSecondsToday / 3600).toFixed(1);
    return {
      reply: isHi
        ? `Aapka Focus Mode har roz raat 12:00 AM par apne aap update aur reset ho jayega — ussi ke aage se nahi chalega (abhi raat 12 baje mein ~${hrsLeft}h ${minsLeft}m baki hain).\n• Aaj ka ${todayHrs} hrs apne aap Last 7 Days chart, 91-Day Heatmap aur Day Streak mein save ho jayega.\n• Kal Today's Focus fresh 00:00:00 se shuru hoga.\n• Agar turant reset karna ho to Focus Mode ke andar "Reset Today" button bhi daal diya hai!`
        : `Your Focus Mode automatically updates and resets every night at 12:00 AM local time (in ~${hrsLeft}h ${minsLeft}m) — it will NOT continue from yesterday's count.\n• Today's ${todayHrs} hrs is saved into Last 7 Days, 91-Day Heatmap, and Day Streak.\n• Tomorrow starts fresh from 00:00:00.\n• You can also use the manual "Reset Today" button right inside Focus Mode anytime!`,
      actions: [],
    };
  }

  // 13. Exam date / countdown
  if (/(exam\s*date|countdown|kitne\s*din|days\s*left|kab\s*hai|कब है|कितने दिन)/.test(lower)) {
    const dJan = daysUntil(state.preferences.examDates.mainJan);
    const dApr = daysUntil(state.preferences.examDates.mainApr);
    const dAdv = daysUntil(state.preferences.examDates.advanced);
    return {
      reply: isHi
        ? `Aapke JEE ${state.preferences.targetExamYear} exam countdown:\n• JEE Main Jan (${state.preferences.examDates.mainJan}): ${dJan} din\n• JEE Main Apr (${state.preferences.examDates.mainApr}): ${dApr} din\n• JEE Advanced (${state.preferences.examDates.advanced}): ${dAdv} din`
        : `Your JEE ${state.preferences.targetExamYear} countdown:\n• JEE Main Jan (${state.preferences.examDates.mainJan}): ${dJan} days\n• JEE Main Apr (${state.preferences.examDates.mainApr}): ${dApr} days\n• JEE Advanced (${state.preferences.examDates.advanced}): ${dAdv} days`,
      actions: [],
    };
  }

  // 14. Important / High-weightage chapter list
  if (/(high\s*weightage|most\s*important|must[\s-]*do|top\s*chapters?|imp\s*chapters?|important\s*chapters?|kaun\s*se\s*chapter|zaroori\s*chapter|ज़्यादा\s*नंबर)/.test(lower)) {
    const sub = detectSubject(text);
    const pool = ALL_CHAPTERS.filter((c) => (sub ? c.subject === sub : true))
      .sort((a, b) => b.chance2027 - a.chance2027 || b.qsPerPaper - a.qsPerPaper)
      .slice(0, 6);
    const lines = pool.map(
      (c, i) => `${i + 1}. ${c.name} (${c.subject}) — ${c.qsPerPaper} Qs/paper, ${c.chance2027}% chance`
    );
    return {
      reply: isHi
        ? `Top ${sub || "JEE"} high-weightage chapters:\n${lines.join("\n")}\nKisi bhi chapter ka naam poochho — main uske formulas aur traps turant bataunga!`
        : `Top high-weightage ${sub || "JEE"} chapters:\n${lines.join("\n")}\nAsk me about any chapter for its formulas, theory, and exam traps!`,
      actions: [],
    };
  }

  // 15. Greetings, Identity & Friendly Chat
  if (/^(hi|hii+|hello|hey|namaste|namaskar|hola|good\s*(morning|afternoon|evening|night)|gm|gn|yo|sup|kaise\s*ho|kya\s*haal|नमस्ते|हेलो|हाय|कैसे हो)(\b|\s|!|\?|$)/.test(lower)) {
    const name = state.preferences.studentName || "champ";
    return {
      reply: isHi
        ? `Hey ${name}! Main HT hoon. Aaj kya help karoon? Kisi chapter ka formula, topic, exam trap, calculation, study plan, ya app control — kuch bhi poochho!`
        : `Hey ${name}! I'm HT. Ask me any JEE chapter formula, topic, exam trap, high-weightage list, math calculation, study plan, or app command!`,
      actions: [],
    };
  }

  if (/(who\s*are\s*you|tum\s*kaun|aap\s*kaun|your\s*name|naam\s*kya|कौन हो|नाम क्या)/.test(lower)) {
    return {
      reply: isHi
        ? "Main HT hoon — padho Learn Pro ka smart study assistant! Main JEE ke 87+ chapters ke formulas, theory, traps, PYQ weightage, calculations, aur app controls turant handle karta hoon."
        : "I'm HT — the study assistant inside padho Learn Pro! I answer formulas, theory, traps, PYQ weightage, calculations, and run app controls across all 87+ JEE chapters.",
      actions: [],
    };
  }

  if (/(thank|shukriya|dhanyavad|thx|ty\b|bahut\s*accha|nice|awesome|great|शुक्रिया|धन्यवाद)/.test(lower)) {
    return {
      reply: isHi
        ? "Anytime! Padhai jaari rakho — agla doubt ya formula batao!"
        : "Anytime! Keep up the momentum — drop your next question whenever ready.",
      actions: [],
    };
  }

  // 15b. Rich Feature Guides (so asking about Flash Cards, Mock Game Review, Ghost Mode, etc. gets a real answer!)
  if (/(flash\s*card|फ़्लैश\s*कार्ड|फ्लैश\s*कार्ड)/.test(lower)) {
    return {
      reply: isHi
        ? `Flash Cards ka best use karne ka tarika (Active Recall method):\n\n1. **Pehle socho, phir flip karo:** Card padhkar answer dimag mein recall karo — seedha back mat dekho. Isse memory 3× zyada pakki hoti hai.\n2. **Rating sahi lagao:** Forgot / Unsure / Remembered mark karo taaki weak cards baar-baar aayein.\n3. **Main vs Advanced filter:** Concept aur formulas alag-alag revise karo, aur Exceptions + Exam Traps wale cards test se ek din pehle dekho.\n4. **Apne custom cards banao:** Mujhe bas bolo *"Electrostatics mein ek card jodo..."* — main turant save kar dunga!\n5. **Hinglish toggle:** Hinglish mode ON karne se formulas English mein rehte hain aur explanation aasan Hinglish mein aa jati hai.\n\nRoz sirf 15–20 minute Flash Cards chalao — ek mahine mein poore 87 chapters tip-of-tongue ho jayenge! (Kholna ho to bas "Flash cards kholo" bol do.)`
        : `Here's how to get the most out of **Flash Cards** (Active Recall):\n\n1. **Recall before flipping:** Say the formula/concept in your head before revealing the answer — that effort builds 3× stronger exam memory.\n2. **Rate honestly:** Use *Forgot / Unsure / Remembered* so weak cards resurface faster.\n3. **Filter smartly:** Hit *Exceptions* and *Exam Traps* the night before every mock.\n4. **Custom cards on command:** Tell me *"Add a flashcard for Electrostatics..."* and I'll save it straight into your deck.\n5. **Recommended habit:** 15 minutes right before sleep locks concepts in far better than rereading notes.\n\nSay *"Open Flash Cards"* anytime you want to jump straight in!`,
      actions: [],
    };
  }

  if (/(mock\s*game\s*review|game\s*review|blunder|execution\s*rating|self[\s-]*sabotage)/.test(lower)) {
    return {
      reply: isHi
        ? `**Mock Game Review** aapke test ko chess ki tarah analyse karta hai:\n\n• **Execution Rating (0–100):** Sirf marks nahi, yeh batata hai aapne 3 ghante kitni smartness se khele (75+ solid, 85+ topper temperament).\n• **6 Key Badges:** Brilliant (!!), Great Move (!), Book Move (✓), Missed Win (⚡ easy chhoda), Self-Sabotage (?! sahi se galat kiya), aur Blunder (?? 3.5+ min lagakar galat ya lagatar 3rd wrong).\n• **Interactive Replay:** Slider se minute-by-minute dekho score kahan gira aur kahan bounce hua — har galti ko fix karne se agle mock mein turant +20 se +35 marks badhte hain!`
        : `**Mock Game Review** breaks down your mock like a chess game:\n\n• **Execution Rating (0–100):** Scores your exam decision-making, not just marks (75+ is strong, 85+ is topper-level).\n• **Move Badges:** Brilliant (!!), Great Move (!), Book Move (✓), Missed Win (⚡), Self-Sabotage (?! right changed to wrong), and Blunder (?? 3.5+ min wrong or 3rd wrong in a row).\n• **Playable Replay:** Scrub minute-by-minute to spot the exact question where momentum slipped and see how many marks you'll win back next Sunday.`,
      actions: [],
    };
  }

  if (/(topper\s*ghost|ghost\s*mode|ghost\s*race)/.test(lower)) {
    return {
      reply: isHi
        ? `**Topper Ghost Mode** se aap exam hall ka pressure ghar par practice kar sakte ho:\n\n• **3 Calibrated Paces:** 97%ile Safe Pace, 99.5%ile Topper Ghost, aur 99.9%ile Ghost.\n• **One Thin Line:** Test screen clean rehti hai — upar bas ek line dikhati hai ki aap ghost se kitne questions aage ya peeche ho.\n• **5-min Mini Race:** 6 short questions mein **4:22 ghost** ko beat karne ka maza lo!\n\nTip: Toppers pehle 45 minutes mein saare easy 4-markers utha lete hain — tough traps ko round 2 ke liye park karo.`
        : `**Topper Ghost Mode** lets you race against calibrated **97%ile, 99.5%ile, and 99.9%ile** paces (or a live 5-min **4:22** mini-race) with just one thin status line showing how far ahead or behind you are.\n\nPro tip: Copy how the 99.5%ile ghost works — sweep easy questions in the first 45 minutes, park tough traps for round two.`,
      actions: [],
    };
  }

  if (/(calculation\s*gym|calc\s*gym)/.test(lower)) {
    return {
      reply: isHi
        ? `**Calculation Gym** numericals mein silly calculation errors aur time waste khatam karta hai:\n\n• **2-minute Sprint:** Fast mental math practice.\n• **8 Key Shortcuts:** 1240/λ, 0.059/n, log, √, (1+nx), RT, 19.15, 13.6 — har question mein 20–30 second bachao.\n• **Memory Drill:** *Cover the values* dabao aur constant values yaad karne ki practice karo!`
        : `**Calculation Gym** cuts 20–30 seconds off numericals using a 2-minute timed sprint, 8 shortcut drills (1240, 0.059, log, √, 1+nx, RT, 19.15, 13.6), and tap-to-reveal memory cards.`,
      actions: [],
    };
  }

  if (/(exam\s*day|warm[\s-]*up)/.test(lower)) {
    return {
      reply: isHi
        ? `**Exam Day Warm-Up** exam subah ka stress zero karne ke liye bana hai:\n\n• **Shift Timeline:** Morning (7:00 AM report, 9–12) aur Evening (1:00 PM report, 3–6) exact timeline.\n• **Five Easy Ones:** Queue mein 5 ultra-easy questions — kuch mark/save nahi hota, sirf confidence boost.\n• **9-item Checklist:** Admit card, 2 photos, original ID, transparent bottle aur "no metal/belt" checklist tick karke nishchint niklo!`
        : `**Exam Day Warm-Up** keeps exam morning calm with Morning/Evening shift timelines, an unsaved 5-question confidence warm-up, and the 9-item required NTA checklist.`,
      actions: [],
    };
  }

  if (/(3d\s*visual|visual\s*lab|reaction\s*mechanism)/.test(lower)) {
    return {
      reply: isHi
        ? `**3D Visual Lab** mein concepts ratne ke bajaye dekhkar samajh sakte ho:\n\n• **77 Organic Reaction Mechanisms** step-by-step search aur filter ke saath.\n• **M/L/T/A Dimensional Comparator** aur interactive motion sims.\n• Kisi chapter ka intuition weak ho to pehle Visual Lab dekhkar phir PYQs solve karo — 2× jaldi click hoga!`
        : `**3D Visual Lab** lets you visualize 77 organic reaction mechanisms, compare M/L/T/A dimensions across quantities, and step through animated physics/maths simulations before jumping into PYQs.`,
      actions: [],
    };
  }

  // 16. Deep Study Plan / Backlog / Strategy / Real Life / Motivation Mentoring
  if (/(alone|lonely|akela|akelapan|cry|rona|fail|darr|dar|fear|anxi|depress|breakup|distract|phone|reel|instagram|youtube|procrastin|lazy|alas|aalsi|compare|dost|friend|parents|mummy|papa|family|sleep|neend|health|headache|motivat|stress|demotiv|bore|tired|thak|man\s*nahi|himmat|give\s*up|chhod|quit|मन नहीं|अकेला|डर|टेंशन|नींद|पैरेंट्स|मोटिवेशन)/.test(lower)) {
    const name = state.preferences.studentName || "dost";
    const hrsDone = (state.focusSecondsToday / 3600).toFixed(1);
    const goal = state.preferences.dailyGoalHours || 8;

    if (/(phone|reel|instagram|youtube|distract|procrastin|lazy|alas|aalsi)/.test(lower)) {
      return {
        reply: isHi
          ? `${name}, phone distraction sabse normal problem hai — willpower nahi, **system** badlo:\n\n1. **20-foot rule:** Padhte waqt phone dusre kamre mein ya bag ke andar silent karke rakho.\n2. **5-minute ignition:** Khud se kaho "sirf 5 minute ek easy PYQ karunga" — shuru karne ke baad resistance apne aap gayab ho jata hai.\n3. **Reward lock:** Pehle 50 min deep Focus Block, phir 10 min bina guilt ka break.\n\nAaj ${hrsDone}h hua hai — abhi agle 25 min ke liye phone door rakho aur mujhe *"Focus shuru karo"* bol do!`
          : `${name}, beat phone distraction with **environment**, not willpower:\n\n1. Put your phone in another room during study blocks.\n2. Use the 5-minute rule: commit to just ONE easy PYQ — momentum takes over after that.\n3. Earn breaks: 50 min locked in → 10 min guilt-free rest.\n\nYou're at ${hrsDone}h today. Toss the phone across the room and say *"Start focus"* right now!`,
        actions: [],
      };
    }

    if (/(parents|mummy|papa|family|compare|dost|friend)/.test(lower)) {
      return {
        reply: isHi
          ? `${name}, parents ya doston ke comparison ka pressure dil par bhaari lagta hai — main samajhta hoon.\n\n• **Sach yeh hai:** Har kisi ki speed, starting point, aur story alag hoti hai. Doosre ka Chapter 10 dekhkar apna Chapter 2 judge mat karo.\n• **Parents ka angle:** Unki chinta pyaar se aati hai, par tumhari asli competition sirf **kal ke tum** se hai.\n• **Ek chhota step:** Aaj sirf apna agla mock +5 marks improve karne par focus karo — results khud shor macha denge. Main hamesha tumhari side hoon!`
          : `${name}, comparison pressure hits hard — but remember every topper's timeline is different. Don't judge your Chapter 2 against someone else's Chapter 10.\n\nYour only real competition is yesterday's version of you. Focus on gaining +5 marks in your next mock, stay steady, and let consistent work speak for itself.`,
        actions: [],
      };
    }

    if (/(sleep|neend|health|headache|tired|thak)/.test(lower)) {
      return {
        reply: isHi
          ? `Neend aur health sabse pehle, ${name}! 4–5 ghante so kar padhne se memory aur accuracy dono aadhi ho jati hai.\n\n• **6.5–7.5 hours sleep** fix rakho.\n• Har 90 min mein paani piyo aur 5 min walk/stretch karo.\n• Agar aaj bahut thak gaye ho to 20 min power nap lo, phir sirf Flash Cards ya light Formula revision karke sojao — kal double energy se wapas aaoge!`
          : `Protect your sleep first, ${name}! Studying on 4–5 hours kills recall and spikes silly errors.\n\nAim for 6.5–7.5 hours of sleep, hydrate every 90 min, and if you're wiped out today, take a 20-min nap and switch to light Flash Cards instead of forcing hard numericals.`,
        actions: [],
      };
    }

    return {
      reply: isHi
        ? `${name}, dil chhota mat karo — ek bura din ya kam mock score tumhari poori kahani nahi likhta.\n\n• **Aaj ka reality check:** Tum already ${hrsDone}h / ${goal}h goal par ho aur yahan khud improve karne aaye ho — yehi winner mindset hai.\n• **Overwhelm todne ka rule:** Poore 87 chapters ya exam ke darr ko side rakho. Sirf **agle 25 minute** ke ek chapter ke 10 easy questions par focus karo.\n• **Yaad rakhna:** JEE sirf dimaag ki nahi, **patience aur comeback** ki race hai. Agar baat karne ka man ho ya custom reset plan chahiye, khulkar likho — main yahin hoon!`
        : `${name}, take a deep breath — one bad day or low mock score never defines your potential.\n\nYou're already at ${hrsDone}h / ${goal}h today and actively showing up to improve. Shrink the mountain down to just the **next 25 minutes**: pick one familiar chapter, knock out 10 easy wins, and rebuild momentum.\n\nJEE rewards consistency and comebacks. Whenever you want to talk it out or reshape your plan, I'm right here!`,
      actions: [],
    };
  }

  if (/(plan|timetable|time\s*table|schedule|routine|backlog|strategy|roadmap|99\s*percentile|99%|dropper|board|silly|revision|kaise\s*padhu|padhai\s*kaise|टाइमटेबल|बैकलाग|रणनीति)/.test(lower)) {
    const goal = state.preferences.dailyGoalHours || 8;
    const hrsDone = (state.focusSecondsToday / 3600).toFixed(1);
    const pendingTasks = state.tasks.filter((t) => !t.done).slice(0, 3);
    const taskLine =
      pendingTasks.length > 0
        ? pendingTasks.map((t) => `• ${t.text}`).join("\n")
        : isHi
        ? "• 1 high-weightage chapter revision + 30 PYQs"
        : "• 1 high-weightage chapter revision + 30 PYQs";

    if (/backlog|बैकलाग/.test(lower)) {
      return {
        reply: isHi
          ? `**Backlog khatam karne ka 3-rule formula:**\n\n1. **Current class mat chhodo:** Pehle aaj ka lecture + notes lock karo, warna naya backlog banta rahega.\n2. **80/20 Priority:** Saare chapters ek saath nahi — sirf high-weightage Must-Do chapters uthao (One Shot → Formula Sheet → 25–30 PYQs).\n3. **Weekend Clearance:** Roz 1.5h aur Sunday 4h sirf backlog ke liye fix rakho. 3–4 hafte mein massive dent lag jayega!`
          : `**3-Step Backlog Clearance Plan:**\n\n1. Never fall behind on *current* lectures — stop the leak first.\n2. Use 80/20: clear Must-Do high-weightage chapters first (One Shot → Formula Sheet → 30 PYQs).\n3. Dedicate 1.5h daily + 4h every Sunday strictly to backlog until caught up.`,
        actions: [],
      };
    }

    if (/silly|mistake|mock.*strategy|attempt|3\s*hour|order|c\s*->\s*p/.test(lower)) {
      return {
        reply: isHi
          ? `**3-Hour Mock Attempt Strategy (+25–40 marks booster):**\n\n• **Order:** Chemistry (35–45 min) → Physics (60–70 min) → Maths (65–75 min).\n• **3-Round Rule:** Round 1 mein saare easy 60-sec questions; Round 2 mein medium; Round 3 mein tough/lengthy.\n• **3-Minute Cap:** Kisi ek question par 3 min atak gaye aur rasta nahi dikha to mark karke chhodo — baad mein fresh mind se aana!\n• **Post-Mock:** Seedha **Mock Game Review** aur **Mistakes Journal** update karo.`
          : `**3-Hour Paper Strategy (+25–40 marks):**\n\n• Order: Chemistry (40 min) → Physics (65 min) → Maths (75 min).\n• 3-Round sweep: easy 60-sec wins first, medium second, tough last.\n• Strict 3-min rule: never ego-fight one question.\n• Review immediately in **Mock Game Review** and log errors in **Mistakes Journal**.`,
        actions: [],
      };
    }

    return {
      reply: isHi
        ? `Aaj ka ${goal}-hour **99%ile balanced plan** (done: ${hrsDone}h):\n\n1. **Physics (${Math.round(goal * 0.35)}h):** Concept/Visual Lab + 25 timed numericals\n2. **Chemistry (${Math.round(goal * 0.3)}h):** NCERT line-by-line + Flash Cards + exceptions\n3. **Maths (${Math.round(goal * 0.35)}h):** Daily PYQ sprint (har question 3-min cap)\n4. **Last 30 min:** Mistakes Journal + 15 min Calculation Gym\n\n**Next tasks:**\n${taskLine}\n\nChaaho to main daily goal hours ya custom test paper abhi update kar sakta hoon!`
        : `Balanced **${goal}-hour plan** (done today: ${hrsDone}h):\n\n1. **Physics (${Math.round(goal * 0.35)}h):** Concept + 25 timed numericals\n2. **Chemistry (${Math.round(goal * 0.3)}h):** NCERT + Flash Cards + exceptions\n3. **Maths (${Math.round(goal * 0.35)}h):** Timed PYQ sprint (3-min cap per Q)\n4. **Last 30 min:** Mistakes Journal + Calculation Gym\n\n**Up next:**\n${taskLine}`,
      actions: [],
    };
  }

  // 17. Search bundled 87 JEE chapters + extra chapters (formulas, theory, traps, PYQ stats!)
  const match = findBestChapterAndTopic(text);
  if (match.chapter) {
    const ch = match.chapter;
    const asksFormula = /(formula|formulas|equation|rule|expression|सूत्र|फ़ॉर्मूला|फॉर्मूला)/.test(lower);
    const asksTrap = /(trap|mistake|galti|exception|wrong|apwad|अपवाद|गलती|ध्यान)/.test(lower);
    const asksWeight = /(weightage|priority|pyq|chance|qs|paper|marks|important|imp|कितने सवाल|वेटेज)/.test(lower);

    if (asksFormula) {
      const fLines = ch.keyFormulas
        .slice(0, 5)
        .map((f, i) => `${i + 1}. ${f.name}: ${f.expr}\n   → ${f.note}`);
      return {
        reply: `${ch.name} (${ch.subject} · ${ch.ncertRef}) — Key Formulas:\n${fLines.join("\n")}`,
        actions: [],
      };
    }

    if (asksTrap) {
      const tLines = ch.examTraps.slice(0, 3).map((t) => `• Trap: ${t}`);
      const eLines = ch.exceptions.slice(0, 2).map((e) => `• Key fact: ${e}`);
      return {
        reply: `${ch.name} — Common Mistakes & Exceptions:\n${[...tLines, ...eLines].join("\n")}`,
        actions: [],
      };
    }

    if (asksWeight) {
      return {
        reply: isHi
          ? `${ch.name} (${ch.subject} · Class ${ch.classLevel}):\n• Priority: ${ch.priority} (${ch.trend})\n• Avg Qs/paper: ${ch.qsPerPaper} | 2027 chance: ${ch.chance2027}%\n• Past PYQs: ${ch.pyqCountMain} Main / ${ch.pyqCountAdv} Advanced\n• Easy questions: ${ch.easyPct}% | NCERT: ${ch.ncertRef}`
          : `${ch.name} (${ch.subject} · Class ${ch.classLevel}):\n• Priority: ${ch.priority} (${ch.trend})\n• Avg Qs/paper: ${ch.qsPerPaper} | 2027 chance: ${ch.chance2027}%\n• Past PYQs: ${ch.pyqCountMain} Main / ${ch.pyqCountAdv} Advanced\n• Easy share: ${ch.easyPct}% | NCERT: ${ch.ncertRef}`,
        actions: [],
      };
    }

    if (match.topicIndex >= 0 && ch.topics[match.topicIndex]) {
      const t = ch.topics[match.topicIndex];
      return {
        reply: `${t.name} (${ch.name}):\n${t.theory}\n\nFormula: ${t.formula}\nExam Trap: ${t.trap}`,
        actions: [],
      };
    }

    const topFormulas = ch.keyFormulas
      .slice(0, 3)
      .map((f) => `• ${f.name}: ${f.expr}`)
      .join("\n");
    return {
      reply: `${ch.name} (${ch.subject} · ${ch.priority} · ${ch.qsPerPaper} Qs/paper):\n${ch.summary}\n\nTop Formulas:\n${topFormulas}\n\nWatch out: ${ch.examTraps[0] || ""}`,
      actions: [],
    };
  }

  // 18. Friendly honest fallback for queries outside the bundled JEE database
  return {
    reply: isHi
      ? "Is sawal ka jawab abhi is free app ke offline database mein nahi mila (bahari live AI server sirf live backend par chalta hai). Par main yeh sab turant kar sakta hoon:\n• Kisi bhi JEE chapter ka formula/theory/trap (e.g. 'Electrostatics formulas', 'SN1 SN2', 'Projectile traps')\n• High-weightage chapters ('Physics important chapters')\n• Math calculations ('25 * 14', 'sqrt(144) + 8')\n• Exam countdown ('Exam kab hai') & Study plan ('Time table batao')\n• App controls ('Focus शुरू करो', 'Test Series खोलो', 'Add task ...')"
      : "I couldn't find that exact answer in the built-in JEE knowledge base (general open-ended web chat needs a live AI backend server). Here's what works instantly right now:\n• Formulas, theory & traps for all 87+ chapters (e.g. 'Electrostatics formulas', 'Rotational Motion traps', 'VSEPR')\n• High-weightage lists ('Important Physics chapters')\n• Math calculator ('(45 + 15) / 3', 'sqrt(196)')\n• Exam countdown ('Days left') & Study plan\n• Full app control ('Start focus', 'Open Test Series', 'Add task ...')",
    actions: [],
  };
}
