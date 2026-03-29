"use client";

import { useState, useMemo } from "react";
import { parseFacesEdgesIndex } from "@/lib/practiceBank";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Edges, RoundedBox, Cylinder, Cone, Tetrahedron, Sphere } from "@react-three/drei";
import { motion } from "framer-motion";

interface ShapeData {
  type: "box" | "cylinder" | "cone" | "tetrahedron" | "triangular-prism" | "pyramid" | "octahedron" | "sphere";
  displayName: string;
  faces: number;
  edges: number;
  vertices: number;
}

const shapes: ShapeData[] = [
  { type: "box", displayName: "rectangular cuboid", faces: 6, edges: 12, vertices: 8 },
  { type: "cylinder", displayName: "cylinder", faces: 3, edges: 2, vertices: 0 },
  { type: "cone", displayName: "cone", faces: 2, edges: 1, vertices: 1 },
  { type: "tetrahedron", displayName: "tetrahedron", faces: 4, edges: 6, vertices: 4 },
  { type: "triangular-prism", displayName: "triangular prism", faces: 5, edges: 9, vertices: 6 },
  { type: "pyramid", displayName: "square pyramid", faces: 5, edges: 8, vertices: 5 },
  // Regular octahedron: 8 triangular faces, 12 edges, 6 vertices (two square pyramids glued at the base).
  { type: "octahedron", displayName: "regular octahedron", faces: 8, edges: 12, vertices: 6 },
  // Smooth sphere: typical school count — 1 curved face, 0 edges, 0 vertices (not a polyhedron).
  { type: "sphere", displayName: "sphere", faces: 1, edges: 0, vertices: 0 },
];

interface Props {
  questionId: string;
  isRemediation: boolean;
  onComplete: (correct: boolean) => void;
}

export function FacesEdgesVertices({ questionId, isRemediation, onComplete }: Props) {
  const shapeIndex = useMemo(() => parseFacesEdgesIndex(questionId), [questionId]);
  const shape = useMemo(() => shapes[shapeIndex % shapes.length], [shapeIndex]);

  const [faces, setFaces] = useState("");
  const [edges, setEdges] = useState("");
  const [vertices, setVertices] = useState("");
  const [showError, setShowError] = useState(false);

  const handleSubmit = () => {
    const f = parseInt(faces);
    const e = parseInt(edges);
    const v = parseInt(vertices);

    const isCorrect = f === shape.faces && e === shape.edges && v === shape.vertices;
    
    if (!isCorrect) {
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    }
    
    onComplete(isCorrect);
    
    // Reset if we stay on this view (handled by parent logic typically)
    if (isCorrect) {
      setFaces("");
      setEdges("");
      setVertices("");
    }
  };

  const renderShape = () => {
    const defaultColor = isRemediation ? "#6366f1" : "#4f46e5";
    
    const StandardMaterial = () => (
      <meshStandardMaterial 
        color={defaultColor} 
        transparent={isRemediation}
        opacity={isRemediation ? 0.7 : 1}
        roughness={0.2}
        metalness={0.1}
      />
    );

    switch (shape.type) {
      case 'box':
        return (
          <RoundedBox args={[2, 2, 2]} radius={0.05} smoothness={4}>
            <StandardMaterial />
            <Edges scale={1} threshold={15} color="#312e81" />
          </RoundedBox>
        );
      case 'cylinder':
        return (
          <Cylinder args={[1, 1, 2, 32]}>
            <StandardMaterial />
            <Edges scale={1} threshold={15} color="#312e81" />
          </Cylinder>
        );
      case 'cone':
        return (
          <Cone args={[1, 2, 32]}>
            <StandardMaterial />
            <Edges scale={1} threshold={15} color="#312e81" />
          </Cone>
        );
      case 'tetrahedron':
        return (
          <Tetrahedron args={[1.5]}>
            <StandardMaterial />
            <Edges scale={1} threshold={15} color="#312e81" />
          </Tetrahedron>
        );
      case 'triangular-prism':
        return (
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[1.1, 1.1, 2.2, 3]} />
            <meshStandardMaterial
              color={defaultColor}
              transparent={isRemediation}
              opacity={isRemediation ? 0.7 : 1}
              roughness={0.2}
              metalness={0.1}
            />
            <Edges scale={1} threshold={15} color="#312e81" />
          </mesh>
        );
      case "pyramid":
        return (
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.2, 2.2, 4]} />
            <meshStandardMaterial
              color={defaultColor}
              transparent={isRemediation}
              opacity={isRemediation ? 0.7 : 1}
              roughness={0.2}
              metalness={0.1}
            />
            <Edges scale={1} threshold={15} color="#312e81" />
          </mesh>
        );
      case "octahedron":
        return (
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <octahedronGeometry args={[1.35, 0]} />
            <meshStandardMaterial
              color={defaultColor}
              transparent={isRemediation}
              opacity={isRemediation ? 0.7 : 1}
              roughness={0.2}
              metalness={0.1}
            />
            <Edges scale={1} threshold={15} color="#312e81" />
          </mesh>
        );
      case "sphere":
        return (
          <Sphere args={[1.15, 40, 40]}>
            <StandardMaterial />
            <Edges scale={1} threshold={15} color="#475569" />
          </Sphere>
        );
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
      {/* 3D Viewport */}
      <div className="relative w-full flex-1 max-h-[60vh] practice-3d-stage border-b border-slate-200">
        {isRemediation && (
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm shadow-md">
            🖱️ Drag to rotate and explore hidden faces
          </div>
        )}
        
        <Canvas camera={{ position: [3, 2, 3], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, -10, -5]} intensity={0.5} />
          
          <group position={[0, 0, 0]}>
            {renderShape()}
          </group>

          {/* Interactive orbit controls only during remediation */}
          <OrbitControls
            enablePan={false}
            enableZoom={isRemediation}
            enableRotate
            autoRotate={!isRemediation}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      {/* Input Form */}
      <div className="w-full max-w-2xl p-8 bg-slate-50 border-t border-slate-100">
        <h3 className="text-xl font-bold text-slate-900 mb-6">
          Count faces, edges, and vertices for this {shape.displayName}
        </h3>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="space-y-2">
            <label className="text-sm text-slate-600 font-medium">Faces</label>
            <input
              type="number"
              value={faces}
              onChange={(e) => setFaces(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all font-mono text-lg shadow-sm"
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-600 font-medium">Edges</label>
            <input
              type="number"
              value={edges}
              onChange={(e) => setEdges(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all font-mono text-lg shadow-sm"
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-600 font-medium">Vertices</label>
            <input
              type="number"
              value={vertices}
              onChange={(e) => setVertices(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all font-mono text-lg shadow-sm"
              placeholder="0"
            />
          </div>
        </div>

        {showError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-sm text-center"
          >
            Not quite — rotate the solid and try counting again.
          </motion.div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!faces || !edges || !vertices}
          className="w-full py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md active:scale-[0.98]"
        >
          Submit answers
        </button>
      </div>
    </div>
  );
}
