import { NextResponse } from 'next/server';

export async function GET() {
  const metadata = {
    grade: 7,
    chapter_name: "Visualising Solid Shapes",
    chapter_id: "grade7_visualising_solid_shapes",
    chapter_url: "/session/demo",
    chapter_difficulty: 0.60,
    expected_completion_time_seconds: 3600, // ~60 mins (theory + practice + final)
    subtopics: [
      {
        subtopic_id: "grade7_visualising_solid_shapes_faces_edges",
        name: "Faces, Edges and Vertices",
        difficulty: 0.40
      },
      {
        subtopic_id: "grade7_visualising_solid_shapes_nets",
        name: "Nets for building 3D shapes",
        difficulty: 0.60
      },
      {
        subtopic_id: "grade7_visualising_solid_shapes_isometric",
        name: "Isometric Sketches",
        difficulty: 0.70
      },
      {
        subtopic_id: "grade7_visualising_solid_shapes_cross_sections",
        name: "Cross Sections",
        difficulty: 0.65
      },
      {
        subtopic_id: "grade7_visualising_solid_shapes_shadows",
        name: "Shadow Projections",
        difficulty: 0.50
      }
    ],
    prerequisites: ["grade6_understanding_elementary_shapes"]
  };

  return NextResponse.json(metadata);
}
