"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { NetMcqChallenge } from "@/lib/netMcqData";
import { NetMcqOptionGroup } from "@/components/modules/NetMcqVisuals";

export function NetMcqPanel({
  challenge,
  isRemediation,
  onComplete,
  showInlineHint = false,
}: {
  challenge: NetMcqChallenge;
  isRemediation: boolean;
  onComplete: (correct: boolean) => void;
  /** When false, full hints live in the sidebar “Hint section”. */
  showInlineHint?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);

  const handleCheck = () => {
    if (selected === null) return;
    const ok = selected === challenge.correctIndex;
    setResult(ok ? "correct" : "incorrect");
    window.setTimeout(() => {
      setResult(null);
      setSelected(null);
      onComplete(ok);
    }, ok ? 1400 : 2200);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
      <div className="relative w-full flex-1 max-h-[40vh] practice-3d-stage border-b border-slate-200 flex items-center justify-center p-6">
        {isRemediation && (
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm max-w-xs shadow-md">
            Compare each option with how a valid net folds — no overlaps, every face on the outside.
          </div>
        )}
        <div className="text-center max-w-lg">
          <p className="text-violet-800 text-sm font-semibold mb-2">Recognise the net — {challenge.targetLabel}</p>
          {showInlineHint && <p className="text-slate-600 text-xs">{challenge.hint}</p>}
        </div>
      </div>

      <div className="w-full bg-slate-50 p-6 overflow-y-auto border-t border-slate-100">
        <div className="max-w-xl mx-auto">
          <h3 className="text-lg font-bold text-slate-900 mb-4">{challenge.prompt}</h3>

          <NetMcqOptionGroup challenge={challenge} selected={selected} onSelect={setSelected} disabled={result !== null} />

          <AnimatePresence>
            {result === "incorrect" && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 text-center text-rose-700 text-sm"
              >
                Not this one — check how faces connect when folded.
              </motion.p>
            )}
            {result === "correct" && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-center text-teal-700 text-sm font-medium">
                Correct net!
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={handleCheck}
            disabled={selected === null || result !== null}
            className="w-full mt-6 py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl shadow-sm"
          >
            Check answer
          </button>
        </div>
      </div>
    </div>
  );
}
