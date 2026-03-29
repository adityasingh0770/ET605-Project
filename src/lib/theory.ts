import type { ConceptId } from "@/lib/models/domain";

/** Ordered lesson blocks: text, bullets, optional GIF slot. */
export type TheoryBlock =
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "gif"; topicLabel: string; gifUrl?: string };

export interface TheoryLesson {
  /** Section heading under the module title */
  focusTitle: string;
  tip: string;
  blocks: TheoryBlock[];
}

export const theoryByConcept: Record<ConceptId, TheoryLesson> = {
  "faces-edges": {
    focusTitle: "Faces, edges, and vertices",
    tip: "Try naming the solid first, then go in order: faces, then edges, then vertices — that way you don’t double-count.",
    blocks: [
      {
        type: "paragraph",
        text:
          "Every 3D solid has parts we can count. A face is a surface (flat or curved). An edge is where two faces meet. A vertex is a sharp corner where edges meet.",
      },
      {
        type: "gif",
        topicLabel: "Vertex, edge, and face on a cube",
        gifUrl: "/theory/faces-cube.png",
      },
      {
        type: "bullets",
        items: [
          "Curved surfaces still count as faces — a cylinder often has two circles and one curved face.",
          "Each edge is a line where two faces touch; trace around the solid slowly so you don’t skip any.",
          "Some shapes in exercises treat a smooth cylinder as having 0 vertices — check what your teacher uses.",
          "A picture shows one view — spin the model mentally (or with the mouse) to see the back and bottom.",
        ],
      },
    ],
  },
  nets: {
    focusTitle: "Nets — unfolding 3D into 2D",
    tip: "Name the solid first, then ask: if I taped this flat pattern, would every face land on the outside with no overlap?",
    blocks: [
      {
        type: "paragraph",
        text:
          "A net is what you get if you cut along some edges and lay the faces flat. A valid net folds back into the solid with no overlaps and no missing pieces.",
      },
      {
        type: "gif",
        topicLabel: "Folding a 2D net into a cube",
        gifUrl: "/theory/net-cube-fold.png",
      },
      {
        type: "bullets",
        items: [
          "A cube net always uses six equal squares, joined full-edge to full-edge.",
          "Only eleven different cube nets exist — patterns that look similar might still both be valid.",
          "A cylinder’s net is usually one rectangle (the side) plus two circles on opposite long sides.",
          "A cone’s net is a circle plus a sector of a circle for the curved surface.",
          "Prisms have two matching bases and rectangles in between; pyramids have one base and triangles to an apex.",
        ],
      },
    ],
  },
  isometric: {
    focusTitle: "Isometric sketches & cube buildings",
    tip: "Compare options column by column: same number of blocks in each stack? Same front-to-back depth?",
    blocks: [
      {
        type: "paragraph",
        text:
          "Isometric drawings show depth on paper using slanted lines. Hidden blocks still exist — they’re easy to miss if you only look at the outer outline.",
      },
      {
        type: "gif",
        topicLabel: "Cube buildings on isometric dot paper",
        gifUrl: "/theory/isometric-cubes.png",
      },
      {
        type: "bullets",
        items: [
          "Three directions (length, width, height) appear at about 120° on the page.",
          "Two different pictures can show the same pile of cubes from different angles.",
          "When a question asks how many unit cubes, rotate the idea in your head — every column may hide extras.",
        ],
      },
    ],
  },
  "cross-sections": {
    focusTitle: "Cross sections — slicing solids",
    tip: "Freeze the solid, draw an imaginary knife along the cut, then name the flat shape where the knife touches the solid.",
    blocks: [
      {
        type: "paragraph",
        text:
          "A cross section is the 2D shape where a flat plane cuts through a 3D solid. Tilting the plane changes the shape you get.",
      },
      {
        type: "gif",
        topicLabel: "Slicing a cylinder — horizontal and vertical cuts",
        gifUrl: "/theory/cross-section-cylinder.png",
      },
      {
        type: "bullets",
        items: [
          "Slices parallel to the base of a cylinder or cone often give circles.",
          "A slice through the tip of a cone along its axis can give a triangle.",
          "An angled slice through a cylinder can give an ellipse.",
        ],
      },
    ],
  },
  shadows: {
    focusTitle: "Shadows and light direction",
    tip: "Ask: if the object were a cardboard cutout pressed flat on the wall or ground, what outline would you trace?",
    blocks: [
      {
        type: "paragraph",
        text:
          "A shadow is a 2D silhouette. The direction of light decides whether that outline looks wide, tall, or round.",
      },
      {
        type: "gif",
        topicLabel: "Same cylinder, different shadow shapes with light direction",
        gifUrl: "/theory/cylinder-shadows.png",
      },
      {
        type: "bullets",
        items: [
          "Light from above often makes a cylinder’s ground shadow look circular.",
          "Light from the side can stretch the shadow into a long rectangle on a wall.",
          "You’re choosing a flat shape, not naming the full 3D solid.",
        ],
      },
    ],
  },
};
