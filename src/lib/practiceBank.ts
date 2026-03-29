import type { ConceptId } from "@/lib/models/domain";
import { getAllNetPracticeQuestionIds, getNetPracticeSpec } from "@/lib/netMcqData";

/** Max wrong attempts on one question before skipping (and deferring to pre-final review). */
export const MAX_WRONG_ATTEMPTS_PER_QUESTION = 5;

function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const FEV_COUNT = 8;
const ISO_COUNT = 6;
const CROSS_COUNT = 9;
const SHADOW_COUNT = 9;

export const FACES_EDGES_QUESTION_IDS: string[] = Array.from({ length: FEV_COUNT }, (_, i) => `fev-${i}`);

/** Match-an-isometric-drawing (unit cubes). */
const ISO_MATCH_IDS: string[] = Array.from({ length: ISO_COUNT }, (_, i) => `iso-${i}`);
/** “How many cubes?” items — count all unit cubes (hidden cubes count). */
const ISO_COUNT_ITEM_COUNT = 4;
const ISO_COUNT_IDS: string[] = Array.from({ length: ISO_COUNT_ITEM_COUNT }, (_, i) => `iso-c-${i}`);

export const ISOMETRIC_QUESTION_IDS: string[] = [...ISO_MATCH_IDS, ...ISO_COUNT_IDS];

export const CROSS_SECTION_QUESTION_IDS: string[] = Array.from({ length: CROSS_COUNT }, (_, i) => `cross-${i}`);

export const SHADOW_QUESTION_IDS: string[] = Array.from({ length: SHADOW_COUNT }, (_, i) => `shadow-${i}`);

export const PRACTICE_QUESTION_IDS: Record<ConceptId, string[]> = {
  "faces-edges": FACES_EDGES_QUESTION_IDS,
  nets: getAllNetPracticeQuestionIds(),
  isometric: ISOMETRIC_QUESTION_IDS,
  "cross-sections": CROSS_SECTION_QUESTION_IDS,
  shadows: SHADOW_QUESTION_IDS,
};

export function buildPracticeQueue(
  conceptId: ConceptId,
  solvedIds: readonly string[],
  sessionId: string,
  /** Skipped this module after max wrong attempts — don’t serve again until review. */
  moduleExcludedIds: readonly string[] = []
): string[] {
  const all = PRACTICE_QUESTION_IDS[conceptId];
  const solved = new Set(solvedIds);
  const ex = new Set(moduleExcludedIds);

  /** Prefer items not yet solved and not skipped (max-wrong) this module. */
  let pool = all.filter((id) => !solved.has(id) && !ex.has(id));
  /** If nothing left, serve any unsolved item (may include previously skipped) so the module can finish. */
  if (pool.length === 0) {
    pool = all.filter((id) => !solved.has(id));
  }
  /** Do not fall back to the full bank — that replayed already-solved questions after “wrong then correct”. */
  if (pool.length === 0) {
    return [];
  }
  return seededShuffle(pool, `${sessionId}|${conceptId}`);
}

export function parseFacesEdgesIndex(questionId: string): number {
  const m = /^fev-(\d+)$/.exec(questionId);
  return m ? Math.min(FEV_COUNT - 1, Math.max(0, parseInt(m[1], 10))) : 0;
}

export function parseIsometricIndex(questionId: string): number {
  const m = /^iso-(\d+)$/.exec(questionId);
  return m ? Math.min(ISO_COUNT - 1, Math.max(0, parseInt(m[1], 10))) : 0;
}

export function isIsometricCountQuestionId(questionId: string): boolean {
  return /^iso-c-\d+$/.test(questionId);
}

export function parseIsometricCountIndex(questionId: string): number {
  const m = /^iso-c-(\d+)$/.exec(questionId);
  return m
    ? Math.min(ISO_COUNT_ITEM_COUNT - 1, Math.max(0, parseInt(m[1], 10)))
    : 0;
}

export function parseCrossSectionIndex(questionId: string): number {
  const m = /^cross-(\d+)$/.exec(questionId);
  return m ? Math.min(CROSS_COUNT - 1, Math.max(0, parseInt(m[1], 10))) : 0;
}

export function parseShadowIndex(questionId: string): number {
  const m = /^shadow-(\d+)$/.exec(questionId);
  return m ? Math.min(SHADOW_COUNT - 1, Math.max(0, parseInt(m[1], 10))) : 0;
}

export { getNetPracticeSpec };
