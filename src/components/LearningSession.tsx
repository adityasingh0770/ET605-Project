"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  useSessionStore,
  QUESTIONS_PER_CONCEPT,
  TOTAL_QUESTIONS,
  TOTAL_HINTS_EMBEDDED,
} from "@/store/session-store";
import { sendTelemetry as sendTelemetryPayload, TelemetryPayload } from "@/lib/telemetry";
import { domainModel } from "@/lib/models/domain";
import type { ConceptId } from "@/lib/models/domain";
import { buildPracticeQueue, MAX_WRONG_ATTEMPTS_PER_QUESTION } from "@/lib/practiceBank";

import { ModuleTheory } from "@/components/ModuleTheory";
import { TutorMascot } from "@/components/TutorMascot";
import { HoverHintModal } from "@/components/HoverHintModal";
import { getCurrentQuestionHints } from "@/lib/moduleHints";
import { AppLogo } from "@/components/AppLogo";
import { fireModuleCompleteConfetti, fireStreakConfetti } from "@/lib/confetti";
import { Boxes, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const FacesEdgesVertices = dynamic(
  () => import("@/components/modules/FacesEdgesVertices").then((m) => m.FacesEdgesVertices),
  { ssr: false, loading: () => <div className="p-6 text-slate-500">Loading practice…</div> }
);
const NetFoldingSimulator = dynamic(
  () => import("@/components/modules/NetFoldingSimulator").then((m) => m.NetFoldingSimulator),
  { ssr: false, loading: () => <div className="p-6 text-slate-500">Loading practice…</div> }
);
const IsometricDrawingSandbox = dynamic(
  () => import("@/components/modules/IsometricDrawingSandbox").then((m) => m.IsometricDrawingSandbox),
  { ssr: false, loading: () => <div className="p-6 text-slate-500">Loading practice…</div> }
);
const CrossSectionSimulator = dynamic(
  () => import("@/components/modules/CrossSectionSimulator").then((m) => m.CrossSectionSimulator),
  { ssr: false, loading: () => <div className="p-6 text-slate-500">Loading practice…</div> }
);
const ShadowProjectionLab = dynamic(
  () => import("@/components/modules/ShadowProjectionLab").then((m) => m.ShadowProjectionLab),
  { ssr: false, loading: () => <div className="p-6 text-slate-500">Loading practice…</div> }
);

const HOVER_TIP_STORAGE = "its-3d-interaction-tip-v1";

export function LearningSession() {
  const router = useRouter();
  const [sessionStartTime] = useState(() => Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(() => Date.now());
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [moduleUi, setModuleUi] = useState<"theory" | "practice">("theory");
  const [retryNonce, setRetryNonce] = useState(0);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [showHoverTip, setShowHoverTip] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(true);

  const queueRef = useRef<string[]>([]);
  const wrongStreakRef = useRef(0);
  /** Questions that used all wrong attempts this module — excluded from further module queue until review. */
  const moduleExcludedRef = useRef<string[]>([]);
  /** Consecutive correct answers in normal practice (resets on wrong or concept change). */
  const consecutiveCorrectRef = useRef(0);

  const {
    sessionId,
    studentId,
    studentName,
    currentConcept,
    isRemediationActive,
    masteryState,
    submitAnswer,
    markQuestionSolved,
    completeRemediation,
    advanceToNextConcept,
    exitSession,
    enqueueDeferredReview,
    retryCount,
    totalQuestionsAttempted,
    totalCorrectAnswers,
    totalWrongAnswers,
    totalHintsUsed,
    totalTimeSpentSeconds,
    topicCompletionRatio,
  } = useSessionStore();

  const who = (studentName || studentId || "there").trim();

  useEffect(() => {
    consecutiveCorrectRef.current = 0;
  }, [currentConcept]);

  useEffect(() => {
    if (moduleUi !== "practice" || !currentConcept) return;
    moduleExcludedRef.current = [];
    const solved = useSessionStore.getState().solvedQuestionIds[currentConcept] ?? [];
    const q = buildPracticeQueue(currentConcept, solved, sessionId, moduleExcludedRef.current);
    queueRef.current = q;
    wrongStreakRef.current = 0;
    setRetryNonce(0);
    setActiveQuestionId(q[0] ?? null);
    setQuestionStartTime(Date.now());
  }, [moduleUi, currentConcept, sessionId]);

  useEffect(() => {
    if (moduleUi !== "practice" || !activeQuestionId) return;
    if (typeof window === "undefined") return;
    if (!sessionStorage.getItem(HOVER_TIP_STORAGE)) {
      setShowHoverTip(true);
    }
  }, [moduleUi, activeQuestionId]);

  const dismissHoverTip = useCallback(() => {
    sessionStorage.setItem(HOVER_TIP_STORAGE, "1");
    setShowHoverTip(false);
  }, []);

  const popToNextQuestion = useCallback((finishedId: string) => {
    const nextQueue = queueRef.current.filter((id) => id !== finishedId);
    queueRef.current = nextQueue;
    const next = nextQueue[0];
    if (next) {
      setActiveQuestionId(next);
      setQuestionStartTime(Date.now());
      return;
    }
    const prevSolved = useSessionStore.getState().solvedQuestionIds[currentConcept!] ?? [];
    const solvedForRefill = prevSolved.includes(finishedId) ? prevSolved : [...prevSolved, finishedId];
    const refill = buildPracticeQueue(currentConcept!, solvedForRefill, sessionId, moduleExcludedRef.current).filter(
      (id) => id !== finishedId
    );
    queueRef.current = refill;
    setActiveQuestionId(refill[0] ?? null);
    setQuestionStartTime(Date.now());
  }, [currentConcept, sessionId]);

  const handlePracticeOutcome = useCallback(
    (conceptId: ConceptId, correct: boolean, hintsUsed: number = 0) => {
      const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
      const qid = activeQuestionId;

      if (isRemediationActive) {
        if (!correct) consecutiveCorrectRef.current = 0;
        submitAnswer(conceptId, correct, timeSpent, hintsUsed);
        completeRemediation();
        setTimeout(() => {
          const m = useSessionStore.getState().masteryState[conceptId];
          if (correct && m.correctInModule >= QUESTIONS_PER_CONCEPT) {
            fireModuleCompleteConfetti();
            advanceToNextConcept();
            return;
          }
          setRetryNonce((n) => n + 1);
        }, 10);
        return;
      }

      if (!qid) return;

      if (correct) {
        submitAnswer(conceptId, true, timeSpent, hintsUsed);
        markQuestionSolved(conceptId, qid);
        wrongStreakRef.current = 0;
        consecutiveCorrectRef.current += 1;
        if (consecutiveCorrectRef.current >= 3) {
          fireStreakConfetti();
          consecutiveCorrectRef.current = 0;
        }
        setRetryNonce(0);
        setTimeout(() => {
          const m = useSessionStore.getState().masteryState[conceptId];
          if (m.correctInModule >= QUESTIONS_PER_CONCEPT) {
            fireModuleCompleteConfetti();
            advanceToNextConcept();
            return;
          }
          popToNextQuestion(qid);
        }, 10);
        return;
      }

      consecutiveCorrectRef.current = 0;
      wrongStreakRef.current += 1;
      submitAnswer(conceptId, false, timeSpent, hintsUsed);
      const streak = wrongStreakRef.current;

      if (streak < MAX_WRONG_ATTEMPTS_PER_QUESTION) {
        setRetryNonce((n) => n + 1);
        return;
      }

      moduleExcludedRef.current = [...moduleExcludedRef.current, qid];
      enqueueDeferredReview({
        id: `dr-${qid}-${Date.now()}`,
        conceptId,
        questionId: qid,
      });
      wrongStreakRef.current = 0;
      consecutiveCorrectRef.current = 0;
      setRetryNonce(0);
      setTimeout(() => {
        const m = useSessionStore.getState().masteryState[conceptId];
        if (m.correctInModule >= QUESTIONS_PER_CONCEPT) {
          fireModuleCompleteConfetti();
          advanceToNextConcept();
          return;
        }
        popToNextQuestion(qid);
      }, 10);
    },
    [
      activeQuestionId,
      questionStartTime,
      isRemediationActive,
      submitAnswer,
      completeRemediation,
      markQuestionSolved,
      enqueueDeferredReview,
      advanceToNextConcept,
      popToNextQuestion,
    ]
  );

  const buildPayload = (status: "completed" | "exited_midway"): TelemetryPayload => ({
    student_id: studentId,
    session_id: sessionId,
    chapter_id: "grade7_visualising_solid_shapes",
    timestamp: new Date().toISOString(),
    session_status: status,
    correct_answers: totalCorrectAnswers,
    wrong_answers: totalWrongAnswers,
    questions_attempted: totalQuestionsAttempted,
    total_questions: TOTAL_QUESTIONS,
    retry_count: retryCount,
    hints_used: totalHintsUsed,
    total_hints_embedded: TOTAL_HINTS_EMBEDDED,
    time_spent_seconds: totalTimeSpentSeconds || Math.floor((Date.now() - sessionStartTime) / 1000),
    topic_completion_ratio: topicCompletionRatio,
  });

  const handleExitConfirm = () => {
    exitSession();
    sendTelemetryPayload(buildPayload("exited_midway"));
    setShowExitConfirm(false);
    router.push("/welcome");
  };

  if (!currentConcept) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  const conceptData = domainModel[currentConcept];
  const progress = masteryState[currentConcept].correctInModule;
  const conceptOrder = Object.keys(domainModel) as ConceptId[];
  const stepIndex = conceptOrder.indexOf(currentConcept);

  const mascotMessage =
    moduleUi === "theory"
      ? `${who}, skim the steps below at your own pace — when you tap Start practice you’ll get up to ${MAX_WRONG_ATTEMPTS_PER_QUESTION} tries per question if something’s tricky.`
      : isRemediationActive
        ? `${who}, here’s a closer look — drag the 3D view until every face makes sense before you answer.`
        : `${who}, you’ve got ${progress}/${QUESTIONS_PER_CONCEPT} correct here. Steady and curious beats rushing — you’re doing fine.`;

  const hintLines = getCurrentQuestionHints(currentConcept, activeQuestionId);

  const renderPracticeModule = () => {
    if (!activeQuestionId) {
      return (
        <div className="p-8 text-center text-slate-500">
          Preparing questions… If this stays empty, refresh — the question bank may need a moment.
        </div>
      );
    }

    const key = `${activeQuestionId}-${retryNonce}`;
    const onOutcome = (correct: boolean) => handlePracticeOutcome(currentConcept, correct, 0);

    switch (currentConcept) {
      case "faces-edges":
        return (
          <FacesEdgesVertices
            key={key}
            questionId={activeQuestionId}
            isRemediation={isRemediationActive}
            onComplete={onOutcome}
          />
        );
      case "nets":
        return (
          <NetFoldingSimulator
            key={key}
            questionId={activeQuestionId}
            isRemediation={isRemediationActive}
            onComplete={onOutcome}
          />
        );
      case "isometric":
        return (
          <IsometricDrawingSandbox
            key={key}
            questionId={activeQuestionId}
            isRemediation={isRemediationActive}
            onComplete={onOutcome}
          />
        );
      case "cross-sections":
        return (
          <CrossSectionSimulator
            key={key}
            questionId={activeQuestionId}
            isRemediation={isRemediationActive}
            onComplete={onOutcome}
          />
        );
      case "shadows":
        return (
          <ShadowProjectionLab
            key={key}
            questionId={activeQuestionId}
            isRemediation={isRemediationActive}
            onComplete={onOutcome}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {showHoverTip && <HoverHintModal onDismiss={dismissHoverTip} />}

      <header className="h-auto min-h-16 border-b border-slate-200/90 bg-white/90 backdrop-blur-md flex flex-col gap-3 py-3 px-6 shrink-0 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <AppLogo className="w-9 h-9" />
            </div>
            <div>
              <span className="font-semibold text-slate-800 hidden sm:inline-block">Visualising Solid Shapes</span>
              <p className="text-xs text-slate-500 sm:hidden">Grade 7 · shapes tutor</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <div className="flex items-center gap-2 text-xs sm:text-sm bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-violet-500 shrink-0" />
              <span className="text-slate-500">Hi,</span>
              <span className="font-medium text-slate-800 max-w-[10rem] truncate">{who}</span>
            </div>
            {moduleUi === "practice" && (
              <div className="hidden sm:flex items-center gap-2 text-sm bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-100 shadow-sm">
                <span className="text-teal-800/80">Progress:</span>
                <span className="font-mono font-semibold text-teal-700">
                  {progress}/{QUESTIONS_PER_CONCEPT} correct
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowExitConfirm(true)}
              className="text-sm px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors font-medium shadow-sm"
            >
              Exit Session
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 uppercase tracking-wider font-semibold">Your path</span>
          {["Welcome idea", "Theory", "Practice", "Next topics", "Final quiz"].map((label, i) => {
            const active =
              (i === 0 && moduleUi === "theory") ||
              (i === 1 && moduleUi === "theory") ||
              (i === 2 && moduleUi === "practice") ||
              (i === 3 && stepIndex < conceptOrder.length - 1) ||
              (i === 4 && stepIndex === conceptOrder.length - 1);
            const dim = i > 2 && moduleUi === "theory" && i !== 1;
            return (
              <span
                key={label}
                className={`px-2.5 py-1 rounded-lg border shadow-sm ${
                  active && !dim
                    ? "border-violet-200 bg-violet-50 text-violet-800 font-medium"
                    : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                {i + 1}. {label}
              </span>
            );
          })}
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col md:flex-row relative min-h-0">
        <section className="flex-1 border-r border-slate-200/90 bg-slate-50/80 relative overflow-y-auto min-h-0">
          {moduleUi === "theory" ? (
            <ModuleTheory
              conceptId={currentConcept}
              learnerName={who}
              onStartPractice={() => setModuleUi("practice")}
            />
          ) : (
            renderPracticeModule()
          )}
        </section>

        <aside className="w-full md:w-80 lg:w-96 bg-white flex flex-col border-t md:border-t-0 border-slate-200/90 shrink-0 overflow-y-auto max-h-[50vh] md:max-h-none shadow-[0_-4px_24px_-8px_rgba(15,23,42,0.08)] md:shadow-none">
          <div className="p-4 border-b border-slate-100">
            <TutorMascot mood={moduleUi === "theory" ? "welcome" : isRemediationActive ? "think" : "gentle"} message={mascotMessage} />
          </div>
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-2">{conceptData.name}</h2>
            <p className="text-slate-600 text-sm leading-relaxed">{conceptData.description}</p>
            {moduleUi === "practice" && (
              <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-teal-500 transition-all duration-300 rounded-full"
                  style={{ width: `${Math.min(100, (progress / QUESTIONS_PER_CONCEPT) * 100)}%` }}
                />
              </div>
            )}
          </div>

          <div className="p-6 flex-1 space-y-4">
            {moduleUi === "practice" && (
              <div className="rounded-2xl border border-violet-100 bg-violet-50/40 overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => setHintsOpen((o) => !o)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-violet-900 font-semibold text-sm hover:bg-violet-50 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-violet-600" />
                    Hint section
                  </span>
                  {hintsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <AnimatePresence initial={false}>
                  {hintsOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-violet-100"
                    >
                      <ol className="px-4 py-3 space-y-2.5 text-sm text-slate-700 list-decimal list-outside ml-5 mr-2 leading-relaxed">
                        {hintLines.map((line, i) => (
                          <li key={i} className="pl-1">
                            {line}
                          </li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {moduleUi === "practice" && isRemediationActive && (
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl space-y-2 shadow-sm">
                <h3 className="text-amber-900 font-semibold mb-1">Remedial step</h3>
                <p className="text-amber-950/80 text-sm leading-relaxed">
                  {who}, this one’s a stretch — spin the solid slowly and match each part to the words in the prompt before you lock in an answer.
                </p>
              </div>
            )}
          </div>
        </aside>
      </main>

      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-xl shadow-slate-900/10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Exit session?</h3>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              {who}, your progress is saved; we’ll record this as{" "}
              <span className="text-amber-700 font-medium">exited midway</span>. Leave anyway?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-medium transition-colors border border-slate-200"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={handleExitConfirm}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors shadow-sm"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
