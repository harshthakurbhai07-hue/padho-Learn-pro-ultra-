import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BellOff,
  Check,
  Copy,
  Lock,
  PhoneCall,
  Plus,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Trees,
  Unlock,
  X,
} from "lucide-react";

interface FocusShieldForestProps {
  running: boolean;
  isBreak: boolean;
  isHi: boolean;
  focusSecondsToday: number;
  activeSubject: string;
  onToggleRun: () => void;
}

type TreeSpeciesId = "oak" | "sakura" | "pine" | "mango" | "bonsai";

interface BlockedAppItem {
  id: string;
  name: string;
  category: string;
  color: string;
  blocked: boolean;
  custom?: boolean;
}

const STORAGE_KEY = "padho_focus_shield_v1";

const DEFAULT_APPS: BlockedAppItem[] = [
  { id: "instagram", name: "Instagram", category: "Social", color: "#E1306C", blocked: true },
  { id: "youtube", name: "YouTube", category: "Video", color: "#FF0000", blocked: true },
  { id: "whatsapp", name: "WhatsApp", category: "Chat", color: "#25D366", blocked: false },
  { id: "snapchat", name: "Snapchat", category: "Social", color: "#FFFC00", blocked: true },
  { id: "telegram", name: "Telegram", category: "Chat", color: "#26A5E4", blocked: false },
  { id: "x", name: "X / Twitter", category: "Social", color: "#94A3B8", blocked: true },
  { id: "reddit", name: "Reddit", category: "Forum", color: "#FF4500", blocked: true },
  { id: "bgmi", name: "BGMI / Games", category: "Gaming", color: "#F59E0B", blocked: true },
  { id: "freefire", name: "Free Fire", category: "Gaming", color: "#F97316", blocked: true },
  { id: "netflix", name: "Netflix / OTT", category: "Video", color: "#E50914", blocked: true },
  { id: "facebook", name: "Facebook", category: "Social", color: "#1877F2", blocked: true },
  { id: "chrome", name: "Chrome (Reels/Web)", category: "Browser", color: "#38BDF8", blocked: false },
];

const SPECIES: {
  id: TreeSpeciesId;
  label: string;
  leafMain: string;
  leafLight: string;
  leafDark: string;
  trunk: string;
}[] = [
  {
    id: "oak",
    label: "Oak",
    leafMain: "#4ade80",
    leafLight: "#bbf7d0",
    leafDark: "#15803d",
    trunk: "#7c4a2d",
  },
  {
    id: "sakura",
    label: "Sakura",
    leafMain: "#f472b6",
    leafLight: "#fbcfe8",
    leafDark: "#be185d",
    trunk: "#5c3b31",
  },
  {
    id: "pine",
    label: "Pine",
    leafMain: "#34d399",
    leafLight: "#a7f3d0",
    leafDark: "#065f46",
    trunk: "#6b4226",
  },
  {
    id: "mango",
    label: "Mango",
    leafMain: "#a3e635",
    leafLight: "#ecfccb",
    leafDark: "#3f6212",
    trunk: "#6d4c3d",
  },
  {
    id: "bonsai",
    label: "Bonsai",
    leafMain: "#2dd4bf",
    leafLight: "#99f6e4",
    leafDark: "#115e59",
    trunk: "#574036",
  },
];

interface PersistedShield {
  apps: BlockedAppItem[];
  species: TreeSpeciesId;
  strictMode: boolean;
  muteChecklist: boolean;
  exitsToday: number;
  lastExitDate: string;
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadShield(): PersistedShield {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        apps: DEFAULT_APPS,
        species: "oak",
        strictMode: true,
        muteChecklist: true,
        exitsToday: 0,
        lastExitDate: todayStr(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedShield>;
    const apps = Array.isArray(parsed.apps) && parsed.apps.length > 0 ? parsed.apps : DEFAULT_APPS;
    const exitsToday = parsed.lastExitDate === todayStr() ? parsed.exitsToday ?? 0 : 0;
    return {
      apps,
      species: (parsed.species as TreeSpeciesId) || "oak",
      strictMode: parsed.strictMode ?? true,
      muteChecklist: parsed.muteChecklist ?? true,
      exitsToday,
      lastExitDate: todayStr(),
    };
  } catch {
    return {
      apps: DEFAULT_APPS,
      species: "oak",
      strictMode: true,
      muteChecklist: true,
      exitsToday: 0,
      lastExitDate: todayStr(),
    };
  }
}

export const FocusShieldForest: React.FC<FocusShieldForestProps> = ({
  running,
  isBreak,
  isHi,
  focusSecondsToday,
  activeSubject,
  onToggleRun,
}) => {
  const [shield, setShield] = useState<PersistedShield>(() => loadShield());
  const [newAppName, setNewAppName] = useState("");
  const [showAddApp, setShowAddApp] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockCountdown, setUnlockCountdown] = useState(10);
  const [wiltWarning, setWiltWarning] = useState(false);
  const [blockedAttemptToast, setBlockedAttemptToast] = useState<string | null>(null);
  const [copiedList, setCopiedList] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(shield));
    } catch {
      // ignore quota
    }
  }, [shield]);

  // Detect tab switch / app exit while Focus Mode is active (Forest-style accountability!)
  useEffect(() => {
    if (!running || isBreak) {
      setWiltWarning(false);
      return;
    }
    const handleVisibility = () => {
      if (document.hidden) {
        setWiltWarning(true);
        setShield((prev) => ({
          ...prev,
          exitsToday: prev.lastExitDate === todayStr() ? prev.exitsToday + 1 : 1,
          lastExitDate: todayStr(),
        }));
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [running, isBreak]);

  // Regain-style 10-second mindfulness countdown before unlocking early
  useEffect(() => {
    if (!showUnlockModal) return;
    setUnlockCountdown(10);
    const id = window.setInterval(() => {
      setUnlockCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [showUnlockModal]);

  const activeSpecies = useMemo(
    () => SPECIES.find((s) => s.id === shield.species) ?? SPECIES[0],
    [shield.species]
  );

  const blockedApps = useMemo(
    () => shield.apps.filter((a) => a.blocked),
    [shield.apps]
  );

  const isShieldLocked = running && !isBreak;

  // Forest tree stage calculation based on total focus minutes today
  const focusMin = focusSecondsToday / 60;
  const stage =
    focusMin < 5 ? 0 : focusMin < 20 ? 1 : focusMin < 45 ? 2 : focusMin < 90 ? 3 : 4;
  const stageNames = isHi
    ? ["बीज (Seed)", "नन्हा पौधा (Sprout)", "बढ़ता पेड़ (Sapling)", "घना पेड़ (Lush Tree)", "महावृक्ष (Radiant Tree)"]
    : ["Seed", "Sprout", "Growing Sapling", "Lush Tree", "Radiant Forest Tree"];
  const nextThreshold = [5, 20, 45, 90, 180][stage];
  const prevThreshold = [0, 5, 20, 45, 90][stage];
  const stageProgress = Math.min(
    100,
    Math.round(((focusMin - prevThreshold) / Math.max(1, nextThreshold - prevThreshold)) * 100)
  );
  const treesEarnedToday = Math.floor(focusSecondsToday / 1500); // 1 full tree every 25 min

  const leafMain = wiltWarning ? "#a16207" : activeSpecies.leafMain;
  const leafLight = wiltWarning ? "#eab308" : activeSpecies.leafLight;
  const leafDark = wiltWarning ? "#713f12" : activeSpecies.leafDark;

  const toggleApp = (app: BlockedAppItem) => {
    if (isShieldLocked && shield.strictMode && app.blocked) {
      setBlockedAttemptToast(
        isHi
          ? `${app.name} अभी लॉक है! खोलने के लिए पहले फोकस मोड बंद करें।`
          : `${app.name} is locked during Focus Mode! Unlock or pause Focus first.`
      );
      window.setTimeout(() => setBlockedAttemptToast(null), 3200);
      return;
    }
    setShield((prev) => ({
      ...prev,
      apps: prev.apps.map((a) => (a.id === app.id ? { ...a, blocked: !a.blocked } : a)),
    }));
  };

  const handleAddCustomApp = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAppName.trim();
    if (!clean) return;
    if (shield.apps.some((a) => a.name.toLowerCase() === clean.toLowerCase())) {
      setNewAppName("");
      setShowAddApp(false);
      return;
    }
    setShield((prev) => ({
      ...prev,
      apps: [
        ...prev.apps,
        {
          id: `custom-${Date.now()}`,
          name: clean,
          category: "Custom",
          color: "#a78bfa",
          blocked: true,
          custom: true,
        },
      ],
    }));
    setNewAppName("");
    setShowAddApp(false);
  };

  const removeCustomApp = (id: string) => {
    setShield((prev) => ({
      ...prev,
      apps: prev.apps.filter((a) => a.id !== id),
    }));
  };

  return (
    <div className="space-y-5">
      {/* ================= FOREST-STYLE GROWING TREE ================= */}
      <section
        className={`rounded-3xl border p-5 sm:p-6 transition-colors ${
          wiltWarning
            ? "border-amber-500/45 bg-gradient-to-b from-amber-950/35 via-[#0c1218] to-[#0a0f18]"
            : running && !isBreak
            ? "border-emerald-500/40 bg-gradient-to-b from-emerald-950/35 via-[#0b1318] to-[#0a0f18]"
            : "border-slate-800 bg-[#0b1018]"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Trees className="h-3.5 w-3.5" />
              {isHi ? "फ़ोकस फॉरेस्ट" : "Focus Forest"}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {isHi
                ? "जितना पढ़ोगे, उतना आपका पेड़ बढ़ेगा"
                : "Grow your tree as you study"}
            </h2>
            <p className="text-xs text-slate-400">
              {isHi
                ? "हर 25 मिनट फोकस = 1 पूरा पेड़। बीच में ऐप छोड़ने पर पेड़ मुरझा सकता है!"
                : "Every 25 min of focus plants 1 full tree. Switching away during focus stresses your tree."}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-center shrink-0">
            <div className="font-mono-num text-xl font-extrabold text-emerald-300 leading-none">
              {treesEarnedToday}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200/75 mt-1">
              {isHi ? "पेड़ आज" : "Trees today"}
            </div>
          </div>
        </div>

        {/* SVG Living Tree Stage */}
        <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
          <div className="relative flex h-56 w-56 shrink-0 items-center justify-center rounded-3xl border border-slate-800/90 bg-gradient-to-b from-slate-900/70 via-[#0d191e] to-[#111e14] overflow-hidden">
            {/* Soft Aura when growing/active */}
            {running && !isBreak && !wiltWarning && (
              <div
                className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-30 animate-pulse"
                style={{ backgroundColor: leafMain }}
              />
            )}

            <svg viewBox="0 0 220 220" className="relative h-52 w-52">
              {/* Ground mound */}
              <ellipse cx="110" cy="190" rx="74" ry="18" fill="#1e3a24" />
              <ellipse cx="110" cy="188" rx="58" ry="11" fill="#2d5a33" />

              {/* Stage 0: Seed */}
              {stage === 0 && (
                <g>
                  <ellipse cx="110" cy="179" rx="10" ry="7" fill="#a16207" />
                  <path
                    d="M110 173 C110 160, 120 156, 122 148 C113 150, 108 158, 110 173 Z"
                    fill={leafMain}
                  />
                </g>
              )}

              {/* Stage 1: Sprout */}
              {stage === 1 && (
                <g>
                  <path d="M110 184 Q109 156 111 132" stroke={activeSpecies.trunk} strokeWidth="7" strokeLinecap="round" fill="none" />
                  <path d="M110 150 C92 146, 84 134, 88 124 C98 128, 106 138, 110 150 Z" fill={leafMain} />
                  <path d="M110 144 C128 140, 138 128, 132 118 C122 122, 114 132, 110 144 Z" fill={leafLight} />
                  <circle cx="110" cy="126" r="10" fill={leafMain} />
                </g>
              )}

              {/* Stage 2: Growing Sapling */}
              {stage === 2 && (
                <g>
                  <path d="M110 186 Q108 148 110 108" stroke={activeSpecies.trunk} strokeWidth="10" strokeLinecap="round" fill="none" />
                  <path d="M109 144 Q92 132 82 118" stroke={activeSpecies.trunk} strokeWidth="5" strokeLinecap="round" fill="none" />
                  <path d="M111 138 Q128 126 140 112" stroke={activeSpecies.trunk} strokeWidth="5" strokeLinecap="round" fill="none" />
                  <circle cx="80" cy="112" r="20" fill={leafDark} />
                  <circle cx="140" cy="108" r="20" fill={leafDark} />
                  <circle cx="110" cy="94" r="30" fill={leafMain} />
                  <circle cx="98" cy="84" r="16" fill={leafLight} opacity="0.7" />
                </g>
              )}

              {/* Stage 3: Lush Tree */}
              {stage === 3 && (
                <g>
                  <path d="M110 188 Q106 142 110 92" stroke={activeSpecies.trunk} strokeWidth="14" strokeLinecap="round" fill="none" />
                  <path d="M108 136 Q84 122 68 106" stroke={activeSpecies.trunk} strokeWidth="7" strokeLinecap="round" fill="none" />
                  <path d="M112 132 Q138 118 152 102" stroke={activeSpecies.trunk} strokeWidth="7" strokeLinecap="round" fill="none" />
                  <circle cx="72" cy="104" r="28" fill={leafDark} />
                  <circle cx="148" cy="102" r="28" fill={leafDark} />
                  <circle cx="110" cy="80" r="42" fill={leafMain} />
                  <circle cx="84" cy="86" r="22" fill={leafMain} />
                  <circle cx="136" cy="86" r="22" fill={leafMain} />
                  <circle cx="98" cy="64" r="18" fill={leafLight} opacity="0.65" />
                  <circle cx="128" cy="70" r="13" fill={leafLight} opacity="0.5" />
                </g>
              )}

              {/* Stage 4: Radiant Ancient Forest Tree */}
              {stage === 4 && (
                <g>
                  <circle cx="110" cy="86" r="68" fill={leafMain} opacity="0.14" />
                  <path d="M110 190 Q104 140 110 86" stroke={activeSpecies.trunk} strokeWidth="18" strokeLinecap="round" fill="none" />
                  <path d="M108 142 Q76 122 58 104" stroke={activeSpecies.trunk} strokeWidth="8" strokeLinecap="round" fill="none" />
                  <path d="M112 138 Q144 120 162 100" stroke={activeSpecies.trunk} strokeWidth="8" strokeLinecap="round" fill="none" />
                  <path d="M104 186 Q92 184 82 190" stroke={activeSpecies.trunk} strokeWidth="6" strokeLinecap="round" fill="none" />
                  <path d="M116 186 Q128 184 138 190" stroke={activeSpecies.trunk} strokeWidth="6" strokeLinecap="round" fill="none" />
                  <circle cx="64" cy="102" r="32" fill={leafDark} />
                  <circle cx="156" cy="100" r="32" fill={leafDark} />
                  <circle cx="110" cy="76" r="48" fill={leafMain} />
                  <circle cx="78" cy="82" r="26" fill={leafMain} />
                  <circle cx="142" cy="82" r="26" fill={leafMain} />
                  <circle cx="96" cy="56" r="20" fill={leafLight} opacity="0.72" />
                  <circle cx="132" cy="64" r="15" fill={leafLight} opacity="0.58" />
                  {/* Glowing blossoms/fireflies */}
                  <circle cx="66" cy="68" r="3" fill="#fde047" />
                  <circle cx="158" cy="66" r="2.8" fill="#fde047" />
                  <circle cx="116" cy="36" r="3" fill="#fef08a" />
                  <circle cx="88" cy="108" r="2.5" fill="#fef08a" />
                  <circle cx="142" cy="112" r="2.5" fill="#fde047" />
                </g>
              )}
            </svg>
          </div>

          <div className="flex-1 w-full space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isHi ? "पेड़ का चरण" : "Current stage"}
                </div>
                <div className="font-display text-lg font-extrabold text-white">
                  {stageNames[stage]}
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-emerald-300">
                {Math.floor(focusMin)}m / {nextThreshold}m
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  wiltWarning
                    ? "bg-amber-400"
                    : "bg-gradient-to-r from-emerald-500 to-lime-300"
                }`}
                style={{ width: `${Math.max(4, stageProgress)}%` }}
              />
            </div>

            {/* Species selector */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400">
                {isHi ? "पेड़ चुनें" : "Choose tree species"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SPECIES.map((sp) => {
                  const active = sp.id === shield.species;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setShield((p) => ({ ...p, species: sp.id }))}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: sp.leafMain }}
                      />
                      {sp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mini Forest Strip */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-1">
              <Sparkles className="h-3.5 w-3.5 text-lime-300 shrink-0" />
              {treesEarnedToday > 0 ? (
                <span>
                  {isHi
                    ? `बधाई! आज आपने ${treesEarnedToday} पूरा पेड़ उगा लिया।`
                    : `${treesEarnedToday} full ${treesEarnedToday === 1 ? "tree" : "trees"} planted today!`}
                </span>
              ) : (
                <span className="text-slate-400">
                  {isHi
                    ? `पहले पूरे पेड़ के लिए ${Math.max(1, Math.ceil(25 - focusMin))} मिनट और फोकस करें।`
                    : `${Math.max(1, Math.ceil(25 - focusMin))} more focused min for your first full tree.`}
                </span>
              )}
              {shield.exitsToday > 0 && (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  {shield.exitsToday} {isHi ? "बार बाहर गए" : "tab exits"}
                </span>
              )}
            </div>

            {wiltWarning && (
              <div className="flex items-start justify-between gap-2 rounded-2xl border border-amber-500/45 bg-amber-500/10 p-3 text-xs text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    {isHi
                      ? "फोकस के बीच ऐप छोड़ने से आपका पेड़ तनाव में आ गया! वापस पढ़ाई जारी रखें।"
                      : "You left Focus Mode briefly, stressing your tree. Stay here to keep it thriving!"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWiltWarning(false)}
                  className="text-amber-300 hover:text-white shrink-0 font-bold"
                >
                  {isHi ? "ठीक है" : "OK"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= REGAIN-STYLE FOCUS SHIELD ================= */}
      <section
        className={`rounded-3xl border p-5 sm:p-6 space-y-4 transition-colors ${
          isShieldLocked
            ? "border-violet-500/50 bg-gradient-to-b from-violet-950/35 via-[#0b1019] to-[#090e16]"
            : "border-slate-800 bg-[#0b1018]"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-300">
              {isShieldLocked ? (
                <ShieldCheck className="h-3.5 w-3.5 text-lime-300" />
              ) : (
                <Shield className="h-3.5 w-3.5" />
              )}
              {isHi ? "फोकस शील्ड (Regain स्टाइल)" : "Regain-Style Focus Shield"}
            </div>
            <h2 className="font-display text-xl font-extrabold text-white">
              {isShieldLocked
                ? isHi
                  ? `${blockedApps.length} ऐप्स अभी लॉक हैं (${activeSubject})`
                  : `${blockedApps.length} distraction apps locked for ${activeSubject}`
                : isHi
                ? "फोकस चालू होने पर ब्लॉक करने वाले ऐप्स चुनें"
                : "Pick apps to block during Focus Mode"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isShieldLocked) {
                setShowUnlockModal(true);
              } else {
                onToggleRun();
              }
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-colors shrink-0 ${
              isShieldLocked
                ? "border border-amber-500/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                : "bg-violet-500 text-white hover:bg-violet-400"
            }`}
          >
            {isShieldLocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                {isHi ? "शील्ड अनलॉक करें" : "Unlock Shield"}
              </>
            ) : (
              <>
                <Unlock className="h-3.5 w-3.5" />
                {isHi ? "शील्ड + फोकस शुरू करें" : "Lock & Start Focus"}
              </>
            )}
          </button>
        </div>

        {/* Strict Lock, Calls Always Allowed & Notification Silence toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
            <PhoneCall className="h-3 w-3" />
            {isHi ? "कॉल्स हमेशा चालू (No DND)" : "Phone calls stay ON (No DND)"}
          </span>
          <button
            type="button"
            onClick={() => setShield((p) => ({ ...p, strictMode: !p.strictMode }))}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
              shield.strictMode
                ? "border-lime-400/50 bg-lime-400/15 text-lime-300"
                : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            {shield.strictMode && <Check className="h-3 w-3" />}
            {isHi ? "स्ट्रिक्ट लॉक (10s पॉज़)" : "Strict unlock (10s pause)"}
          </button>
          <button
            type="button"
            onClick={() => setShield((p) => ({ ...p, muteChecklist: !p.muteChecklist }))}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
              shield.muteChecklist
                ? "border-sky-400/50 bg-sky-500/15 text-sky-300"
                : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            <BellOff className="h-3 w-3" />
            {isHi ? "सिर्फ चुने हुए ऐप्स के नोटिफिकेशन रोकें" : "Silence selected apps only"}
          </button>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500"
          >
            <Smartphone className="h-3 w-3" />
            {isHi ? "बिना DND के असली ब्लॉक सेटअप" : "Real block setup (calls stay ON)"}
          </button>
        </div>

        {/* Honest browser/OS capability note */}
        <div className="rounded-2xl border border-slate-800 bg-black/35 px-3.5 py-2.5 text-[11px] text-slate-400 leading-relaxed">
          {isHi ? (
            <>
              <strong className="text-slate-200">जरूरी और सच बात:</strong> कोई भी Web / Chrome ऐप सीधे आपके फोन के दूसरे ऐप्स (Instagram, YouTube, Games) या उनके Android नोटिफिकेशन को खुद बंद नहीं कर सकता — असली 1-टैप ब्लॉकिंग के लिए Native Android APK ज़रूरी होता है। अच्छी खबर: <strong className="text-emerald-300">DND ऑन करने की बिल्कुल ज़रूरत नहीं है!</strong> Android के <strong>Focus Mode</strong> में सिर्फ चुने हुए ऐप्स और उनके नोटिफिकेशन रुकते हैं, जबकि <strong className="text-emerald-300">सारी फ़ोन कॉल्स और अलार्म 100% आते रहते हैं।</strong>
            </>
          ) : (
            <>
              <strong className="text-slate-200">Honest note:</strong> No website or PWA can force-close Instagram, YouTube, or games directly — Android/iOS require a native APK for direct app locking. Good news: <strong className="text-emerald-300">you do NOT need full DND!</strong> Android&apos;s built-in <strong>Focus Mode</strong> pauses only your chosen apps and hides only their notifications while <strong className="text-emerald-300">all phone calls keep ringing normally.</strong>
            </>
          )}
        </div>

        {showGuide && (
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/25 p-4 space-y-2.5 text-xs text-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-emerald-300">
                {isHi
                  ? "बिना कॉल्स बंद किए सिर्फ़ डिस्ट्रैक्शन ऐप्स ब्लॉक करें:"
                  : "Block distraction apps while keeping ALL calls ON:"}
              </div>
              <button
                type="button"
                onClick={() => {
                  const text = blockedApps.map((a) => a.name).join(", ") || "Instagram, YouTube, Games";
                  try {
                    void navigator.clipboard?.writeText(text);
                  } catch {
                    // ignore clipboard error
                  }
                  setCopiedList(true);
                  window.setTimeout(() => setCopiedList(false), 2000);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                {copiedList ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedList
                  ? isHi ? "कॉपी हो गया" : "Copied"
                  : isHi ? "ब्लॉक लिस्ट कॉपी करें" : "Copy app list"}
              </button>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 text-slate-300 leading-relaxed">
              <li>
                <strong>Android (Calls ON, NO DND):</strong> Settings → Digital Wellbeing → <strong>Focus mode</strong> → Select only ({blockedApps.slice(0, 5).map((a) => a.name).join(", ") || "Instagram, YouTube, Games"}) → Tap <strong>Turn on now</strong>. Your regular phone calls &amp; alarms are never blocked!
              </li>
              <li>
                <strong>Quick Tile (1 swipe):</strong> Add the <strong>Focus mode</strong> tile (NOT Do Not Disturb) to your phone&apos;s top swipe menu. When studying starts, tap it ON; when studying ends, tap it OFF to unlock everything.
              </li>
              <li>
                <strong>iPhone (Calls ON):</strong> Settings → Focus → Study → People → Allow Calls From <strong>Everybody</strong>, and under Apps allow only Study apps.
              </li>
            </ol>
          </div>
        )}

        {blockedAttemptToast && (
          <div className="rounded-xl border border-rose-500/45 bg-rose-950/60 px-3.5 py-2.5 text-xs font-bold text-rose-200 flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 shrink-0 text-rose-400" />
            {blockedAttemptToast}
          </div>
        )}

        {/* Selectable App Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {shield.apps.map((app) => {
            const lockedActive = app.blocked && isShieldLocked;
            return (
              <div
                key={app.id}
                className={`relative rounded-2xl border p-3 transition-all ${
                  lockedActive
                    ? "border-rose-500/50 bg-rose-950/25"
                    : app.blocked
                    ? "border-violet-500/45 bg-violet-500/10"
                    : "border-slate-800 bg-slate-900/55 hover:border-slate-600"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleApp(app)}
                  className="flex w-full items-center gap-2.5 text-left"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black text-slate-950"
                    style={{ backgroundColor: app.color }}
                  >
                    {app.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-white">
                      {app.name}
                    </div>
                    <div
                      className={`text-[10px] font-semibold mt-0.5 ${
                        lockedActive
                          ? "text-rose-300"
                          : app.blocked
                          ? "text-violet-300"
                          : "text-slate-500"
                      }`}
                    >
                      {lockedActive
                        ? isHi
                          ? "लॉक (Active)"
                          : "LOCKED"
                        : app.blocked
                        ? isHi
                          ? "ब्लॉक होगा"
                          : "Will block"
                        : isHi
                        ? "खुला है"
                        : "Allowed"}
                    </div>
                  </div>
                </button>
                {app.custom && !isShieldLocked && (
                  <button
                    type="button"
                    onClick={() => removeCustomApp(app.id)}
                    aria-label="Remove app"
                    className="absolute right-2 top-2 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Custom App */}
        {!showAddApp ? (
          <button
            type="button"
            onClick={() => setShowAddApp(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-violet-400 hover:text-violet-200"
          >
            <Plus className="h-3.5 w-3.5" />
            {isHi ? "कोई और ऐप जोड़ें" : "Add another app to block"}
          </button>
        ) : (
          <form onSubmit={handleAddCustomApp} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newAppName}
              onChange={(e) => setNewAppName(e.target.value)}
              placeholder={isHi ? "ऐप का नाम (जैसे Discord, Hotstar)" : "App name (e.g. Discord, JioHotstar)"}
              className="flex-1 min-w-[180px] rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white hover:bg-violet-400"
            >
              {isHi ? "जोड़ें" : "Add"}
            </button>
            <button
              type="button"
              onClick={() => setShowAddApp(false)}
              className="rounded-xl bg-slate-800 px-3 py-2 text-xs text-slate-300"
            >
              {isHi ? "रद्द करें" : "Cancel"}
            </button>
          </form>
        )}
      </section>

      {/* Regain-style 10-second mindfulness unlock modal */}
      {showUnlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-amber-500/40 bg-[#0d121a] p-6 space-y-4 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-white">
              {isHi ? "क्या सच में फोकस तोड़ना चाहते हो?" : "Pause Focus & unlock apps?"}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isHi
                ? `आपके ${blockedApps.length} ऐप्स तभी खुलेंगे जब आप फोकस मोड बंद करेंगे। एक गहरी साँस लें और सोचें — क्या यह सच में ज़रूरी है?`
                : `Your ${blockedApps.length} apps unlock only when you pause Focus Mode. Take a breath — is checking them worth breaking your flow?`}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                {isHi ? "नहीं, पढ़ाई जारी रखूँगा!" : "Stay Focused"}
              </button>
              <button
                type="button"
                disabled={shield.strictMode && unlockCountdown > 0}
                onClick={() => {
                  setShowUnlockModal(false);
                  onToggleRun();
                }}
                className={`w-full rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                  shield.strictMode && unlockCountdown > 0
                    ? "border-slate-700 bg-slate-900 text-slate-500 cursor-not-allowed"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                }`}
              >
                {shield.strictMode && unlockCountdown > 0
                  ? isHi
                    ? `अनलॉक करने के लिए ${unlockCountdown}s रुकें…`
                    : `Wait ${unlockCountdown}s to unlock…`
                  : isHi
                  ? "हाँ, फोकस बंद करें और अनलॉक करें"
                  : "Pause Focus & Unlock"}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowUnlockModal(false)}
              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300"
            >
              <X className="h-3 w-3" /> Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
