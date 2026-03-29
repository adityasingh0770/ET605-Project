import type { ConceptId } from "@/lib/models/domain";
import { getChallengeHint, getNetPracticeSpec, NET_CUBE_GRID_ID } from "@/lib/netMcqData";

const FEV_SHAPE_NAMES = [
  "rectangular cuboid",
  "cylinder",
  "cone",
  "tetrahedron",
  "triangular prism",
  "square pyramid",
  "regular octahedron",
  "sphere",
];

export function getCurrentQuestionHints(conceptId: ConceptId, questionId: string | null): string[] {
  if (!questionId) return getConceptHintIntro(conceptId);

  switch (conceptId) {
    case "faces-edges": {
      const m = /^fev-(\d+)$/.exec(questionId);
      const i = m ? parseInt(m[1], 10) : 0;
      const name = FEV_SHAPE_NAMES[i] ?? "solid";
      return [
        `You’re counting faces, edges, and vertices of a ${name}. Start by naming what kind of solid it is.`,
        "List flat and curved faces.",
        "Trace where two faces meet — those are edges.",
        "Sharp corners are vertices (many curved solids use 0 vertices in school exercises).",
        "Before you submit, say your three numbers out loud once — that catches small counting slips.",
      ];
    }
    case "nets": {
      if (questionId === NET_CUBE_GRID_ID) {
        return [
          getChallengeHint(NET_CUBE_GRID_ID),
          "Each pair of squares in your net must share a full edge, not just a corner point.",
          "If you’re stuck, imagine taping one square as the bottom and folding neighbours up one at a time.",
        ];
      }
      const spec = getNetPracticeSpec(questionId);
      if (spec.kind === "mcq") {
        return [
          spec.challenge.hint,
          "Read every option fully — one or two words often change the meaning.",
          "Sketch a tiny mental picture: which faces touch when the paper folds?",
        ];
      }
      return [getChallengeHint(questionId)];
    }
    case "isometric": {
      if (/^iso-c-\d+$/.test(questionId)) {
        return [
          "Count every block in the stack, including ones fully hidden behind the front row.",
          "Spin the model: look for a short column you missed from the first angle.",
          "Work systematically — e.g. count layer by layer from the bottom up.",
        ];
      }
      return [
        "Match the 3D block arrangement to one isometric sketch.",
        "Check each column’s height in the sketch against what you see in 3D.",
        "If two options look alike, count cubes in each column; that usually breaks the tie.",
      ];
    }
    case "cross-sections":
      return [
        "Picture the amber plane as a thin sheet cutting the solid: what flat boundary does it touch?",
        "Slices parallel to the base of a cone or cylinder often give a round cut.",
        "Slices through the apex along the axis of a cone often give a triangle.",
        "Rotate the solid in your mind so the cut feels flat to you — then name the outline.",
      ];
    case "shadows":
      return [
        "Use the orange arrow — it points the way light travels toward the solid.",
        "Shadows are flat outlines; you’re not naming the 3D solid, only the 2D silhouette.",
        "Change the viewing angle (drag) until the arrow, object, and imaginary wall line up in your head.",
      ];
    default:
      return [];
  }
}

export function getConceptHintIntro(conceptId: ConceptId): string[] {
  switch (conceptId) {
    case "faces-edges":
      return [
        "Faces can be flat or curved; edges are where faces meet; vertices are corners.",
        "Rotate the 3D view so no face stays hidden from you.",
      ];
    case "nets":
      return [
        "A net folds up into a solid without overlapping faces.",
        "Cube nets need six squares in one of the 11 standard connected patterns.",
      ];
    case "isometric":
      return ["Isometric sketches use slanted lines to show depth.", "Compare block positions along each direction."];
    case "cross-sections":
      return ["The cross section is the shape of the cut surface.", "Freeze the solid in your mind, then slice mentally."];
    case "shadows":
      return ["Light direction stretches or compresses the silhouette.", "Think outline on a wall or floor."];
    default:
      return [];
  }
}
