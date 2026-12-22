"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FINAL_ASSESSMENT_ITEMS } from "@/lib/finalAssessment";
import { useSessionStore } from "@/store/session-store";
import { TutorMascot } from "@/components/TutorMascot";

export function FinalAssessment() {
  const submitFinal = useSessionStore((s) => s.submitFinalAssessmentAnswer);
  const finishFinal = useSessionStore((s) => s.finishFinalAssessment);
  const studentName = useSessionStore((s) => s.studentName);
  const studentId = useSessionStore((s) => s.studentId);

  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  const startRef = useRef(0); // set when each question is shown (effect below)
  const busyRef = useRef(false);

  const q = FINAL_ASSESSMENT_ITEMS[index];
  const total = FINAL_ASSESSMENT_ITEMS.length;
  const who = (studentName || studentId || "there").trim();

  useEffect(() => {
    startRef.current = Date.now();
    setChosenIndex(null);
  }, [index, started]);

  const onChoose = (optionIndex: number) => {
    if (busyRef.current || lastCorrect !== null) return;
    busyRef.current = true;
    const ok = optionIndex === q.correctIndex;
    const timeSpent = Math.max(1, Math.floor((Date.now() - startRef.current) / 1000));
    submitFinal(ok, timeSpent);
    setLastCorrect(ok);
    setChosenIndex(optionIndex);

    window.setTimeout(() => {
      busyRef.current = false;
      setLastCorrect(null);
      setChosenIndex(null);
      if (index + 1 >= total) {
        finishFinal();
      } else {
        setIndex((i) => i + 1);
      }
    }, ok ? 900 : 1600);
  };

  if (!started) {
    return (
      <div className="w-full min-h-[70vh] flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="max-w-lg w-full space-y-6">
          <TutorMascot
            mood="think"
            message={`${who}, you’ve finished all lesson modules. One last step: a mixed quiz covering every topic. Take your time — you’ve got this.`}
          />
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-md">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Final assessment</h2>
            <p className="text-slate-600 text-sm mb-6">
              {total} questions • no hints • combines faces, nets, isometric views, cross sections, and shadows
            </p>
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="w-full py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg shadow-md"
            >
              Begin final assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[70vh] flex flex-col p-6 bg-slate-50">
      <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col">
        <div className="flex items-center justify-between text-sm text-slate-600 mb-4">
          <span>
            Question {index + 1} / {total}
          </span>
          <div className="h-2 flex-1 mx-4 max-w-xs bg-slate-200 rounded-full overflow-hidden border border-slate-200">
            <motion.div
              className="h-full bg-teal-500 rounded-full"
              initial={false}
              animate={{ width: `${((index + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        <TutorMascot
          mood="gentle"
          message="Read the question twice. Eliminate answers that can’t match the solid or the slice direction."
          className="mb-6"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={q.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="rounded-3xl border border-slate-200 bg-white p-8 flex-1 flex flex-col shadow-md"
          >
            <p className="text-slate-900 text-lg font-medium mb-6 leading-relaxed">{q.prompt}</p>
            <div className="grid gap-3 mt-auto">
              {q.options.map((opt, i) => {
                const showCorrect = lastCorrect === true && i === q.correctIndex;
                const showWrong = lastCorrect === false && chosenIndex === i;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={lastCorrect !== null}
                    onClick={() => onChoose(i)}
                    className={`
                      text-left px-5 py-4 rounded-2xl border text-slate-800 transition-all shadow-sm
                      ${
                        showCorrect
                          ? "bg-emerald-50 border-teal-400"
                          : showWrong
                            ? "bg-rose-50 border-rose-300"
                            : "bg-slate-50 border-slate-200 hover:border-violet-400 hover:bg-white"
                      }
                      disabled:cursor-not-allowed
                    `}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {lastCorrect === true && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-teal-700 text-sm mt-4 font-medium"
            >
              Correct!
            </motion.p>
          )}
          {lastCorrect === false && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-amber-800 text-sm mt-4"
            >
              Review the idea — next question coming up.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
