"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSessionStore } from "@/store/session-store";
import type { ConceptId } from "@/lib/models/domain";

type Q = {
  id: string;
  conceptId: ConceptId;
  prompt: string;
  options: { label: string; correct: boolean }[];
};

const QUESTIONS: Q[] = [
  {
    id: "q1",
    conceptId: "faces-edges",
    prompt: "Quick warm-up: A cube has ____ vertices.",
    options: [
      { label: "6", correct: false },
      { label: "8", correct: true },
      { label: "10", correct: false },
      { label: "12", correct: false },
    ],
  },
  {
    id: "q2",
    conceptId: "nets",
    prompt: "A cube net must have exactly ____ squares.",
    options: [
      { label: "4", correct: false },
      { label: "5", correct: false },
      { label: "6", correct: true },
      { label: "8", correct: false },
    ],
  },
  {
    id: "q3",
    conceptId: "cross-sections",
    prompt: "If you slice a cylinder horizontally, the cross-section is a ____.",
    options: [
      { label: "Circle", correct: true },
      { label: "Rectangle", correct: false },
      { label: "Triangle", correct: false },
      { label: "Hexagon", correct: false },
    ],
  },
];

export function IntroClient({ sessionIdParam }: { sessionIdParam: string }) {
  const router = useRouter();
  const { studentId, studentName, sessionId, completeIntro, hasCompletedIntro } = useSessionStore();

  const [name, setName] = useState(studentName || "");
  const [answers, setAnswers] = useState<Record<string, number | null>>({
    q1: null,
    q2: null,
    q3: null,
  });

  useEffect(() => {
    if (!studentId || !sessionId || sessionId !== sessionIdParam) {
      router.replace("/");
      return;
    }
    if (hasCompletedIntro) {
      router.replace(`/session/${sessionIdParam}`);
    }
  }, [studentId, sessionId, sessionIdParam, hasCompletedIntro, router]);

  const diagByConcept = useMemo(() => {
    const map: Partial<Record<ConceptId, boolean>> = {};
    for (const q of QUESTIONS) {
      const idx = answers[q.id];
      if (idx === null) continue;
      map[q.conceptId] = q.options[idx]?.correct ?? false;
    }
    return map;
  }, [answers]);

  const allAnswered = QUESTIONS.every((q) => answers[q.id] !== null);
  const friendlyName = (name || studentId || "there").trim();

  if (!studentId || !sessionId || sessionId !== sessionIdParam) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        Redirecting…
      </div>
    );
  }

  if (hasCompletedIntro) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        Opening your session…
      </div>
    );
  }

  const handleStart = () => {
    completeIntro({
      studentName: name.trim() || studentId,
      diagnosticByConcept: diagByConcept,
    });
    router.replace(`/session/${sessionIdParam}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-slate-800">
      <div className="w-full max-w-2xl bg-white border border-slate-200/90 p-8 rounded-2xl shadow-lg shadow-slate-900/5">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Before we begin…</h1>
        <p className="text-slate-600 mb-6">
          Hi <span className="text-slate-900 font-medium">{friendlyName}</span> — I’m your tutor for{" "}
          <span className="text-slate-900 font-medium">Visualising Solid Shapes</span>. Let’s do a quick warm-up so I can adjust
          the practice for you.
        </p>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">What should I call you?</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition-all placeholder:text-slate-400 shadow-sm"
            placeholder="Your name"
          />
        </div>

        <div className="space-y-5">
          {QUESTIONS.map((q, qi) => (
            <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="text-sm text-slate-500 mb-2">
                Warm-up {qi + 1} of {QUESTIONS.length}
              </div>
              <div className="text-slate-900 font-medium mb-4">{q.prompt}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, oi) => {
                  const selected = answers[q.id] === oi;
                  return (
                    <button
                      key={oi}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={[
                        "text-left px-4 py-3 rounded-xl border transition-all shadow-sm",
                        selected
                          ? "bg-violet-50 border-violet-500 text-violet-900"
                          : "bg-white border-slate-200 text-slate-800 hover:border-violet-300",
                      ].join(" ")}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => router.push("/start")}
            className="sm:w-40 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-medium transition-colors border border-slate-200"
          >
            Back
          </button>
          <button
            onClick={handleStart}
            disabled={!allAnswered}
            className="flex-1 py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-colors shadow-sm"
          >
            Start the lesson
          </button>
        </div>
      </div>
    </div>
  );
}
