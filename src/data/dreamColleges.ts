export type InstituteType = "NIT" | "IIT" | "IIIT+";
export type SeatCategory = "Gen" | "EWS" | "OBC" | "SC" | "ST";
export type SeatQuota = "OS" | "HS";

export interface BranchCutoff {
  branch: string;
  genMarks: number;
  genClosingRank: number;
}

export interface DreamCollegeItem {
  id: string;
  name: string;
  type: InstituteType;
  maxMarks: 300 | 360;
  nirfRank2025: number;
  medianLpa: number;
  city: string;
  branches: BranchCutoff[];
}

export interface SavedDreamCollege {
  type: InstituteType;
  collegeId: string;
  branch: string;
  category: SeatCategory;
  quota?: SeatQuota;
  includeGirlsSeats: boolean;
  mockMarks: number;
  savedAt: string;
}

export const DREAM_COLLEGE_STORAGE_KEY = "padho_dream_college_v1";

export const CATEGORY_LABELS: Record<SeatCategory, string> = {
  Gen: "General",
  EWS: "EWS",
  OBC: "OBC-NCL",
  SC: "SC",
  ST: "ST",
};

export const CATEGORY_MARKS_DELTA: Record<SeatCategory, number> = {
  Gen: 0,
  EWS: -18,
  OBC: -24,
  SC: -58,
  ST: -74,
};

export const CATEGORY_RANK_MULTIPLIER: Record<SeatCategory, number> = {
  Gen: 1,
  EWS: 0.22,
  OBC: 0.36,
  SC: 0.19,
  ST: 0.08,
};

// --- Exact Full-Form Branch Templates matching JoSAA & User's Screenshots ---

// 16 IIT Branches (Screenshots 1 & 2)
const IIT_BRANCH_SPEC: { branch: string; marksDelta: number; rankMult: number }[] = [
  { branch: "Computer Science and Engineering (CSE)", marksDelta: 0, rankMult: 1.0 },
  { branch: "Electrical Engineering", marksDelta: -36, rankMult: 3.1 },
  { branch: "Industrial Engineering & Operations Research", marksDelta: -48, rankMult: 4.6 },
  { branch: "Electrical Engineering (5 years)", marksDelta: -42, rankMult: 3.6 },
  { branch: "Mathematics", marksDelta: -26, rankMult: 2.2 },
  { branch: "Engineering Physics", marksDelta: -50, rankMult: 4.9 },
  { branch: "Mechanical Engineering", marksDelta: -62, rankMult: 7.4 },
  { branch: "Economics", marksDelta: -56, rankMult: 5.9 },
  { branch: "Energy Engineering", marksDelta: -68, rankMult: 8.6 },
  { branch: "Aerospace Engineering", marksDelta: -66, rankMult: 8.1 },
  { branch: "Chemical Engineering", marksDelta: -76, rankMult: 10.6 },
  { branch: "Metallurgical Engineering & Materials Science", marksDelta: -86, rankMult: 13.8 },
  { branch: "Civil Engineering", marksDelta: -92, rankMult: 16.4 },
  { branch: "Environmental Science & Engineering", marksDelta: -98, rankMult: 19.2 },
  { branch: "Applied Geophysics", marksDelta: -102, rankMult: 21.0 },
  { branch: "Chemistry", marksDelta: -106, rankMult: 23.4 },
];

// 9 NIT Branches with full forms (Screenshot 3)
const NIT_BRANCH_SPEC: { branch: string; marksDelta: number; rankMult: number }[] = [
  { branch: "Computer Science and Engineering (CSE)", marksDelta: 0, rankMult: 1.0 },
  { branch: "Electronics and Communication Engineering (ECE)", marksDelta: -20, rankMult: 2.4 },
  { branch: "Electrical and Electronics Engineering (EEE)", marksDelta: -36, rankMult: 4.0 },
  { branch: "Mechanical Engineering", marksDelta: -52, rankMult: 6.2 },
  { branch: "Instrumentation & Control Engineering", marksDelta: -46, rankMult: 5.4 },
  { branch: "Chemical Engineering", marksDelta: -64, rankMult: 8.8 },
  { branch: "Production Engineering", marksDelta: -72, rankMult: 11.2 },
  { branch: "Metallurgical and Materials Engineering", marksDelta: -76, rankMult: 12.6 },
  { branch: "Civil Engineering", marksDelta: -78, rankMult: 13.4 },
];

// IIIT Branches with full forms (Screenshot 4 + CSE)
const IIIT_BRANCH_SPEC: { branch: string; marksDelta: number; rankMult: number }[] = [
  { branch: "Information Technology - Business Informatics", marksDelta: -2, rankMult: 1.08 },
  { branch: "Information Technology (IT)", marksDelta: 0, rankMult: 1.0 },
  { branch: "Information Technology (5 years)", marksDelta: -8, rankMult: 1.32 },
  { branch: "Electronics and Communication Engineering (ECE)", marksDelta: -22, rankMult: 2.1 },
  { branch: "Electronics and Communication Engineering (5 years)", marksDelta: -28, rankMult: 2.45 },
  { branch: "Information Technology - Business Informatics + MBA", marksDelta: -12, rankMult: 1.52 },
  { branch: "Computer Science and Engineering (CSE)", marksDelta: 6, rankMult: 0.85 },
];

function buildIitBranches(cseMarks: number, cseRank: number): BranchCutoff[] {
  return IIT_BRANCH_SPEC.map((spec) => ({
    branch: spec.branch,
    genMarks: Math.max(78, Math.min(315, cseMarks + spec.marksDelta)),
    genClosingRank: Math.min(28500, Math.max(40, Math.round(cseRank * spec.rankMult))),
  }));
}

function buildNitBranches(cseMarks: number, cseRank: number): BranchCutoff[] {
  return NIT_BRANCH_SPEC.map((spec) => ({
    branch: spec.branch,
    genMarks: Math.max(72, Math.min(272, cseMarks + spec.marksDelta)),
    genClosingRank: Math.min(92000, Math.max(600, Math.round(cseRank * spec.rankMult))),
  }));
}

function buildIiitBranches(itMarks: number, itRank: number): BranchCutoff[] {
  return IIIT_BRANCH_SPEC.map((spec) => ({
    branch: spec.branch,
    genMarks: Math.max(74, Math.min(278, itMarks + spec.marksDelta)),
    genClosingRank: Math.min(96000, Math.max(500, Math.round(itRank * spec.rankMult))),
  }));
}

// --- ALL 23 IITs (JEE Advanced, /360) ---
const RAW_IITS: [string, string, string, number, number, number, number][] = [
  // [id, name, city, nirf2025, medianLpa, cseMarks, cseRank]
  ["iit-bombay", "IIT Bombay", "Mumbai", 3, 23.5, 288, 68],
  ["iit-delhi", "IIT Delhi", "New Delhi", 2, 22.8, 274, 116],
  ["iit-madras", "IIT Madras", "Chennai", 1, 22.2, 268, 159],
  ["iit-kanpur", "IIT Kanpur", "Kanpur", 4, 21.7, 250, 283],
  ["iit-kharagpur", "IIT Kharagpur", "Kharagpur", 5, 20.6, 240, 414],
  ["iit-roorkee", "IIT Roorkee", "Roorkee", 6, 19.9, 238, 481],
  ["iit-guwahati", "IIT Guwahati", "Guwahati", 7, 19.2, 228, 625],
  ["iit-hyderabad", "IIT Hyderabad", "Hyderabad", 8, 20.1, 226, 656],
  ["iit-bhu", "IIT BHU Varanasi", "Varanasi", 10, 18.8, 216, 1071],
  ["iit-indore", "IIT Indore", "Indore", 16, 18.4, 208, 1385],
  ["iit-ism-dhanbad", "IIT (ISM) Dhanbad", "Dhanbad", 15, 17.6, 186, 3580],
  ["iit-ropar", "IIT Ropar", "Rupnagar", 22, 17.8, 196, 2340],
  ["iit-gandhinagar", "IIT Gandhinagar", "Gandhinagar", 18, 17.4, 202, 1710],
  ["iit-jodhpur", "IIT Jodhpur", "Jodhpur", 28, 16.9, 194, 2790],
  ["iit-patna", "IIT Patna", "Patna", 34, 16.5, 188, 3290],
  ["iit-mandi", "IIT Mandi", "Mandi", 31, 16.8, 190, 2980],
  ["iit-bhubaneswar", "IIT Bhubaneswar", "Bhubaneswar", 54, 15.9, 184, 3720],
  ["iit-tirupati", "IIT Tirupati", "Tirupati", 61, 15.1, 178, 4390],
  ["iit-goa", "IIT Goa", "Ponda", 71, 15.4, 174, 4890],
  ["iit-palakkad", "IIT Palakkad", "Palakkad", 64, 14.6, 170, 5210],
  ["iit-bhilai", "IIT Bhilai", "Bhilai", 73, 14.2, 166, 5840],
  ["iit-jammu", "IIT Jammu", "Jammu", 62, 14.5, 168, 5620],
  ["iit-dharwad", "IIT Dharwad", "Dharwad", 82, 13.8, 162, 6280],
];

// --- ALL 31 NITs (JEE Main, /300) ---
const RAW_NITS: [string, string, string, number, number, number, number][] = [
  ["nit-trichy", "NIT Trichy", "Tiruchirappalli", 9, 16.5, 248, 1150],
  ["nit-surathkal", "NIT Surathkal", "Mangaluru", 17, 15.8, 240, 1620],
  ["nit-warangal", "NIT Warangal", "Warangal", 21, 15.4, 234, 2180],
  ["nit-rourkela", "NIT Rourkela", "Rourkela", 19, 13.6, 224, 3680],
  ["mnnit-allahabad", "MNNIT Allahabad", "Prayagraj", 62, 14.9, 222, 3940],
  ["nit-calicut", "NIT Calicut", "Kozhikode", 25, 13.2, 220, 4380],
  ["mnit-jaipur", "MNIT Jaipur", "Jaipur", 43, 12.8, 216, 4720],
  ["vnit-nagpur", "VNIT Nagpur", "Nagpur", 39, 11.4, 208, 6120],
  ["nit-kurukshetra", "NIT Kurukshetra", "Kurukshetra", 81, 12.1, 204, 6940],
  ["svnit-surat", "SVNIT Surat", "Surat", 59, 11.8, 202, 7420],
  ["nit-durgapur", "NIT Durgapur", "Durgapur", 44, 11.5, 198, 8680],
  ["manit-bhopal", "MANIT Bhopal", "Bhopal", 72, 12.4, 200, 8140],
  ["nit-jamshedpur", "NIT Jamshedpur", "Jamshedpur", 92, 13.4, 196, 8920],
  ["nit-delhi", "NIT Delhi", "New Delhi", 45, 13.1, 208, 6450],
  ["nit-silchar", "NIT Silchar", "Silchar", 40, 11.6, 192, 11200],
  ["nit-jalandhar", "NIT Jalandhar", "Jalandhar", 58, 10.8, 194, 10450],
  ["nit-hamirpur", "NIT Hamirpur", "Hamirpur", 101, 10.6, 190, 11850],
  ["nit-raipur", "NIT Raipur", "Raipur", 71, 10.5, 188, 12450],
  ["nit-patna", "NIT Patna", "Patna", 55, 10.9, 186, 13100],
  ["nit-goa", "NIT Goa", "Cuncolim", 90, 11.2, 192, 10980],
  ["nit-puducherry", "NIT Puducherry", "Karaikal", 97, 9.8, 180, 16200],
  ["nit-agartala", "NIT Agartala", "Agartala", 82, 9.5, 176, 18900],
  ["nit-uttarakhand", "NIT Uttarakhand", "Srinagar (UK)", 131, 9.2, 178, 17400],
  ["nit-andhra", "NIT Andhra Pradesh", "Tadepalligudem", 150, 9.1, 174, 19800],
  ["nit-srinagar", "NIT Srinagar", "Srinagar", 79, 8.9, 170, 22400],
  ["nit-meghalaya", "NIT Meghalaya", "Shillong", 68, 9.6, 172, 20800],
  ["nit-arunachal", "NIT Arunachal Pradesh", "Jote", 125, 8.4, 162, 27500],
  ["nit-sikkim", "NIT Sikkim", "Ravangla", 151, 8.7, 164, 25900],
  ["nit-manipur", "NIT Manipur", "Imphal", 160, 8.2, 160, 29400],
  ["nit-mizoram", "NIT Mizoram", "Aizawl", 172, 8.0, 158, 31200],
  ["nit-nagaland", "NIT Nagaland", "Chümoukedima", 165, 7.9, 156, 32800],
];

// --- ALL 29 IIITs (JEE Main, /300) ---
const RAW_IIITS: [string, string, string, number, number, number, number][] = [
  ["iiit-hyderabad", "IIIT Hyderabad", "Hyderabad", 47, 26.0, 252, 920],
  ["iiit-allahabad", "IIIT Allahabad", "Prayagraj", 87, 22.4, 218, 4920],
  ["iiit-bangalore", "IIIT Bangalore", "Bengaluru", 74, 23.1, 212, 5400],
  ["iiit-delhi", "IIIT Delhi", "New Delhi", 85, 18.9, 216, 4850],
  ["iiitm-gwalior", "ABV-IIITM Gwalior", "Gwalior", 101, 17.5, 196, 8940],
  ["iiit-lucknow", "IIIT Lucknow", "Lucknow", 112, 19.2, 192, 9850],
  ["iiitdm-jabalpur", "PDPM IIITDM Jabalpur", "Jabalpur", 103, 14.8, 184, 13400],
  ["iiitdm-kancheepuram", "IIITDM Kancheepuram", "Chennai", 121, 13.6, 178, 16200],
  ["iiit-guwahati", "IIIT Guwahati", "Guwahati", 129, 14.2, 176, 17400],
  ["iiit-pune", "IIIT Pune", "Pune", 136, 15.1, 180, 15200],
  ["iiit-sricity", "IIIT Sri City", "Sri City", 142, 13.8, 172, 19600],
  ["iiit-vadodara", "IIIT Vadodara", "Gandhinagar", 145, 13.5, 170, 20800],
  ["iiit-kota", "IIIT Kota", "Kota", 148, 13.2, 168, 22100],
  ["iiit-nagpur", "IIIT Nagpur", "Nagpur", 152, 12.6, 164, 24800],
  ["iiit-sonepat", "IIIT Sonepat", "Sonepat", 155, 13.1, 166, 23200],
  ["iiit-surat", "IIIT Surat", "Surat", 158, 12.8, 164, 24400],
  ["iiit-bhopal", "IIIT Bhopal", "Bhopal", 162, 12.4, 162, 25600],
  ["iiit-naya-raipur", "IIIT Naya Raipur", "Raipur", 164, 12.9, 160, 26800],
  ["iiit-bhubaneswar", "IIIT Bhubaneswar", "Bhubaneswar", 167, 11.4, 156, 29400],
  ["iiit-una", "IIIT Una", "Una", 168, 11.9, 158, 28200],
  ["iiit-ranchi", "IIIT Ranchi", "Ranchi", 170, 11.6, 154, 30800],
  ["iiit-dharwad", "IIIT Dharwad", "Dharwad", 173, 10.8, 150, 33600],
  ["iiitdm-kurnool", "IIITDM Kurnool", "Kurnool", 175, 10.6, 148, 34900],
  ["iiit-kottayam", "IIIT Kottayam", "Kottayam", 178, 11.2, 152, 32100],
  ["iiit-bhagalpur", "IIIT Bhagalpur", "Bhagalpur", 182, 10.2, 146, 36800],
  ["iiit-kalyani", "IIIT Kalyani", "Kalyani", 185, 9.9, 144, 38400],
  ["iiit-raichur", "IIIT Raichur", "Raichur", 188, 10.4, 148, 35400],
  ["iiit-agartala", "IIIT Agartala", "Agartala", 190, 9.5, 142, 41200],
  ["iiit-manipur", "IIIT Senapati (Manipur)", "Imphal", 194, 8.8, 138, 44600],
];

export const DREAM_COLLEGES: DreamCollegeItem[] = [
  ...RAW_IITS.map(([id, name, city, nirfRank2025, medianLpa, cseMarks, cseRank]) => ({
    id,
    name,
    type: "IIT" as const,
    maxMarks: 360 as const,
    nirfRank2025,
    medianLpa,
    city,
    branches: buildIitBranches(cseMarks, cseRank),
  })),
  ...RAW_NITS.map(([id, name, city, nirfRank2025, medianLpa, cseMarks, cseRank]) => ({
    id,
    name,
    type: "NIT" as const,
    maxMarks: 300 as const,
    nirfRank2025,
    medianLpa,
    city,
    branches: buildNitBranches(cseMarks, cseRank),
  })),
  ...RAW_IIITS.map(([id, name, city, nirfRank2025, medianLpa, itMarks, itRank]) => ({
    id,
    name,
    type: "IIIT+" as const,
    maxMarks: 300 as const,
    nirfRank2025,
    medianLpa,
    city,
    branches: buildIiitBranches(itMarks, itRank),
  })),
];

export const INSTITUTE_COUNTS = {
  IIT: RAW_IITS.length, // 23
  NIT: RAW_NITS.length, // 31
  IIIT: RAW_IIITS.length, // 29
};

function lerpCurve(x: number, points: [number, number][]): number {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (x <= x1) {
      const t = (x - x0) / Math.max(1e-6, x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return points[points.length - 1][1];
}

// Realistic JEE Main 2024–2026 marks (/300) → Percentile estimate
export function estimateMainPercentile(marks: number): number {
  const m = Math.max(0, Math.min(300, marks));
  const curve: [number, number][] = [
    [0, 12.0],
    [30, 52.0],
    [60, 76.5],
    [90, 88.5],
    [120, 94.1],
    [150, 97.2],
    [180, 98.7],
    [200, 99.3],
    [225, 99.68],
    [250, 99.89],
    [275, 99.98],
    [300, 99.999],
  ];
  return Math.round(lerpCurve(m, curve) * 100) / 100;
}

// Realistic JEE Advanced 2024–2026 marks (/360) → Approximate CRL AIR
export function estimateAdvRank(marks: number): number {
  const m = Math.max(0, Math.min(360, marks));
  const curve: [number, number][] = [
    [0, 95000],
    [60, 48000],
    [90, 28000],
    [120, 15000],
    [150, 8200],
    [180, 4050],
    [210, 1720],
    [240, 580],
    [270, 160],
    [300, 38],
    [330, 8],
    [360, 1],
  ];
  return Math.max(1, Math.round(lerpCurve(m, curve)));
}

export function getSubjectTargetSplit(
  targetMarks: number,
  maxMarks: 300 | 360
): { physics: number; chemistry: number; maths: number; perSubMax: number } {
  const perSubMax = maxMarks / 3;
  const pRatio = maxMarks === 300 ? 0.35 : 0.34;
  const cRatio = maxMarks === 300 ? 0.38 : 0.35;
  const physics = Math.min(perSubMax, Math.round(targetMarks * pRatio));
  const chemistry = Math.min(perSubMax, Math.round(targetMarks * cRatio));
  const maths = Math.min(perSubMax, Math.max(0, targetMarks - physics - chemistry));
  return { physics, chemistry, maths, perSubMax };
}

export function computeTargetMarks(
  college: DreamCollegeItem,
  branchName: string,
  category: SeatCategory,
  includeGirlsSeats: boolean,
  quota: SeatQuota = "OS"
): {
  neededMarks: number;
  safeMarks: number;
  stretchMarks: number;
  closingRank: number;
  closingRank2025: number;
  closingRank2024: number;
  maxMarks: 300 | 360;
} {
  const b =
    college.branches.find((x) => x.branch === branchName) ?? college.branches[0];
  const scale = college.maxMarks === 300 ? 0.85 : 1;
  const catOffset = Math.round(CATEGORY_MARKS_DELTA[category] * scale);
  const girlsOffset = includeGirlsSeats ? (college.maxMarks === 360 ? -16 : -14) : 0;
  const hsApply = college.type === "NIT" && quota === "HS";
  const hsOffset = hsApply ? -14 : 0;
  const neededMarks = Math.max(
    45,
    Math.min(college.maxMarks - 20, b.genMarks + catOffset + girlsOffset + hsOffset)
  );
  const safeMarks = Math.min(college.maxMarks - 5, neededMarks + (college.maxMarks === 360 ? 16 : 14));
  const stretchMarks = Math.max(30, neededMarks - 10);
  const rankBase = Math.max(
    18,
    Math.round(
      b.genClosingRank *
        CATEGORY_RANK_MULTIPLIER[category] *
        (includeGirlsSeats ? 1.48 : 1) *
        (hsApply ? 1.45 : 1)
    )
  );
  const closingRank2025 = Math.max(15, Math.round(rankBase * 1.04));
  const closingRank2024 = Math.max(12, Math.round(rankBase * 1.09));
  return {
    neededMarks,
    safeMarks,
    stretchMarks,
    closingRank: rankBase,
    closingRank2025,
    closingRank2024,
    maxMarks: college.maxMarks,
  };
}

export interface ReachableSeat {
  college: DreamCollegeItem;
  branch: string;
  neededMarks: number;
  closingRank: number;
  margin: number;
}

export function getReachableColleges(
  mockMarks: number,
  type: InstituteType,
  category: SeatCategory,
  includeGirlsSeats: boolean,
  quota: SeatQuota = "OS"
): ReachableSeat[] {
  const candidates: ReachableSeat[] = [];
  for (const college of DREAM_COLLEGES) {
    if (college.type !== type) continue;
    for (const b of college.branches) {
      const calc = computeTargetMarks(college, b.branch, category, includeGirlsSeats, quota);
      candidates.push({
        college,
        branch: b.branch,
        neededMarks: calc.neededMarks,
        closingRank: calc.closingRank,
        margin: mockMarks - calc.neededMarks,
      });
    }
  }
  const cleared = candidates
    .filter((c) => c.margin >= 0)
    .sort((a, b) => b.neededMarks - a.neededMarks);
  if (cleared.length > 0) return cleared.slice(0, 3);
  return candidates.sort((a, b) => a.neededMarks - b.neededMarks).slice(0, 3);
}

export function readSavedDreamCollege(): SavedDreamCollege | null {
  try {
    const raw = window.localStorage.getItem(DREAM_COLLEGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedDreamCollege>;
    if (!parsed || !parsed.collegeId || !parsed.type) return null;
    return {
      type: parsed.type,
      collegeId: parsed.collegeId,
      branch: parsed.branch || "Computer Science and Engineering (CSE)",
      category: parsed.category || "Gen",
      quota: parsed.quota === "HS" ? "HS" : "OS",
      includeGirlsSeats: Boolean(parsed.includeGirlsSeats),
      mockMarks: typeof parsed.mockMarks === "number" ? parsed.mockMarks : 216,
      savedAt: parsed.savedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDreamCollege(data: SavedDreamCollege) {
  try {
    window.localStorage.setItem(DREAM_COLLEGE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}
