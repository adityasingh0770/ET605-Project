"use client";

import { BookOpen, Clapperboard, ImageIcon, Route } from "lucide-react";
import { motion } from "framer-motion";
import type { ConceptId } from "@/lib/models/domain";
import { domainModel } from "@/lib/models/domain";
import { theoryByConcept } from "@/lib/theory";

const listVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { type: "spring" as const, stiffness: 380, damping: 28 } },
};

function GifSlot({ topicLabel, gifUrl }: { topicLabel: string; gifUrl?: string }) {
  if (gifUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={gifUrl}
        alt={topicLabel}
        className="w-full max-h-56 rounded-xl object-contain border border-slate-200 bg-white"
      />
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-100/80 py-14 px-4 text-center shadow-sm">
      <Clapperboard className="h-8 w-8 text-slate-400" aria-hidden />
      <p className="text-sm font-semibold text-slate-600">GIF placeholder</p>
      <p className="text-xs text-slate-500 max-w-xs">{topicLabel}</p>
      <p className="text-[11px] text-slate-400">Drop your .gif or video clip here later (set `gifUrl` in theory data)</p>
    </div>
  );
}

export function ModuleTheory({
  conceptId,
  learnerName,
  onStartPractice,
}: {
  conceptId: ConceptId;
  learnerName: string;
  onStartPractice: () => void;
}) {
  const meta = domainModel[conceptId];
  const lesson = theoryByConcept[conceptId];
  const who = learnerName.trim() || "there";

  return (
    <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-6 md:p-10 bg-slate-50 overflow-y-auto">
      <motion.div
        className="w-full max-w-2xl bg-white border border-slate-200/80 rounded-3xl p-8 md:p-10 shadow-md"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-teal-50/60 px-5 py-4 mb-8 flex items-start gap-3 shadow-sm">
          <Route className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Your lesson path</p>
            <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
              {who}, here’s a quick, visual tour of <span className="font-semibold text-slate-900">{meta.name}</span>.
              Read the steps and figures, then jump into practice — you’ll get several tries on each question.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-violet-100 flex items-center justify-center border border-violet-200/80 shadow-sm">
            <BookOpen className="w-6 h-6 text-violet-600" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500 font-bold">Read first</p>
            <h2 className="text-2xl font-bold text-slate-900">{meta.name}</h2>
          </div>
        </div>

        <p className="text-slate-600 mb-8 leading-relaxed">{meta.description}</p>

        <div className="space-y-8 mb-10">
          <h3 className="text-lg font-bold text-violet-800 border-b border-slate-100 pb-2">{lesson.focusTitle}</h3>

          {lesson.blocks.map((block, i) => {
            if (block.type === "paragraph") {
              return (
                <p key={i} className="text-slate-700 text-sm leading-relaxed">
                  {block.text}
                </p>
              );
            }
            if (block.type === "bullets") {
              return (
                <motion.ul
                  key={i}
                  className="space-y-3 text-slate-700 text-sm leading-relaxed"
                  variants={listVariants}
                  initial="hidden"
                  animate="show"
                >
                  {block.items.map((b, j) => (
                    <motion.li key={j} variants={itemVariants} className="flex gap-3">
                      <span className="text-teal-600 font-bold text-xs mt-0.5 shrink-0 w-6">{j + 1}.</span>
                      <span>{b}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              );
            }
            if (block.type === "gif") {
              return (
                <motion.div
                  key={i}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 shadow-sm overflow-hidden"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden />
                    {block.gifUrl ? "Figure" : "Media slot"}
                  </p>
                  <GifSlot topicLabel={block.topicLabel} gifUrl={block.gifUrl} />
                </motion.div>
              );
            }
            return null;
          })}

          <div className="rounded-2xl bg-teal-50 border border-teal-100 px-5 py-4 text-sm text-teal-950 shadow-sm">
            <span className="font-bold text-teal-800">Coach tip: </span>
            {lesson.tip}
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onStartPractice}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-teal-600 hover:from-violet-500 hover:to-teal-500 text-white font-bold text-lg shadow-md shadow-violet-200/50 transition-all"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {who}, I’m ready — start practice
        </motion.button>
      </motion.div>
    </div>
  );
}
