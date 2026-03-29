import type { ConceptId } from "@/lib/models/domain";

export interface FinalQuestion {
  id: string;
  conceptId: ConceptId;
  prompt: string;
  options: string[];
  correctIndex: number;
}

/** Verified MCQs for end-of-chapter assessment (mixed from all modules). */
export const FINAL_ASSESSMENT_ITEMS: FinalQuestion[] = [
  {
    id: "fa1",
    conceptId: "faces-edges",
    prompt: "How many faces does a closed cylinder have (including the curved surface)?",
    options: ["1", "2", "3", "4"],
    correctIndex: 2,
  },
  {
    id: "fa2",
    conceptId: "faces-edges",
    prompt: "How many vertices does a triangular prism have?",
    options: ["4", "5", "6", "8"],
    correctIndex: 2,
  },
  {
    id: "fa3",
    conceptId: "nets",
    prompt: "How many squares appear in any valid net of a cube?",
    options: ["4", "5", "6", "8"],
    correctIndex: 2,
  },
  {
    id: "fa4",
    conceptId: "nets",
    prompt: "A net must be made of squares that are connected…",
    options: ["only at corners", "edge-to-edge", "only in a straight line", "only in a T shape"],
    correctIndex: 1,
  },
  {
    id: "fa5",
    conceptId: "cross-sections",
    prompt: "A horizontal slice through a cone (parallel to its base) gives which cross section?",
    options: ["Triangle", "Circle", "Rectangle", "Ellipse"],
    correctIndex: 1,
  },
  {
    id: "fa6",
    conceptId: "cross-sections",
    prompt: "A vertical slice through a cylinder (through its axis) gives which cross section?",
    options: ["Circle", "Ellipse", "Rectangle", "Triangle"],
    correctIndex: 2,
  },
  {
    id: "fa7",
    conceptId: "cross-sections",
    prompt: "A horizontal slice through a cube (parallel to one face) gives which cross section?",
    options: ["Triangle", "Square", "Circle", "Hexagon"],
    correctIndex: 1,
  },
  {
    id: "fa8",
    conceptId: "shadows",
    prompt: "With light shining directly from above onto a cube on the ground, the shadow on the ground is best described as…",
    options: ["A circle", "A square", "A triangle", "An ellipse"],
    correctIndex: 1,
  },
  {
    id: "fa9",
    conceptId: "shadows",
    prompt: "With light from the side, a long cylinder’s shadow on a wall can look like…",
    options: ["Always a circle", "A rectangle", "Always a triangle", "A point"],
    correctIndex: 1,
  },
  {
    id: "fa10",
    conceptId: "isometric",
    prompt: "In an isometric drawing, the same cube stack can look different because…",
    options: [
      "the number of cubes changes",
      "the viewpoint / hidden cubes differ",
      "isometric drawings never show depth",
      "cubes become circles",
    ],
    correctIndex: 1,
  },
];

export const FINAL_ASSESSMENT_COUNT = FINAL_ASSESSMENT_ITEMS.length;
