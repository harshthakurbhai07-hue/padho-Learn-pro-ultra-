import React, { useMemo, useState } from "react";
import { ArrowRight, Award, Briefcase, Check, ChevronDown, Target, TrendingUp } from "lucide-react";
import type { RouteId } from "../types";
import {
  CATEGORY_LABELS,
  DREAM_COLLEGES,
  INSTITUTE_COUNTS,
  computeTargetMarks,
  estimateAdvRank,
  estimateMainPercentile,
  getReachableColleges,
  getSubjectTargetSplit,
  readSavedDreamCollege,
  saveDreamCollege,
  type InstituteType,
  type SeatCategory,
  type SeatQuota,
} from "../data/dreamColleges";

interface DreamCollegeViewProps {
  isHi?: boolean;
  onNavigate?: (route: RouteId) => void;
}

const INSTITUTE_TABS: { id: InstituteType; label: string }[] = [
  { id: "NIT", label: `NIT (${INSTITUTE_COUNTS.NIT})` },
  { id: "IIT", label: `IIT (${INSTITUTE_COUNTS.IIT})` },
  { id: "IIIT+", label: `IIIT (${INSTITUTE_COUNTS.IIIT})` },
];

const CATEGORIES: SeatCategory[] = ["Gen", "EWS", "OBC", "SC", "ST"];

export const DreamCollegeView: React.FC<DreamCollegeViewProps> = ({
  isHi = false,
  onNavigate,
}) => {
  const initialSaved = useMemo(() => readSavedDreamCollege(), []);

  const [instituteType, setInstituteType] = useState<InstituteType>(
    initialSaved?.type ?? "IIT"
  );
  const [collegeId, setCollegeId] = useState<string>(
    initialSaved?.collegeId ?? "iit-kanpur"
  );
  const [branch, setBranch] = useState<string>(
    initialSaved?.branch ?? "Computer Science and Engineering (CSE)"
  );
  const [category, setCategory] = useState<SeatCategory>(
    initialSaved?.category ?? "Gen"
  );
  const [quota, setQuota] = useState<SeatQuota>(initialSaved?.quota ?? "OS");
  const [includeGirlsSeats, setIncludeGirlsSeats] = useState<boolean>(
    initialSaved?.includeGirlsSeats ?? false
  );
  const [mockMarks, setMockMarks] = useState<number>(
    initialSaved?.mockMarks ?? 216
  );
  const [justSaved, setJustSaved] = useState<boolean>(Boolean(initialSaved));

  const collegesOfType = useMemo(
    () => DREAM_COLLEGES.filter((c) => c.type === instituteType),
    [instituteType]
  );

  const selectedCollege = useMemo(() => {
    return (
      collegesOfType.find((c) => c.id === collegeId) ??
      collegesOfType[0] ??
      DREAM_COLLEGES[0]
    );
  }, [collegesOfType, collegeId]);

  const selectedBranch = useMemo(() => {
    if (selectedCollege.branches.some((b) => b.branch === branch)) {
      return branch;
    }
    return selectedCollege.branches[0].branch;
  }, [selectedCollege, branch]);

  const {
    neededMarks,
    safeMarks,
    stretchMarks,
    closingRank,
    closingRank2025,
    closingRank2024,
    maxMarks,
  } = useMemo(
    () =>
      computeTargetMarks(
        selectedCollege,
        selectedBranch,
        category,
        includeGirlsSeats,
        quota
      ),
    [selectedCollege, selectedBranch, category, includeGirlsSeats, quota]
  );

  const clampedMarks = Math.max(0, Math.min(maxMarks, mockMarks));
  const diff = clampedMarks - neededMarks;
  const isAbove = diff >= 0;
  const marksGap = Math.abs(diff);
  const moreRightAnswers = Math.max(1, Math.ceil(marksGap / 4));
  const roadPct = Math.max(6, Math.min(100, (clampedMarks / neededMarks) * 100));

  const liveEstimateLabel = useMemo(() => {
    if (maxMarks === 300) {
      return `${estimateMainPercentile(clampedMarks).toFixed(2)}%ile`;
    }
    return `~AIR ${estimateAdvRank(clampedMarks).toLocaleString()}`;
  }, [clampedMarks, maxMarks]);

  const subjectSplit = useMemo(
    () => getSubjectTargetSplit(neededMarks, maxMarks),
    [neededMarks, maxMarks]
  );

  const reachableSeats = useMemo(
    () =>
      getReachableColleges(
        clampedMarks,
        instituteType,
        category,
        includeGirlsSeats,
        quota
      ),
    [clampedMarks, instituteType, category, includeGirlsSeats, quota]
  );

  const handleSwitchType = (next: InstituteType) => {
    setInstituteType(next);
    const list = DREAM_COLLEGES.filter((c) => c.type === next);
    const first = list[0];
    if (first) {
      setCollegeId(first.id);
      setBranch(first.branches[0].branch);
      setMockMarks((prev) => Math.min(prev, first.maxMarks));
    }
    setJustSaved(false);
  };

  const handleSaveToDashboard = () => {
    saveDreamCollege({
      type: instituteType,
      collegeId: selectedCollege.id,
      branch: selectedBranch,
      category,
      quota,
      includeGirlsSeats,
      mockMarks: clampedMarks,
      savedAt: new Date().toISOString(),
    });
    setJustSaved(true);
  };

  const buildingColor = isAbove ? "#b8e61e" : "#f5c518";
  const buildingDark = isAbove ? "#769d08" : "#b88a00";
  const barGlow = isAbove
    ? "from-[#4d6f08] via-[#8cc710] to-[#c9f727] shadow-[0_0_24px_rgba(184,230,30,0.45)]"
    : "from-[#4e6f07] via-[#90c611] to-[#c7f528] shadow-[0_0_20px_rgba(245,197,24,0.25)]";

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5 pb-24">
      {/* Header */}
      <div className="space-y-2">
        <div className="text-xs font-bold tracking-wide text-[#f5c518]">
          {isHi ? "ड्रीम कॉलेज" : "Dream College"}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-white">
          {isHi ? (
            <>
              आपका <span className="text-[#f5c518]">ड्रीम कॉलेज</span> कितने मार्क्स दूर है?
            </>
          ) : (
            <>
              How many marks away is{" "}
              <span className="text-[#f5c518]">your dream college?</span>
            </>
          )}
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed max-w-md">
          {isHi
            ? "अपनी सीट चुनें। स्लाइडर को अपने मॉक मार्क्स पर ले जाएँ। रोड दिखाएगी कितना सफर बाकी है।"
            : "Pick a seat. Move the slider to your mock marks. The road shows what is left."}
        </p>
      </div>

      {/* Main Interactive Card */}
      <section
        className={`rounded-3xl border p-5 sm:p-6 space-y-5 transition-colors ${
          isAbove
            ? "border-[#b8e61e]/35 bg-gradient-to-b from-[#172108] via-[#0c1218] to-[#0a0f18]"
            : "border-[#f5c518]/30 bg-gradient-to-b from-[#201a08] via-[#0d1118] to-[#0a0f18]"
        }`}
      >
        {/* College Title + Pills */}
        <div className="space-y-2.5">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white">
            {selectedCollege.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                isAbove
                  ? "bg-[#c8f028] text-slate-950"
                  : "bg-[#f5c518] text-slate-950"
              }`}
            >
              {selectedBranch}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-200">
              {CATEGORY_LABELS[category]}
              {instituteType === "NIT" ? ` · ${quota}` : ""}
              {includeGirlsSeats ? " · Girls" : ""}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-xs font-semibold text-slate-300">
              {selectedCollege.city}
            </span>
          </div>
        </div>

        {/* NIRF + Median Package KPIs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#f5c518]/25 bg-black/30 p-3.5 flex items-start gap-2.5">
            <Award className="h-4 w-4 shrink-0 text-[#f5c518] mt-1" />
            <div>
              <div className="font-mono-num text-xl font-extrabold text-white leading-none">
                #{selectedCollege.nirfRank2025}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                NIRF rank 2025
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#f5c518]/25 bg-black/30 p-3.5 flex items-start gap-2.5">
            <Briefcase className="h-4 w-4 shrink-0 text-[#f5c518] mt-1" />
            <div>
              <div className="font-mono-num text-lg sm:text-xl font-extrabold text-white leading-none">
                ₹{selectedCollege.medianLpa.toFixed(1)}{" "}
                <span className="text-xs font-semibold text-slate-400">LPA</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Median package, 2024-25
              </div>
            </div>
          </div>
        </div>

        {/* Road Progress + College Building SVG */}
        <div className="pt-6 pb-1 flex items-end gap-2">
          <div className="relative flex-1">
            {/* Floating "You" marker pill */}
            <div
              className="absolute -top-11 -translate-x-1/2 flex flex-col items-center transition-all duration-150 z-10"
              style={{ left: `${Math.min(96, Math.max(12, roadPct))}%` }}
            >
              <span className="text-[11px] font-medium text-slate-300 leading-none mb-1">
                You
              </span>
              <span className="rounded-full border border-[#c8f028]/70 bg-[#0b1016] px-2.5 py-0.5 font-mono-num text-sm font-extrabold text-[#c8f028] shadow-lg">
                {clampedMarks}
              </span>
            </div>

            {/* Dashed road track */}
            <div className="relative h-8 w-full rounded-l-full bg-[#1a1f26] border border-slate-700/70 overflow-hidden flex items-center">
              <div className="absolute inset-0 flex items-center justify-around px-4 opacity-30 pointer-events-none">
                <span className="h-1 w-3 rounded bg-slate-300" />
                <span className="h-1 w-3 rounded bg-slate-300" />
                <span className="h-1 w-3 rounded bg-slate-300" />
                <span className="h-1 w-3 rounded bg-slate-300" />
                <span className="h-1 w-3 rounded bg-slate-300" />
              </div>

              {/* Filled progress */}
              <div
                className={`relative h-full bg-gradient-to-r ${barGlow} transition-all duration-150`}
                style={{ width: `${Math.min(100, roadPct)}%` }}
              />

              {/* White vertical cursor bar */}
              <div
                className="absolute top-0 bottom-0 w-1 rounded-full bg-white shadow-[0_0_8px_#fff] transition-all duration-150"
                style={{ left: `calc(${Math.min(99, roadPct)}% - 2px)` }}
              />
            </div>
          </div>

          {/* College Building SVG */}
          <svg
            viewBox="0 0 88 92"
            className="h-24 w-24 shrink-0 -mb-1"
            aria-label={selectedCollege.name}
          >
            {/* Flag */}
            <line
              x1="44"
              y1="6"
              x2="44"
              y2="20"
              stroke={buildingColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon points="44,6 60,11 44,16" fill={buildingColor} />
            {/* Roof triangle */}
            <polygon points="10,36 44,17 78,36" fill={buildingColor} />
            <circle cx="44" cy="30" r="4" fill="#0b1016" />
            <circle cx="44" cy="30" r="1.8" fill={buildingColor} />
            {/* Columns & body */}
            <rect x="14" y="38" width="60" height="44" fill={buildingDark} rx="2" />
            <rect x="17" y="40" width="6" height="40" fill={buildingColor} rx="1" />
            <rect x="65" y="40" width="6" height="40" fill={buildingColor} rx="1" />
            <rect x="26" y="40" width="36" height="42" fill="#0d131a" rx="1" />
            {/* Arch door */}
            <path
              d="M31 82 V60 A13 13 0 0 1 57 60 V82 Z"
              fill={buildingColor}
              opacity="0.35"
            />
            <path
              d="M33 82 V60 A11 11 0 0 1 55 60 V82 Z"
              fill="none"
              stroke={buildingColor}
              strokeWidth="2"
            />
            <line x1="44" y1="49" x2="44" y2="82" stroke={buildingColor} strokeWidth="2" />
            {/* Door handles */}
            <line x1="40" y1="68" x2="40" y2="73" stroke={buildingColor} strokeWidth="2" strokeLinecap="round" />
            <line x1="48" y1="68" x2="48" y2="73" stroke={buildingColor} strokeWidth="2" strokeLinecap="round" />
            {/* Steps base */}
            <rect x="8" y="81" width="72" height="5" fill={buildingColor} rx="1.5" />
          </svg>
        </div>

        {/* Marks Gap Summary */}
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <div
              className={`font-mono-num text-5xl font-extrabold leading-none ${
                isAbove ? "text-[#c8f028]" : "text-[#f5c518]"
              }`}
            >
              {isAbove ? `+${marksGap}` : marksGap}
            </div>
            <div className="text-base font-extrabold text-white">
              {isAbove ? "marks above it" : "marks to go"}
            </div>
            <div className="text-xs sm:text-sm text-slate-400">
              {isAbove
                ? isHi
                  ? "एग्ज़ाम तक यही एवरेज बनाए रखें।"
                  : "Keep this average till the exam."
                : isHi
                ? `करीब ${moreRightAnswers} और सही जवाब चाहिए`
                : `About ${moreRightAnswers} more right answers`}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-xs text-slate-400">Needs about</div>
            <div className="font-mono-num text-xl sm:text-2xl font-extrabold text-white">
              {neededMarks}
              <span className="text-sm font-semibold text-slate-400">
                /{maxMarks}
              </span>
            </div>
          </div>
        </div>

        {/* Mock Marks Slider */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2 text-sm flex-wrap">
            <span className="text-slate-300 font-medium">
              {isHi ? "मेरे मॉक मार्क्स" : "My mock marks"}
            </span>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[#c8f028]/35 bg-[#c8f028]/10 px-2.5 py-0.5 font-mono-num text-[11px] font-bold text-[#c8f028]">
                {maxMarks === 300 ? `Est. ${liveEstimateLabel}` : `Est. ${liveEstimateLabel}`}
              </span>
              <span className="font-mono-num font-extrabold text-[#c8f028]">
                {clampedMarks}
                <span className="text-xs font-semibold text-slate-400">
                  /{maxMarks}
                </span>
              </span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={maxMarks}
            step={1}
            value={clampedMarks}
            onChange={(e) => {
              setMockMarks(Number(e.target.value));
              setJustSaved(false);
            }}
            className="w-full h-2.5 rounded-full appearance-none cursor-pointer bg-slate-700 accent-[#c8f028]"
            style={{
              background: `linear-gradient(to right, #c8f028 0%, #c8f028 ${(clampedMarks / maxMarks) * 100}%, #334155 ${(clampedMarks / maxMarks) * 100}%, #334155 100%)`,
            }}
          />
        </div>

        {/* NIT | IIT | IIIT + Switcher */}
        <div className="grid grid-cols-3 gap-2.5 pt-2">
          {INSTITUTE_TABS.map((tab) => {
            const active = instituteType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSwitchType(tab.id)}
                className={`rounded-xl border py-2.5 text-sm font-bold transition-colors ${
                  active
                    ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                    : "border-slate-700/80 bg-[#0b0f17] text-slate-200 hover:border-slate-500"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* College Dropdown */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            College
          </label>
          <div className="relative">
            <select
              value={selectedCollege.id}
              onChange={(e) => {
                const nextCol = collegesOfType.find((c) => c.id === e.target.value);
                setCollegeId(e.target.value);
                if (nextCol && !nextCol.branches.some((b) => b.branch === selectedBranch)) {
                  setBranch(nextCol.branches[0].branch);
                }
                setJustSaved(false);
              }}
              className="w-full appearance-none rounded-xl border border-slate-700/80 bg-[#0b0f17] px-4 py-3 pr-10 text-sm font-semibold text-white focus:border-[#c8f028] focus:outline-none"
            >
              {collegesOfType.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c8f028]" />
          </div>
        </div>

        {/* Branch Dropdown */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            Branch
          </label>
          <div className="relative">
            <select
              value={selectedBranch}
              onChange={(e) => {
                setBranch(e.target.value);
                setJustSaved(false);
              }}
              className="w-full appearance-none rounded-xl border border-slate-700/80 bg-[#0b0f17] px-4 py-3 pr-10 text-sm font-semibold text-white focus:border-[#c8f028] focus:outline-none"
            >
              {selectedCollege.branches.map((b) => (
                <option key={b.branch} value={b.branch}>
                  {b.branch}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c8f028]" />
          </div>
        </div>

        {/* Category Pills */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-300">Category</div>
          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setJustSaved(false);
                  }}
                  className={`rounded-xl border py-2 text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? "border-[#c8f028] bg-[#c8f028] text-slate-950"
                      : "border-slate-700/80 bg-[#0b0f17] text-slate-200 hover:border-slate-500"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Count girls' seats + NIT OS/HS quota toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIncludeGirlsSeats((v) => !v);
              setJustSaved(false);
            }}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
              includeGirlsSeats
                ? "border-[#c8f028] bg-[#c8f028]/15 text-[#c8f028]"
                : "border-slate-700 bg-[#0b0f17] text-slate-200 hover:border-slate-500"
            }`}
          >
            {includeGirlsSeats && <Check className="h-3.5 w-3.5" />}
            Count girls’ seats
          </button>

          {instituteType === "NIT" && (
            <div className="inline-flex rounded-full border border-slate-700 bg-[#0b0f17] p-0.5 text-xs font-bold">
              {(["OS", "HS"] as SeatQuota[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setQuota(q);
                    setJustSaved(false);
                  }}
                  className={`rounded-full px-3 py-1.5 transition-colors ${
                    quota === q
                      ? "bg-[#f5c518] text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {q === "OS" ? "Other State" : "Home State"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Save CTA */}
        <button
          type="button"
          onClick={handleSaveToDashboard}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#c8f028] py-3.5 text-sm sm:text-base font-extrabold text-slate-950 hover:brightness-105 transition-all"
        >
          <Check className="h-4 w-4 stroke-[3]" />
          {isHi ? "मेरे डैशबोर्ड पर दिखाएँ" : "Show this on my Dashboard"}
        </button>

        {justSaved && (
          <div className="text-center">
            <span className="inline-block border-b-2 border-[#c8f028] pb-0.5 text-xs sm:text-sm font-semibold text-[#c8f028]">
              {isHi
                ? "सेव हो गया। अब यह आपके डैशबोर्ड पर दिखेगा।"
                : "Saved. It is on your Dashboard now."}
            </span>
          </div>
        )}

        {/* Safe vs Closing vs Stretch Marks Band */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-xl border border-slate-800 bg-black/30 p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {isHi ? "बॉर्डरलाइन" : "Borderline"}
            </div>
            <div className="font-mono-num text-lg font-extrabold text-slate-200 mt-0.5">
              {stretchMarks}
            </div>
            <div className="text-[10px] text-slate-500">Tough shift</div>
          </div>
          <div className="rounded-xl border border-[#f5c518]/40 bg-[#f5c518]/10 p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#f5c518]">
              {isHi ? "क्लोजिंग" : "Closing"}
            </div>
            <div className="font-mono-num text-lg font-extrabold text-[#f5c518] mt-0.5">
              {neededMarks}
            </div>
            <div className="text-[10px] text-slate-400">/{maxMarks} marks</div>
          </div>
          <div className="rounded-xl border border-[#c8f028]/40 bg-[#c8f028]/10 p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#c8f028]">
              {isHi ? "सेफ टार्गेट" : "Safe Target"}
            </div>
            <div className="font-mono-num text-lg font-extrabold text-[#c8f028] mt-0.5">
              {safeMarks}
            </div>
            <div className="text-[10px] text-slate-400">Zero risk</div>
          </div>
        </div>

        {/* Closing Rank 3-Year Trend Footer */}
        <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
              <TrendingUp className="h-3.5 w-3.5 text-[#f5c518]" />
              {isHi ? "JoSAA क्लोजिंग रैंक ट्रेंड" : "JoSAA Round 6 Closing Rank Trend"}
            </span>
            <span className="font-mono-num text-[11px] text-slate-300">
              2024: <strong>{closingRank2024.toLocaleString()}</strong> → 2025:{" "}
              <strong>{closingRank2025.toLocaleString()}</strong> → 2026:{" "}
              <strong className="text-[#f5c518]">{closingRank.toLocaleString()}</strong>
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            {CATEGORY_LABELS[category]}
            {instituteType === "NIT" ? ` · ${quota === "HS" ? "Home State" : "Other State"}` : ""}
            {includeGirlsSeats ? " · Female-only pool" : ""}. Estimate from JEE 2024–2026 ranks & marks.
          </div>
        </div>
      </section>

      {/* Subject-wise Target Split Card */}
      <section className="rounded-3xl border border-slate-800 bg-[#0b1018] p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[#c8f028]" />
            <h3 className="font-display text-base font-extrabold text-white">
              {isHi
                ? `${neededMarks}/${maxMarks} के लिए सब्जेक्ट-वाइज़ टार्गेट`
                : `Subject-wise score split for ${neededMarks}/${maxMarks}`}
            </h3>
          </div>
          <span className="font-mono-num text-[11px] text-slate-400">
            /{subjectSplit.perSubMax} each
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Physics", val: subjectSplit.physics, bar: "bg-sky-400" },
            { label: "Chemistry", val: subjectSplit.chemistry, bar: "bg-emerald-400" },
            { label: "Maths", val: subjectSplit.maths, bar: "bg-amber-400" },
          ].map((s) => {
            const pct = Math.round((s.val / subjectSplit.perSubMax) * 100);
            return (
              <div key={s.label} className="rounded-2xl border border-slate-800 bg-black/30 p-3 space-y-2">
                <div className="text-xs font-semibold text-slate-300">{s.label}</div>
                <div className="font-mono-num text-xl font-extrabold text-white leading-none">
                  {s.val}
                  <span className="text-[11px] font-semibold text-slate-500">
                    /{subjectSplit.perSubMax}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Reachable Seats Right Now */}
      <section className="rounded-3xl border border-slate-800 bg-[#0b1018] p-5 space-y-3">
        <div>
          <h3 className="font-display text-base font-extrabold text-white">
            {reachableSeats.some((r) => r.margin >= 0)
              ? isHi
                ? `${clampedMarks} मार्क्स पर अभी मिलने वाली टॉप सीटें`
                : `Top ${instituteType} seats you clear at ${clampedMarks} marks`
              : isHi
              ? `सबसे नज़दीकी ${instituteType} सीटें`
              : `Closest ${instituteType} seats from ${clampedMarks} marks`}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {isHi
              ? "किसी भी सीट पर टैप करके उसे अपना टार्गेट बनाएँ।"
              : "Tap any option to inspect its exact gap and rank trend."}
          </p>
        </div>

        <div className="space-y-2">
          {reachableSeats.map((seat) => {
            const cleared = seat.margin >= 0;
            return (
              <button
                key={`${seat.college.id}-${seat.branch}`}
                type="button"
                onClick={() => {
                  setCollegeId(seat.college.id);
                  setBranch(seat.branch);
                  setJustSaved(false);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-black/30 px-4 py-3 text-left transition-colors hover:border-[#f5c518]/50"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">
                    {seat.college.name}{" "}
                    <span className="text-[#f5c518]">· {seat.branch}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 font-mono-num">
                    Needs ~{seat.neededMarks}/{seat.college.maxMarks} · Rank{" "}
                    {seat.closingRank.toLocaleString()} · ₹
                    {seat.college.medianLpa.toFixed(1)} LPA
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 font-mono-num text-[11px] font-extrabold ${
                    cleared
                      ? "bg-[#c8f028]/15 text-[#c8f028] border border-[#c8f028]/40"
                      : "bg-[#f5c518]/15 text-[#f5c518] border border-[#f5c518]/40"
                  }`}
                >
                  {cleared ? `+${seat.margin}` : `${seat.margin}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Action Shortcuts to Close the Gap */}
      {onNavigate && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { route: "test-series" as RouteId, label: isHi ? "मॉक टेस्ट दें" : "Take a Hard Mock" },
            { route: "pyq-papers" as RouteId, label: isHi ? "PYQ पेपर्स खोलें" : "Practice PYQ Papers" },
            { route: "mock-game-review" as RouteId, label: isHi ? "गेम रिव्यू देखें" : "Mock Game Review" },
          ].map((btn) => (
            <button
              key={btn.route}
              type="button"
              onClick={() => onNavigate(btn.route)}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-700 bg-[#0b1018] px-4 py-3 text-xs font-bold text-slate-200 transition-colors hover:border-[#c8f028]/60 hover:text-[#c8f028]"
            >
              <span>{btn.label}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
