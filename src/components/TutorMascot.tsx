"use client";

import { motion } from "framer-motion";

type Mood = "welcome" | "think" | "celebrate" | "gentle";

const moodStyles: Record<Mood, string> = {
  welcome: "from-violet-50 to-teal-50 border-violet-200/90 bg-white",
  think: "from-amber-50 to-orange-50/80 border-amber-200 bg-white",
  celebrate: "from-emerald-50 to-teal-50 border-emerald-200 bg-white",
  gentle: "from-slate-50 to-slate-100/90 border-slate-200 bg-white",
};

export function TutorMascot({
  message,
  mood = "welcome",
  className = "",
}: {
  message: string;
  mood?: Mood;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <motion.div
        className="shrink-0 relative"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-600 shadow-lg shadow-indigo-500/30 flex items-center justify-center border border-white/10">
          {/* Friendly owl-like mascot (original, not Duo) */}
          <svg viewBox="0 0 64 64" className="w-10 h-10 text-white" aria-hidden>
            <ellipse cx="32" cy="38" rx="22" ry="18" fill="currentColor" opacity="0.95" />
            <circle cx="22" cy="28" r="10" fill="currentColor" />
            <circle cx="42" cy="28" r="10" fill="currentColor" />
            <circle cx="22" cy="28" r="4" fill="#1e1b4b" />
            <circle cx="42" cy="28" r="4" fill="#1e1b4b" />
            <polygon points="32,18 26,26 38,26" fill="#fbbf24" />
            <ellipse cx="32" cy="44" rx="6" ry="3" fill="#fde68a" opacity="0.9" />
          </svg>
        </div>
      </motion.div>
      <div
        className={`flex-1 rounded-2xl border px-4 py-3 text-sm leading-relaxed bg-gradient-to-br text-slate-800 shadow-sm ${moodStyles[mood]}`}
      >
        <p className="text-[11px] uppercase tracking-wider text-violet-600/90 mb-1 font-semibold">Geo the Guide</p>
        <p className="text-slate-800">{message}</p>
      </div>
    </div>
  );
}
