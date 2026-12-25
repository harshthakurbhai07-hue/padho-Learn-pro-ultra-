import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  DoorOpen,
  Handshake,
  Hourglass,
  Link2,
  MessageCircle,
  Play,
  Share2,
  ShieldCheck,
  Timer,
} from "lucide-react";
import type { RouteId, Subject } from "../types";

interface OneVOnePactViewProps {
  studentName: string;
  isHi?: boolean;
  onNavigate: (route: RouteId) => void;
  onCompletePact?: (subject: Subject, seconds: number) => void;
}

type PactPhase = "setup" | "waiting" | "running" | "broken" | "completed";
type PactSubject = "Physics" | "Chemistry" | "Maths";

function makeRoomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function formatMMSS(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export const OneVOnePactView: React.FC<OneVOnePactViewProps> = ({
  studentName,
  isHi = false,
  onNavigate,
  onCompletePact,
}) => {
  const initialQuery = useMemo(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const pact = sp.get("pact");
      const dur = Number(sp.get("dur"));
      const sub = sp.get("sub") as PactSubject | null;
      return {
        code: pact || "",
        duration: dur === 90 ? 90 : 60,
        subject:
          sub === "Physics" || sub === "Chemistry" || sub === "Maths"
            ? sub
            : "Physics",
      };
    } catch {
      return { code: "", duration: 60 as 60 | 90, subject: "Physics" as PactSubject };
    }
  }, []);

  const [phase, setPhase] = useState<PactPhase>(
    initialQuery.code ? "waiting" : "setup"
  );
  const [durationMin, setDurationMin] = useState<60 | 90>(
    initialQuery.duration === 90 ? 90 : 60
  );
  const [subject, setSubject] = useState<PactSubject>(initialQuery.subject);
  const [roomCode, setRoomCode] = useState<string>(initialQuery.code);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState("");

  // Active silent timer state with 30-second away detection
  const totalSec = durationMin * 60;
  const [remainingSec, setRemainingSec] = useState(totalSec);
  const [awayWarnSec, setAwayWarnSec] = useState<number | null>(null);
  const hiddenAtRef = useRef<number | null>(null);
  const endAtRef = useRef<number | null>(null);
  const completedAwardedRef = useRef(false);

  const shareUrl = useMemo(() => {
    const code = roomCode || "PACT";
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("pact", code);
      url.searchParams.set("dur", String(durationMin));
      url.searchParams.set("sub", subject);
      return url.toString();
    } catch {
      return `https://padho-prooooo.vercel.app/?pact=${code}&dur=${durationMin}&sub=${subject}`;
    }
  }, [roomCode, durationMin, subject]);

  const whatsappHref = useMemo(() => {
    const text = `Join my ${durationMin}-min 1v1 Silent Study Pact (${subject}) on padho Learn Pro! One clock, no excuses. If either leaves for 30s, it breaks for both.\n${shareUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [durationMin, subject, shareUrl]);

  const handleMakePact = () => {
    const code = makeRoomCode();
    setRoomCode(code);
    setCopied(false);
    setShareNote("");
    setPhase("waiting");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setShareNote(isHi ? "लिंक कॉपी हो गया!" : "Invite link copied!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareNote(shareUrl);
    }
  };

  const handleMoreApps = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `1v1 Silent Study Pact (${durationMin} min)`,
          text: `Study ${subject} with me for ${durationMin} min on padho Learn Pro. One clock, no excuses.`,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled or unavailable -> fallback to copy
      }
    }
    await handleCopyLink();
  };

  const handleStartClock = () => {
    completedAwardedRef.current = false;
    hiddenAtRef.current = null;
    setAwayWarnSec(null);
    const dur = durationMin * 60;
    endAtRef.current = Date.now() + dur * 1000;
    setRemainingSec(dur);
    setPhase("running");
  };

  const handleCancel = () => {
    endAtRef.current = null;
    hiddenAtRef.current = null;
    setAwayWarnSec(null);
    setRoomCode("");
    setPhase("setup");
  };

  // Running countdown + strict 30s page-leave detection
  useEffect(() => {
    if (phase !== "running") return;

    const tick = () => {
      if (!endAtRef.current) return;
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0 && !completedAwardedRef.current) {
        completedAwardedRef.current = true;
        setPhase("completed");
        onCompletePact?.(subject, durationMin * 60);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current) {
        const awaySec = Math.floor((Date.now() - hiddenAtRef.current) / 1000);
        hiddenAtRef.current = null;
        if (awaySec > 30) {
          endAtRef.current = null;
          setAwayWarnSec(awaySec);
          setPhase("broken");
        } else if (awaySec > 2) {
          setAwayWarnSec(awaySec);
          window.setTimeout(() => setAwayWarnSec(null), 4000);
        }
      }
    };

    const interval = window.setInterval(tick, 500);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [phase, durationMin, subject, onCompletePact]);

  const initialLetter = (studentName || "Y").slice(0, 1).toUpperCase();
  const progressRatio =
    phase === "running"
      ? Math.max(0, Math.min(1, 1 - remainingSec / Math.max(1, totalSec)))
      : 0;
  const ringRadius = 74;
  const halfCircumference = Math.PI * ringRadius;
  const strokeDash = phase === "running" ? halfCircumference * progressRatio : halfCircumference;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6 pb-24">
      {/* Main Hero / Active Card */}
      <section className="rounded-3xl border border-slate-800/90 bg-gradient-to-b from-[#0b1526] via-[#0b111d] to-[#0a0f18] p-6 sm:p-8 text-center space-y-6 shadow-xl">
        {/* Split Lime / Sky Ring Graphic */}
        <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
          <svg viewBox="0 0 180 180" className="h-44 w-44">
            {/* Base track */}
            <circle
              cx="90"
              cy="90"
              r={ringRadius}
              fill="none"
              stroke={phase === "waiting" ? "#1e293b" : "rgba(51,65,85,0.45)"}
              strokeWidth="9"
              strokeDasharray={phase === "waiting" ? "4 5" : undefined}
            />
            {phase !== "waiting" && (
              <>
                {/* Left half (Your lime arc) */}
                <path
                  d={`M 90 ${90 + ringRadius} A ${ringRadius} ${ringRadius} 0 0 1 90 ${90 - ringRadius}`}
                  fill="none"
                  stroke={phase === "broken" ? "#f43f5e" : "#c8f028"}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${halfCircumference} ${halfCircumference}`}
                  strokeDashoffset={
                    phase === "running"
                      ? halfCircumference - strokeDash
                      : 0
                  }
                />
                {/* Right half (Friend sky arc) */}
                <path
                  d={`M 90 ${90 - ringRadius} A ${ringRadius} ${ringRadius} 0 0 1 90 ${90 + ringRadius}`}
                  fill="none"
                  stroke={phase === "broken" ? "#fb7185" : "#38bdf8"}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${halfCircumference} ${halfCircumference}`}
                  strokeDashoffset={
                    phase === "running"
                      ? halfCircumference - strokeDash
                      : 0
                  }
                />
              </>
            )}
            {/* Top & bottom node dots */}
            <circle cx="90" cy={90 - ringRadius} r="7" fill="#0b1019" stroke="#94a3b8" strokeWidth="2.5" />
            <circle cx="90" cy={90 + ringRadius} r="7" fill="#0b1019" stroke="#94a3b8" strokeWidth="2.5" />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {phase === "running" ? (
              <>
                <span className="font-mono-num text-3xl font-extrabold text-white">
                  {formatMMSS(remainingSec)}
                </span>
                <span className="text-xs font-semibold text-[#c8f028] mt-1">
                  {subject} · Silent
                </span>
              </>
            ) : phase === "completed" ? (
              <>
                <CheckCircle2 className="h-10 w-10 text-[#c8f028]" />
                <span className="text-xs font-bold text-[#c8f028] mt-1">
                  Ring closed!
                </span>
              </>
            ) : phase === "broken" ? (
              <>
                <AlertTriangle className="h-10 w-10 text-rose-400" />
                <span className="text-xs font-bold text-rose-300 mt-1">
                  Pact broken
                </span>
              </>
            ) : (
              <>
                <span className="font-mono-num text-4xl font-extrabold text-white leading-none">
                  {durationMin}
                </span>
                <span className="text-sm text-slate-400 mt-1">min</span>
              </>
            )}
          </div>
        </div>

        {/* SETUP PHASE */}
        {phase === "setup" && (
          <div className="space-y-5 text-left">
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-widest text-[#c8f028]">
                1V1 Silent Study Pact
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-white">
                {isHi ? (
                  <>
                    दोस्त के साथ पढ़ें।{" "}
                    <span className="text-[#c8f028]">एक घड़ी, कोई बहाना नहीं।</span>
                  </>
                ) : (
                  <>
                    Study with a friend.{" "}
                    <span className="text-[#c8f028]">One clock, no excuses.</span>
                  </>
                )}
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                {isHi
                  ? "दोनों एक ही सेकंड पर शुरू करें। अगर कोई भी 30 सेकंड से ज़्यादा पेज से बाहर गया, तो दोनों का पैक्ट टूट जाएगा।"
                  : "You both start at the same second. If one of you leaves for 30 seconds, the pact breaks for both."}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-200">How long?</div>
              <div className="grid grid-cols-2 gap-3">
                {([60, 90] as const).map((min) => {
                  const active = durationMin === min;
                  return (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDurationMin(min)}
                      className={`rounded-2xl border py-3.5 text-base font-extrabold transition-colors ${
                        active
                          ? "border-[#c8f028] bg-[#1a240e] text-[#c8f028]"
                          : "border-slate-700/80 bg-[#0d1726] text-slate-200 hover:border-slate-500"
                      }`}
                    >
                      {min} min
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleMakePact}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#c8f028] py-4 text-base font-extrabold text-slate-950 shadow-[0_0_24px_rgba(200,240,40,0.3)] hover:brightness-105 transition-all"
            >
              <Handshake className="h-5 w-5" />
              {isHi ? "पैक्ट बनाएँ (Make the pact)" : "Make the pact"}
            </button>

            <div className="text-xs text-slate-500">
              Free. You get a shareable link for one friend.
            </div>
          </div>
        )}

        {/* WAITING / INVITE PHASE */}
        {phase === "waiting" && (
          <div className="space-y-5">
            {/* Two Avatars */}
            <div className="flex items-start justify-center gap-12 pt-1">
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#c8f028] text-xl font-extrabold text-slate-950 shadow-lg">
                  {initialLetter}
                </div>
                <div className="text-sm font-bold text-white">You</div>
                <div className="text-xs text-slate-400">here</div>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-slate-600 bg-slate-900/60 text-xl font-bold text-slate-500">
                  ?
                </div>
                <div className="text-sm font-bold text-slate-400">...</div>
                <div className="text-xs text-slate-500">#{roomCode}</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-lg font-extrabold text-white">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8ba818] animate-pulse" />
              Waiting for your friend...
            </div>

            <div className="space-y-3 text-left">
              <div className="text-base font-bold text-white">
                Now send it to one friend
              </div>

              {/* Send on WhatsApp anchor (never window.open) */}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#22c55e] py-3.5 text-sm sm:text-base font-extrabold text-slate-950 hover:brightness-105 transition-all"
              >
                <MessageCircle className="h-5 w-5" />
                Send on WhatsApp
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-[#0d1420] py-3 text-xs sm:text-sm font-bold text-slate-100 hover:border-[#c8f028]"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-[#c8f028]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? "Copied!" : "Copy link"}
                </button>
                <button
                  type="button"
                  onClick={handleMoreApps}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-[#0d1420] py-3 text-xs sm:text-sm font-bold text-slate-100 hover:border-[#c8f028]"
                >
                  <Share2 className="h-4 w-4" />
                  More apps
                </button>
              </div>

              {shareNote && (
                <div className="rounded-xl border border-[#c8f028]/40 bg-[#c8f028]/10 px-3 py-2 text-xs text-[#c8f028] break-all">
                  {shareNote}
                </div>
              )}

              <p className="text-xs text-slate-400 leading-relaxed">
                Then come back and keep this page open. Tap{" "}
                <strong className="text-white">Start Pact Clock</strong> together
                on call/WhatsApp so both timers count down at the same second.
              </p>

              {/* Subject selector pills */}
              <div className="space-y-2 pt-1">
                <div className="text-sm font-bold text-white">
                  What will you study?
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "Physics", dot: "bg-sky-400" },
                      { id: "Chemistry", dot: "bg-rose-400" },
                      { id: "Maths", dot: "bg-emerald-400" },
                    ] as const
                  ).map((sub) => {
                    const active = subject === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSubject(sub.id)}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                          active
                            ? "border-[#c8f028] bg-[#1b240e] text-[#c8f028]"
                            : "border-slate-700 bg-[#0d1420] text-slate-200 hover:border-slate-500"
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full ${sub.dot}`} />
                        {sub.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Rules */}
              <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#c8f028] mt-0.5" />
                  <span>One clock. Start together at the same second.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#c8f028] mt-0.5" />
                  <span>No chat, no camera. Only pure focused studying.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#c8f028] mt-0.5" />
                  <span>Leave the page for over 30 seconds, and the pact breaks.</span>
                </li>
              </ul>

              {/* Start clock & Cancel */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="text-sm font-semibold text-slate-400 hover:text-white px-2 py-2"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleStartClock}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#c8f028] px-6 py-3 text-sm font-extrabold text-slate-950 hover:brightness-105"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start Pact Clock
                </button>
              </div>
            </div>
          </div>
        )}

        {/* RUNNING PHASE */}
        {phase === "running" && (
          <div className="space-y-4">
            <div className="text-sm font-semibold text-slate-300">
              Keep this page open. Leaving for more than 30 seconds breaks your pact.
            </div>
            {awayWarnSec !== null && (
              <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200">
                You were away for {awayWarnSec}s — stay under 30s to keep the pact alive!
              </div>
            )}
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold text-slate-300 hover:border-rose-400 hover:text-rose-300"
            >
              End Pact Early
            </button>
          </div>
        )}

        {/* BROKEN / COMPLETED PHASE */}
        {(phase === "broken" || phase === "completed") && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              {phase === "completed"
                ? `Awesome discipline! You closed your ${durationMin}-min ${subject} silent ring.`
                : `You left the page for ${awayWarnSec ?? ">30"} seconds, so the pact broke. Try again!`}
            </p>
            <button
              type="button"
              onClick={() => setPhase("setup")}
              className="rounded-2xl bg-[#c8f028] px-6 py-3 text-sm font-extrabold text-slate-950 hover:brightness-105"
            >
              Make a new pact
            </button>
          </div>
        )}
      </section>

      {/* Three steps, then silence */}
      <section className="space-y-3.5">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
          Three steps, <span className="text-[#c8f028]">then silence</span>
        </h2>

        <div className="space-y-3">
          {[
            {
              icon: Link2,
              title: "1. Send one link",
              desc: "Pick 60 or 90 minutes and send it to one friend.",
            },
            {
              icon: Hourglass,
              title: "2. Start together",
              desc: "When both are on the page, start the clock at the same second.",
            },
            {
              icon: ShieldCheck,
              title: "3. Close the ring",
              desc: "Half of the ring is yours. It closes only if both stay.",
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-[#0d1420]/90 p-4 sm:p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#c8f028]/25 bg-[#1b240e] text-[#c8f028]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="font-display text-lg font-extrabold text-white">
                    {step.title}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-400">
                    {step.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Shortcut Links: Study Hall & Focus Mode */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          onClick={() => onNavigate("global-chat")}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0d1420]/90 p-4 sm:p-5 text-left hover:border-[#c8f028]/50 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <DoorOpen className="h-6 w-6 text-[#c8f028] shrink-0" />
            <div>
              <div className="font-display text-base sm:text-lg font-extrabold text-white">
                Study Hall
              </div>
              <div className="text-xs sm:text-sm text-slate-400">
                Sit down where everyone is studying.
              </div>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate("focus-mode")}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0d1420]/90 p-4 sm:p-5 text-left hover:border-[#c8f028]/50 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <Timer className="h-6 w-6 text-[#c8f028] shrink-0" />
            <div>
              <div className="font-display text-base sm:text-lg font-extrabold text-white">
                Focus Mode
              </div>
              <div className="text-xs sm:text-sm text-slate-400">
                Your own timer, goals and week.
              </div>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 shrink-0" />
        </button>
      </div>
    </div>
  );
};
