"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSessionStore, TOTAL_QUESTIONS, TOTAL_HINTS_EMBEDDED } from "@/store/session-store";
import { sendTelemetry as sendTelemetryPayload, retryQueuedPayloads, TelemetryPayload } from "@/lib/telemetry";

import { FinalAssessment } from "@/components/FinalAssessment";
import { LearningSession } from "@/components/LearningSession";
import { ReviewBeforeFinal } from "@/components/ReviewBeforeFinal";
import { AppLogo } from "@/components/AppLogo";

export function SessionClient({ sessionIdParam }: { sessionIdParam: string }) {
  const router = useRouter();
  const [sessionStartTime] = useState(Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const {
    sessionId,
    studentId,
    studentName,
    sessionStatus,
    sessionStage,
    currentConcept,
    isSessionCompleted,
    hasCompletedIntro,
    exitSession,
    retryCount,
    totalQuestionsAttempted,
    totalCorrectAnswers,
    totalWrongAnswers,
    totalHintsUsed,
    totalTimeSpentSeconds,
    topicCompletionRatio,
  } = useSessionStore();

  useEffect(() => {
    if (!studentId || !sessionId) {
      router.push("/start");
      return;
    }
    if (!hasCompletedIntro) {
      router.push(`/intro/${sessionIdParam}`);
    }
  }, [studentId, sessionId, hasCompletedIntro, router, sessionIdParam]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isSessionCompleted && studentId) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isSessionCompleted, studentId]);

  useEffect(() => {
    retryQueuedPayloads();
  }, []);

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

  useEffect(() => {
    if (isSessionCompleted && !isSubmitting && studentId && sessionStatus === "completed") {
      setIsSubmitting(true);
      sendTelemetryPayload(buildPayload("completed"));
    }
  }, [isSessionCompleted, studentId, sessionStatus, isSubmitting]);

  if (sessionStage === "review_before_final") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
        <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur-md flex items-center justify-between px-6 shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-slate-200 bg-amber-50 p-1">
              <AppLogo className="w-8 h-8" />
            </div>
            <span className="font-semibold text-slate-800">Review before final quiz</span>
          </div>
          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            className="text-sm px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors font-medium"
          >
            Exit Session
          </button>
        </header>
        <ReviewBeforeFinal />
        {showExitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-xl">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Exit session?</h3>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                Your progress will be saved; we’ll record this as{" "}
                <span className="text-amber-700 font-medium">exited midway</span>.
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
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors"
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

  if (sessionStage === "final_assessment") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
        <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur-md flex items-center justify-between px-6 shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-slate-200 bg-teal-50 p-1">
              <AppLogo className="w-8 h-8" />
            </div>
            <span className="font-semibold text-slate-800">Final assessment</span>
          </div>
          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            className="text-sm px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors font-medium"
          >
            Exit Session
          </button>
        </header>
        <FinalAssessment />
        {showExitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-xl">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Exit session?</h3>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                Your progress will be saved; we’ll record this as{" "}
                <span className="text-amber-700 font-medium">exited midway</span>.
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
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors"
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

  if (isSessionCompleted && sessionStage === "chapter_complete") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 max-w-md w-full text-center shadow-lg">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold">
            ✓
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Chapter complete!</h2>
          <p className="text-slate-600 mb-2">
            You finished all modules and the final assessment for{" "}
            <span className="text-slate-900 font-medium">Visualising Solid Shapes</span>.
          </p>
          <p className="text-slate-500 text-sm mb-6">Great job sticking with Geo the Guide through the whole journey.</p>
          <div className="grid grid-cols-2 gap-4 mb-8 text-left">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-slate-500 text-sm mb-1">Correct</div>
              <div className="text-xl text-slate-900 font-semibold">{totalCorrectAnswers}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-slate-500 text-sm mb-1">Attempted</div>
              <div className="text-xl text-slate-900 font-semibold">{totalQuestionsAttempted}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push("/welcome")}
            className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium transition-colors shadow-sm"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  if (!currentConcept) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  return <LearningSession key={currentConcept} />;
}
