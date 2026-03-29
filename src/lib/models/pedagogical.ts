import { ConceptMastery } from '@/store/session-store';

export const THRESHOLDS = {
  MASTERY: 0.85,
  REMEDIATION: 0.40,
};

export type ActivityInstruction = 
  | { type: 'ADVANCE_CONCEPT' }
  | { type: 'CONTINUE_PRACTICE' }
  | { type: 'LAUNCH_REMEDIATION' };

/**
 * Determines the next pedagogical step based on the student's mastery of the current concept.
 * @param mastery The student's mastery state for the current concept
 * @param lastAnswerCorrect Whether the student's most recent answer was correct
 * @returns An instruction for the system (e.g. advance, remediate, or continue)
 */
export function determineNextStep(mastery: ConceptMastery, lastAnswerCorrect: boolean): ActivityInstruction {
  if (mastery.pL >= THRESHOLDS.MASTERY) {
    return { type: 'ADVANCE_CONCEPT' };
  }

  // If the answer was wrong and mastery falls below remediation threshold
  if (!lastAnswerCorrect && mastery.pL <= THRESHOLDS.REMEDIATION) {
    return { type: 'LAUNCH_REMEDIATION' };
  }

  return { type: 'CONTINUE_PRACTICE' };
}
