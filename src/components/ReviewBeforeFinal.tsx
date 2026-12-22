"use client";

import { useCallback, useEffect, useRef } from "react";
import { useSessionStore } from "@/store/session-store";
import { TutorMascot } from "@/components/TutorMascot";
import { FacesEdgesVertices } from "@/components/modules/FacesEdgesVertices";
import { NetFoldingSimulator } from "@/components/modules/NetFoldingSimulator";
import { IsometricDrawingSandbox } from "@/components/modules/IsometricDrawingSandbox";
import { CrossSectionSimulator } from "@/components/modules/CrossSectionSimulator";
import { ShadowProjectionLab } from "@/components/modules/ShadowProjectionLab";
import type { ConceptId } from "@/lib/models/domain";

export function ReviewBeforeFinal() {
  const queue = useSessionStore((s) => s.deferredReviewQueue);
  const shiftDeferredReview = useSessionStore((s) => s.shiftDeferredReview);
  const submitAnswer = useSessionStore((s) => s.submitAnswer);
  const studentName = useSessionStore((s) => s.studentName);
  const studentId = useSessionStore((s) => s.studentId);
  const sessionStage = useSessionStore((s) => s.sessionStage);

  const startRef = useRef(0); // set when each item is shown (effect below)

  const item = queue[0];
  const who = (studentName || studentId || "there").trim();

  useEffect(() => {
    startRef.current = Date.now();
  }, [item?.id]);

  const onDone = useCallback(
    (correct: boolean) => {
      if (!item) return;
      const timeSpent = Math.max(0, Math.floor((Date.now() - startRef.current) / 1000));
      submitAnswer(item.conceptId, correct, timeSpent, 0);
      shiftDeferredReview();
    },
    [item, submitAnswer, shiftDeferredReview]
  );

  const renderModule = () => {
    if (!item) return null;
    const key = `review-${item.id}`;
    const qid = item.questionId;
    switch (item.conceptId) {
      case "faces-edges":
        return <FacesEdgesVertices key={key} questionId={qid} isRemediation onComplete={onDone} />;
      case "nets":
        return <NetFoldingSimulator key={key} questionId={qid} isRemediation onComplete={onDone} />;
      case "isometric":
        return <IsometricDrawingSandbox key={key} questionId={qid} isRemediation onComplete={onDone} />;
      case "cross-sections":
        return <CrossSectionSimulator key={key} questionId={qid} isRemediation onComplete={onDone} />;
      case "shadows":
        return <ShadowProjectionLab key={key} questionId={qid} isRemediation onComplete={onDone} />;
      default:
        return null;
    }
  };

  if (sessionStage === "review_before_final" && queue.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-600 bg-slate-50">
        Preparing final assessment…
      </div>
    );
  }

  if (!item) {
    return null;
  }

  const label: Record<ConceptId, string> = {
    "faces-edges": "Faces, edges & vertices",
    nets: "Nets of solids",
    isometric: "Isometric views",
    "cross-sections": "Cross sections",
    shadows: "Shadows & projections",
  };

  return (
    <div className="w-full min-h-[70vh] flex flex-col bg-slate-50">
      <div className="p-4 border-b border-slate-200 bg-white">
        <TutorMascot
          mood="gentle"
          message={`${who}, here’s a second look at a question that was tricky earlier. Take your time — then we’ll move to the final quiz.`}
        />
      </div>
      <div className="px-4 py-2 text-center text-sm text-slate-600 bg-slate-50 border-b border-slate-100">
        Review {queue.length} item{queue.length !== 1 ? "s" : ""} before the final assessment ·{" "}
        <span className="text-violet-700 font-medium">{label[item.conceptId]}</span>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden bg-white">{renderModule()}</div>
    </div>
  );
}
