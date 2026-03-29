/**
 * Nets practice — MCQs aligned with NCERT Class 7 Maths, Chapter 15
 * (Visualising Solid Shapes), especially Exercise 15.1 nets & dice.
 * Cube folding uses the interactive grid; these items stay text-only for a clean UI.
 */

export interface NetMcqChallenge {
  id: string;
  targetLabel: string;
  prompt: string;
  correctIndex: number;
  hint: string;
  textOptions?: [string, string, string, string];
}

/** NCERT Ch.15 — nets, dice, and related solid facts used in exercises. */
export const NET_NCERT_MCQ: NetMcqChallenge[] = [
  {
    id: "ncert_ex15_1_die_sum",
    targetLabel: "die (dice)",
    prompt: "On a standard die, numbers on opposite faces always add up to:",
    correctIndex: 1,
    hint: "NCERT uses this rule when drawing nets of dice.",
    textOptions: ["6", "7", "8", "10"],
  },
  {
    id: "ncert_ex15_1_cube_net_squares",
    targetLabel: "cube net",
    prompt: "Any net that folds into a cube must have exactly how many square faces?",
    correctIndex: 1,
    hint: "A cube has six faces; the net shows each face once.",
    textOptions: ["4", "6", "8", "12"],
  },
  {
    id: "ncert_ex15_1_row_of_six",
    targetLabel: "cube net",
    prompt: "Can six identical squares placed in a single row form a net of a cube?",
    correctIndex: 1,
    hint: "Think about whether such a strip can close without overlapping.",
    textOptions: [
      "Yes — any six squares work",
      "No — they cannot fold into a cube",
      "Yes, if the squares are small",
      "Only if there are seven squares",
    ],
  },
  {
    id: "ncert_ex15_1_cross_net",
    targetLabel: "cube net",
    prompt:
      "Is the usual cross-shaped pattern (four squares in a row with one above and one below the middle) a net of a cube?",
    correctIndex: 0,
    hint: "This is one of the 11 standard nets of a cube in NCERT.",
    textOptions: [
      "Yes",
      "No — it always overlaps",
      "Only for a cuboid, not a cube",
      "Only with eight squares",
    ],
  },
  {
    id: "ncert_ch15_cylinder_unfold",
    targetLabel: "cylinder net",
    prompt: "When you cut open only the curved surface of a right circular cylinder and lay it flat, you get:",
    correctIndex: 1,
    hint: "The side rolls out flat; length matches the base circumference.",
    textOptions: [
      "A circle",
      "A rectangle",
      "A sector of a circle only",
      "Two circles only",
    ],
  },
  {
    id: "ncert_ch15_cylinder_full_net",
    targetLabel: "cylinder net",
    prompt: "A complete net of a right circular cylinder is made of:",
    correctIndex: 0,
    hint: "Two flat ends plus the curved piece.",
    textOptions: [
      "Two circles and one rectangle",
      "One circle and one triangle",
      "Three rectangles only",
      "Four sectors",
    ],
  },
  {
    id: "ncert_ch15_cone_net",
    targetLabel: "cone net",
    prompt: "The net of a right circular cone has:",
    correctIndex: 2,
    hint: "Base is a circle; the curved surface becomes a sector.",
    textOptions: [
      "Two circles only",
      "One rectangle and one semicircle only",
      "One full circle and one sector of a circle",
      "Six squares",
    ],
  },
  {
    id: "ncert_ch15_square_pyramid_net",
    targetLabel: "square pyramid net",
    prompt: "A net of a square pyramid is made of:",
    correctIndex: 1,
    hint: "One base plus one triangle along each side of the base.",
    textOptions: [
      "Six squares",
      "One square and four triangles",
      "Four triangles only (no square)",
      "Two squares and four rectangles",
    ],
  },
  {
    id: "ncert_ch15_triangular_prism_net",
    targetLabel: "triangular prism",
    prompt: "A net of a triangular prism has:",
    correctIndex: 0,
    hint: "Two equal triangles (bases) and rectangles between them.",
    textOptions: [
      "Two triangles and three rectangles",
      "Three triangles only",
      "One triangle and four rectangles",
      "Six identical squares",
    ],
  },
  {
    id: "ncert_ch15_square_prism_cube",
    targetLabel: "prism / cube",
    prompt: "A square prism is the same as a cube when:",
    correctIndex: 2,
    hint: "A cube needs all faces to be equal squares.",
    textOptions: [
      "It has a square base only",
      "It has exactly 12 edges",
      "All six faces are identical squares",
      "It has two rectangular faces only",
    ],
  },
];

const MCQ_BY_ID = new Map<string, NetMcqChallenge>();
for (const c of NET_NCERT_MCQ) {
  MCQ_BY_ID.set(c.id, c);
}

export type NetPracticeSpec = { kind: "cube_grid" } | { kind: "mcq"; challenge: NetMcqChallenge };

export const NET_CUBE_GRID_ID = "net-cube-grid";

export function getNetPracticeSpec(questionId: string): NetPracticeSpec {
  if (questionId === NET_CUBE_GRID_ID) return { kind: "cube_grid" };
  const prefix = "net-mcq-";
  if (questionId.startsWith(prefix)) {
    const id = questionId.slice(prefix.length);
    const ch = MCQ_BY_ID.get(id);
    if (ch) return { kind: "mcq", challenge: ch };
  }
  return { kind: "mcq", challenge: NET_NCERT_MCQ[0] };
}

export function getChallengeHint(questionId: string): string {
  const spec = getNetPracticeSpec(questionId);
  if (spec.kind === "cube_grid") {
    return "Pick six connected squares that match one of the 11 valid cube nets, then Check Net.";
  }
  return spec.challenge.hint;
}

/** Ordered pool: interactive net first, then NCERT MCQs. */
export function getAllNetPracticeQuestionIds(): string[] {
  const mcqIds = NET_NCERT_MCQ.map((c) => `net-mcq-${c.id}`);
  return [NET_CUBE_GRID_ID, ...mcqIds];
}

/** @deprecated Use getNetPracticeSpec with ids from getAllNetPracticeQuestionIds */
export function netMcqForRound(roundIndex: number): NetMcqChallenge {
  return NET_NCERT_MCQ[roundIndex % NET_NCERT_MCQ.length] ?? NET_NCERT_MCQ[0];
}

/** @deprecated Use getNetPracticeSpec */
export function isCubeGridRound(roundIndex: number): boolean {
  return roundIndex % 4 === 0;
}
