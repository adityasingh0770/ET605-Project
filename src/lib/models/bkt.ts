// Bayesian Knowledge Tracing (BKT) Implementation
// Tracks student mastery probabilities for each skill/knowledge component.

export interface BKTParams {
  pL0: number; // Initial probability of knowing the skill
  pT: number;  // Probability of learning the skill after an opportunity
  pG: number;  // Probability of guessing correctly if not known
  pS: number;  // Probability of slipping (answering incorrectly if known)
}

export const DEFAULT_BKT_PARAMS: BKTParams = {
  pL0: 0.3,
  pT: 0.2,
  pG: 0.1,
  pS: 0.1,
};

/**
 * Updates the probability of mastery given an observation (correct or incorrect).
 * @param pL Previous probability of mastery P(L)
 * @param isCorrect Whether the student's answer was correct
 * @param params BKT parameters
 * @returns New probability of mastery P(L')
 */
export function updateMastery(pL: number, isCorrect: boolean, params: BKTParams = DEFAULT_BKT_PARAMS): number {
  const { pT, pG, pS } = params;
  let pLGivenObs: number;

  if (isCorrect) {
    // P(L | correct) = P(correct | L) * P(L) / P(correct)
    // P(correct) = P(L)*(1 - P(S)) + (1 - P(L))*P(G)
    const pCorrect = pL * (1 - pS) + (1 - pL) * pG;
    pLGivenObs = (pL * (1 - pS)) / pCorrect;
  } else {
    // P(L | incorrect) = P(incorrect | L) * P(L) / P(incorrect)
    // P(incorrect) = P(L)*P(S) + (1 - P(L))*(1 - P(G))
    const pIncorrect = pL * pS + (1 - pL) * (1 - pG);
    pLGivenObs = (pL * pS) / pIncorrect;
  }

  // P(L') = P(L|obs) + (1 - P(L|obs)) * P(T)
  const newPL = pLGivenObs + (1 - pLGivenObs) * pT;
  return Math.min(Math.max(newPL, 0), 1); // Clamp between 0 and 1
}
