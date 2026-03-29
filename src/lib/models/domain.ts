export type ConceptId = 'faces-edges' | 'nets' | 'isometric' | 'cross-sections' | 'shadows';

export interface ConceptNode {
  id: ConceptId;
  name: string;
  description: string;
  subtopicId: string; // Mapping to Merge Team subtopic_id
}

export const domainModel: Record<ConceptId, ConceptNode> = {
  'faces-edges': {
    id: 'faces-edges',
    name: 'Faces, Edges and Vertices',
    description: 'Counting the faces, edges, and vertices of 3D solids.',
    subtopicId: 'grade7_visualising_solid_shapes_faces_edges',
  },
  'nets': {
    id: 'nets',
    name: 'Nets of 3D Shapes',
    description: 'Recognizing valid 2D nets for folding into 3D shapes like cubes.',
    subtopicId: 'grade7_visualising_solid_shapes_nets',
  },
  'isometric': {
    id: 'isometric',
    name: 'Isometric Sketches',
    description: 'Drawing 3D shapes on an isometric grid.',
    subtopicId: 'grade7_visualising_solid_shapes_isometric',
  },
  'cross-sections': {
    id: 'cross-sections',
    name: 'Cross Sections',
    description: 'Visualizing 2D faces created by slicing 3D solids.',
    subtopicId: 'grade7_visualising_solid_shapes_cross_sections',
  },
  'shadows': {
    id: 'shadows',
    name: 'Shadow Projections',
    description: 'Deducing the shadow cast by a 3D object from different angles.',
    subtopicId: 'grade7_visualising_solid_shapes_shadows',
  }
};
