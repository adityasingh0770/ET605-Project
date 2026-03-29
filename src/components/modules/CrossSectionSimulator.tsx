"use client";

import { useState, useMemo, useRef, type ReactElement } from "react";
import { parseCrossSectionIndex } from "@/lib/practiceBank";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Cylinder, Cone, Edges } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";

// ─── Types ───────────────────────────────────────────────────────────────
type Shape2D = "circle" | "square" | "rectangle" | "triangle" | "ellipse" | "pentagon" | "hexagon";
type Shape3D = "cylinder" | "cone" | "triangular-prism";
type SliceDir = "horizontal" | "vertical" | "diagonal";

interface Challenge {
  solid: Shape3D;
  sliceDirection: SliceDir;
  sliceLabel: string;
  correctAnswer: Shape2D;
  options: Shape2D[];
}

// ─── Challenge Data ─────────────────────────────────────────────────────
const CHALLENGES: Challenge[] = [
  {
    solid: "cylinder",
    sliceDirection: "horizontal",
    sliceLabel: "Horizontal slice through a cylinder",
    correctAnswer: "circle",
    options: ["ellipse", "circle", "triangle", "rectangle"],
  },
  {
    solid: "cylinder",
    sliceDirection: "diagonal",
    sliceLabel: "Angled slice through a cylinder",
    correctAnswer: "ellipse",
    options: ["circle", "rectangle", "ellipse", "triangle"],
  },
  {
    solid: "cone",
    sliceDirection: "horizontal",
    sliceLabel: "Horizontal slice through a cone",
    correctAnswer: "circle",
    options: ["triangle", "circle", "ellipse", "rectangle"],
  },
  {
    solid: "cone",
    sliceDirection: "vertical",
    sliceLabel: "Vertical slice through the tip of a cone",
    correctAnswer: "triangle",
    options: ["circle", "triangle", "rectangle", "ellipse"],
  },
  {
    solid: "triangular-prism",
    sliceDirection: "horizontal",
    sliceLabel: "Horizontal slice through a triangular prism (parallel to a rectangular face)",
    correctAnswer: "rectangle",
    options: ["rectangle", "triangle", "ellipse", "hexagon"],
  },
  {
    solid: "triangular-prism",
    sliceDirection: "vertical",
    sliceLabel: "Vertical slice through a triangular prism (parallel to a triangular base)",
    correctAnswer: "triangle",
    options: ["triangle", "rectangle", "ellipse", "hexagon"],
  },
  {
    solid: "cylinder",
    sliceDirection: "vertical",
    sliceLabel: "Vertical slice through the axis of a cylinder",
    correctAnswer: "rectangle",
    options: ["circle", "rectangle", "ellipse", "triangle"],
  },
  {
    solid: "cone",
    sliceDirection: "vertical",
    sliceLabel: "Vertical slice through the axis of a cone",
    correctAnswer: "triangle",
    options: ["circle", "triangle", "rectangle", "ellipse"],
  },
  {
    solid: "cylinder",
    sliceDirection: "horizontal",
    sliceLabel: "Another horizontal slice through a cylinder (parallel to its circular base)",
    correctAnswer: "circle",
    options: ["circle", "rectangle", "triangle", "pentagon"],
  },
];

// ─── 2D Shape SVG Renderer ──────────────────────────────────────────────
function Shape2DSVG({ shape, size = 80 }: { shape: Shape2D; size?: number }) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.35;
  const fill = "#818cf8";
  const stroke = "#312e81";

  switch (shape) {
    case "circle":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "square":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "rectangle":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <rect x={cx - r * 1.3} y={cy - r * 0.7} width={r * 2.6} height={r * 1.4} fill={fill} stroke={stroke} strokeWidth="2" rx="1" />
        </svg>
      );
    case "triangle":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <polygon
            points={`${cx},${cy - r} ${cx - r},${cy + r * 0.8} ${cx + r},${cy + r * 0.8}`}
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        </svg>
      );
    case "ellipse":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <ellipse cx={cx} cy={cy} rx={r * 1.3} ry={r * 0.7} fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "pentagon": {
      const pts = Array.from({ length: 5 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
      }).join(" ");
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    }
    case "hexagon": {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 6 - Math.PI / 6;
        return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
      }).join(" ");
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
          <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    }
  }
}

// ─── Animated Cutting Plane ─────────────────────────────────────────────
function CuttingPlane({ direction }: { direction: SliceDir }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = Math.sin(clock.getElapsedTime() * 0.8) * 0.15;
    if (direction === "horizontal") {
      ref.current.position.y = t;
    } else if (direction === "vertical") {
      ref.current.position.x = t;
    } else {
      ref.current.position.y = t;
    }
  });

  /**
   * PlaneGeometry defaults to the XY plane (normal +Z).
   * - Horizontal slice: plane parallel to ground (XZ) → rotate around X by -90°.
   * - Vertical slice: plane vertical, cutting with x = constant (YZ) → rotate around Y by +90°.
   * - Diagonal slice: start from horizontal (XZ) and tilt upward a bit.
   */
  const rotation: [number, number, number] =
    direction === "horizontal"
      ? [-Math.PI / 2, 0, 0]
      : direction === "vertical"
        ? [0, Math.PI / 2, 0]
        : [-Math.PI / 2 + Math.PI / 6, 0, 0];

  return (
    <mesh ref={ref} rotation={rotation}>
      <planeGeometry args={[3.5, 3.5]} />
      <meshStandardMaterial
        color="#f59e0b"
        transparent
        opacity={0.25}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// ─── 3D Solid Renderer ──────────────────────────────────────────────────
function Solid3D({ type, transparent }: { type: Shape3D; transparent: boolean }) {
  const color = transparent ? "#818cf8" : "#4f46e5";
  const opacity = transparent ? 0.65 : 1;

  switch (type) {
    case "cylinder":
      return (
        <Cylinder args={[1, 1, 2.2, 32]}>
          <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} roughness={0.2} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </Cylinder>
      );
    case "cone":
      return (
        <Cone args={[1.2, 2.5, 32]}>
          <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} roughness={0.2} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </Cone>
      );
    case "triangular-prism":
      return (
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.2, 1.2, 2.2, 3]} />
          <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} roughness={0.2} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      );
  }
}

// ─── Main Component ─────────────────────────────────────────────────────
interface Props {
  questionId: string;
  isRemediation: boolean;
  onComplete: (correct: boolean) => void;
}

export function CrossSectionSimulator({ questionId, isRemediation, onComplete }: Props) {
  const idx = useMemo(() => parseCrossSectionIndex(questionId), [questionId]);
  const challenge = useMemo(() => CHALLENGES[idx % CHALLENGES.length], [idx]);

  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);

  const correctIdx = challenge.options.indexOf(challenge.correctAnswer);

  const handleSubmit = () => {
    if (selected === null) return;
    const isCorrect = challenge.options[selected] === challenge.correctAnswer;
    setResult(isCorrect ? "correct" : "incorrect");

    setTimeout(() => {
      setResult(null);
      setSelected(null);
      onComplete(isCorrect);
    }, isCorrect ? 1500 : 2500);
  };

  const shapeLabel = (s: Shape2D) =>
    s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
      {/* 3D Viewport */}
      <div className="relative w-full flex-1 max-h-[55vh] practice-3d-stage border-b border-slate-200">
        {isRemediation && (
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm shadow-md">
            Rotate the 3D solid to picture where the plane slices through.
          </div>
        )}

        <div className="absolute top-4 right-4 z-10 bg-amber-50 backdrop-blur border border-amber-200 px-4 py-2 rounded-xl text-amber-950 text-sm shadow-sm">
          {challenge.sliceLabel}
        </div>

        <Canvas camera={{ position: [3, 2.5, 3], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, -10, -5]} intensity={0.5} />

          <Solid3D type={challenge.solid} transparent={isRemediation} />
          <CuttingPlane direction={challenge.sliceDirection} />

          <OrbitControls
            enablePan={false}
            enableZoom={isRemediation}
            enableRotate
            autoRotate={!isRemediation}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      {/* Cross-Section Options */}
      <div className="w-full bg-slate-50 p-6 border-t border-slate-100">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Name the cross section (2D cut)</h3>
          <p className="text-slate-600 text-sm mb-4">
            The amber plane cuts the{" "}
            <span className="text-slate-900 font-medium">{challenge.solid.replace("-", " ")}</span>. Which 2D shape is the
            intersection?
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {challenge.options.map((shape, i) => {
              let borderClass = "border-slate-200 hover:border-violet-300";
              if (selected === i && !result)
                borderClass = "border-violet-500 ring-2 ring-violet-200 shadow-md";
              if (result === "correct" && i === correctIdx)
                borderClass = "border-teal-500 ring-2 ring-teal-100";
              if (result === "incorrect" && selected === i)
                borderClass = "border-rose-400 ring-2 ring-rose-100";

              const dimmed = result === "incorrect" && selected !== i;

              return (
                <button
                  key={i}
                  onClick={() => !result && setSelected(i)}
                  className={`
                    bg-white rounded-xl border-2 ${borderClass} p-3
                    cursor-pointer transition-all flex flex-col items-center gap-2 shadow-sm
                    ${dimmed ? "opacity-40 pointer-events-none" : ""}
                  `}
                >
                  <Shape2DSVG shape={shape} size={70} />
                  <span className="text-xs text-slate-600 font-medium">{shapeLabel(shape)}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {result === "incorrect" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-sm text-center"
              >
                Incorrect — try another shape.
              </motion.div>
            )}
            {result === "correct" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-900 rounded-xl text-sm text-center"
              >
                Correct! A {challenge.sliceDirection} slice through a {challenge.solid.replace("-", " ")} gives a{" "}
                {shapeLabel(challenge.correctAnswer)}.
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={handleSubmit}
            disabled={selected === null || result !== null}
            className="w-full py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-sm active:scale-[0.98]"
          >
            Check Answer
          </button>
        </div>
      </div>
    </div>
  );
}
