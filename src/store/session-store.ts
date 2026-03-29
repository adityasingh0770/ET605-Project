import { create } from 'zustand';
import { ConceptId, domainModel } from '@/lib/models/domain';
import { DEFAULT_BKT_PARAMS, updateMastery } from '@/lib/models/bkt';
import { FINAL_ASSESSMENT_COUNT } from '@/lib/finalAssessment';

export interface DeferredReviewItem {
  id: string;
  conceptId: ConceptId;
  /** Stable practice item id (e.g. fev-2, net-mcq-cone_1). */
  questionId: string;
}

/** Practice items required per module (Duolingo-style lesson length). */
export const QUESTIONS_PER_CONCEPT = 5;
export const HINTS_PER_CONCEPT = 2;
const CONCEPT_COUNT = Object.keys(domainModel).length;

/** Total graded items for Merge Team: all module practice + final exam. */
export const TOTAL_QUESTIONS = QUESTIONS_PER_CONCEPT * CONCEPT_COUNT + FINAL_ASSESSMENT_COUNT;
export const TOTAL_HINTS_EMBEDDED = HINTS_PER_CONCEPT * CONCEPT_COUNT + 5;

export type SessionStage = 'learning' | 'review_before_final' | 'final_assessment' | 'chapter_complete';

export interface ConceptMastery {
  pL: number;
  attempts: number;
  hintsUsed: number;
  timeSpentSeconds: number;
  /** Correct practice items completed in this module (advances after QUESTIONS_PER_CONCEPT). */
  correctInModule: number;
}

export type SessionStatus = 'in_progress' | 'completed' | 'exited_midway';

export interface TutoringSessionState {
  sessionId: string;
  studentId: string;
  studentName: string;
  startTime: number;
  sessionStatus: SessionStatus;
  hasCompletedIntro: boolean;
  sessionStage: SessionStage;

  totalQuestionsAttempted: number | null;
  totalCorrectAnswers: number | null;
  totalWrongAnswers: number | null;
  totalHintsUsed: number | null;
  totalTimeSpentSeconds: number | null;
  topicCompletionRatio: number | null;
  retryCount: number | null;

  masteryState: Record<ConceptId, ConceptMastery>;

  currentConcept: ConceptId | null;
  isRemediationActive: boolean;
  isSessionCompleted: boolean;
  /** Items to revisit after modules, before the final assessment (e.g. skipped after many wrong attempts). */
  deferredReviewQueue: DeferredReviewItem[];

  /** Question ids answered correctly at least once this session (not shown again in modules). */
  solvedQuestionIds: Record<ConceptId, string[]>;

  initializeSession: (args: { studentId: string; sessionId?: string; studentName?: string }) => void;
  completeIntro: (args: { studentName: string; diagnosticByConcept?: Partial<Record<ConceptId, boolean>> }) => void;
  submitAnswer: (conceptId: ConceptId, isCorrect: boolean, timeSpent: number, hintsUsed: number) => void;
  submitFinalAssessmentAnswer: (isCorrect: boolean, timeSpent: number) => void;
  launchRemediation: () => void;
  completeRemediation: () => void;
  completeSession: () => void;
  exitSession: () => void;
  advanceToNextConcept: () => void;
  finishFinalAssessment: () => void;
  enqueueDeferredReview: (item: DeferredReviewItem) => void;
  shiftDeferredReview: () => void;
  markQuestionSolved: (conceptId: ConceptId, questionId: string) => void;
}

const emptyMastery = (): ConceptMastery => ({
  pL: DEFAULT_BKT_PARAMS.pL0,
  attempts: 0,
  hintsUsed: 0,
  timeSpentSeconds: 0,
  correctInModule: 0,
});

const INITIAL_MASTERY_STATE: Record<ConceptId, ConceptMastery> = Object.keys(domainModel).reduce((acc, key) => {
  acc[key as ConceptId] = emptyMastery();
  return acc;
}, {} as Record<ConceptId, ConceptMastery>);

export const useSessionStore = create<TutoringSessionState>((set) => ({
  sessionId: '',
  studentId: '',
  studentName: '',
  startTime: 0,
  sessionStatus: 'in_progress',
  hasCompletedIntro: false,
  sessionStage: 'learning',

  totalQuestionsAttempted: null,
  totalCorrectAnswers: null,
  totalWrongAnswers: null,
  totalHintsUsed: null,
  totalTimeSpentSeconds: null,
  topicCompletionRatio: null,
  retryCount: null,

  masteryState: INITIAL_MASTERY_STATE,
  currentConcept: 'faces-edges',
  isRemediationActive: false,
  isSessionCompleted: false,
  deferredReviewQueue: [],
  solvedQuestionIds: {
    "faces-edges": [],
    nets: [],
    isometric: [],
    "cross-sections": [],
    shadows: [],
  },

  initializeSession: ({ studentId, sessionId, studentName }) =>
    set({
      sessionId: sessionId ?? `s_${studentId}_${Date.now()}`,
      studentId,
      studentName: studentName ?? '',
      startTime: Date.now(),
      masteryState: Object.keys(domainModel).reduce((acc, key) => {
        acc[key as ConceptId] = emptyMastery();
        return acc;
      }, {} as Record<ConceptId, ConceptMastery>),
      currentConcept: 'faces-edges',
      sessionStatus: 'in_progress',
      isRemediationActive: false,
      isSessionCompleted: false,
      hasCompletedIntro: false,
      sessionStage: 'learning',
      deferredReviewQueue: [],
      solvedQuestionIds: {
        "faces-edges": [],
        nets: [],
        isometric: [],
        "cross-sections": [],
        shadows: [],
      },
      totalQuestionsAttempted: null,
      totalCorrectAnswers: null,
      totalWrongAnswers: null,
      totalHintsUsed: null,
      totalTimeSpentSeconds: null,
      topicCompletionRatio: null,
      retryCount: null,
    }),

  completeIntro: ({ studentName, diagnosticByConcept }) =>
    set((state) => {
      const adjusted = { ...state.masteryState };
      if (diagnosticByConcept) {
        for (const [conceptId, wasCorrect] of Object.entries(diagnosticByConcept)) {
          const cid = conceptId as ConceptId;
          const base = adjusted[cid]?.pL ?? DEFAULT_BKT_PARAMS.pL0;
          const nudged = wasCorrect ? Math.max(base, 0.45) : Math.min(base, 0.25);
          adjusted[cid] = { ...adjusted[cid], pL: nudged };
        }
      }
      return {
        studentName,
        hasCompletedIntro: true,
        masteryState: adjusted,
      };
    }),

  submitAnswer: (conceptId, isCorrect, timeSpent, hintsUsed) =>
    set((state) => {
      const currentMastery = state.masteryState[conceptId];
      const newPL = updateMastery(currentMastery.pL, isCorrect);
      const newCorrectInModule = isCorrect ? currentMastery.correctInModule + 1 : currentMastery.correctInModule;

      const newMasteryState = {
        ...state.masteryState,
        [conceptId]: {
          pL: newPL,
          attempts: currentMastery.attempts + 1,
          hintsUsed: currentMastery.hintsUsed + hintsUsed,
          timeSpentSeconds: currentMastery.timeSpentSeconds + timeSpent,
          correctInModule: newCorrectInModule,
        },
      };

      const concepts = Object.keys(domainModel) as ConceptId[];
      const masteryThreshold = 0.85;
      const completedConcepts = concepts.filter((c) => newMasteryState[c].pL >= masteryThreshold).length;
      const ratio = completedConcepts / concepts.length;

      const remediationThreshold = 0.4;
      const needsRemediation = !isCorrect && newPL <= remediationThreshold;
      const isRetry = currentMastery.attempts > 0 && !isCorrect;

      return {
        masteryState: newMasteryState,
        totalQuestionsAttempted: (state.totalQuestionsAttempted ?? 0) + 1,
        totalCorrectAnswers: (state.totalCorrectAnswers ?? 0) + (isCorrect ? 1 : 0),
        totalWrongAnswers: (state.totalWrongAnswers ?? 0) + (!isCorrect ? 1 : 0),
        totalHintsUsed: (state.totalHintsUsed ?? 0) + hintsUsed,
        totalTimeSpentSeconds: (state.totalTimeSpentSeconds ?? 0) + timeSpent,
        topicCompletionRatio: ratio,
        retryCount: (state.retryCount ?? 0) + (isRetry ? 1 : 0),
        isRemediationActive: needsRemediation,
      };
    }),

  submitFinalAssessmentAnswer: (isCorrect, timeSpent) =>
    set((state) => ({
      totalQuestionsAttempted: (state.totalQuestionsAttempted ?? 0) + 1,
      totalCorrectAnswers: (state.totalCorrectAnswers ?? 0) + (isCorrect ? 1 : 0),
      totalWrongAnswers: (state.totalWrongAnswers ?? 0) + (!isCorrect ? 1 : 0),
      totalTimeSpentSeconds: (state.totalTimeSpentSeconds ?? 0) + timeSpent,
    })),

  launchRemediation: () => set({ isRemediationActive: true }),
  completeRemediation: () => set({ isRemediationActive: false }),
  completeSession: () => set({ isSessionCompleted: true, sessionStatus: 'completed', sessionStage: 'chapter_complete' }),
  exitSession: () => set({ isSessionCompleted: true, sessionStatus: 'exited_midway' }),

  advanceToNextConcept: () =>
    set((state) => {
      const concepts = Object.keys(domainModel) as ConceptId[];
      const currentIndex = state.currentConcept ? concepts.indexOf(state.currentConcept) : -1;

      if (currentIndex >= 0 && currentIndex < concepts.length - 1) {
        return {
          currentConcept: concepts[currentIndex + 1],
          isRemediationActive: false,
        };
      }
      if (currentIndex === concepts.length - 1) {
        if (state.deferredReviewQueue.length > 0) {
          return {
            currentConcept: null,
            isRemediationActive: false,
            sessionStage: 'review_before_final',
          };
        }
        return {
          currentConcept: null,
          isRemediationActive: false,
          sessionStage: 'final_assessment',
        };
      }
      return {
        isSessionCompleted: true,
        currentConcept: null,
      };
    }),

  finishFinalAssessment: () =>
    set({
      isSessionCompleted: true,
      sessionStatus: 'completed',
      sessionStage: 'chapter_complete',
      topicCompletionRatio: 1,
    }),

  enqueueDeferredReview: (item) =>
    set((state) => ({
      deferredReviewQueue: [...state.deferredReviewQueue, item],
    })),

  shiftDeferredReview: () =>
    set((state) => {
      const next = state.deferredReviewQueue.slice(1);
      const goFinal = next.length === 0 && state.sessionStage === 'review_before_final';
      return {
        deferredReviewQueue: next,
        ...(goFinal ? { sessionStage: 'final_assessment' as const } : {}),
      };
    }),

  markQuestionSolved: (conceptId, questionId) =>
    set((state) => {
      const list = state.solvedQuestionIds[conceptId] ?? [];
      if (list.includes(questionId)) return state;
      return {
        solvedQuestionIds: {
          ...state.solvedQuestionIds,
          [conceptId]: [...list, questionId],
        },
      };
    }),
}));
