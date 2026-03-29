"use client";

import { useEffect, useMemo, useState } from "react";
import { parseShadowIndex } from "@/lib/practiceBank";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Cone, Cylinder, Edges } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";

type Solid = "cube" | "cylinder" | "cone";
type LightDir = "top" | "side" | "front";
type Shadow2D = "circle" | "rectangle" | "triangle" | "ellipse" | "square";

type Challenge = {
  solid: Solid;
  lightDir: LightDir;
  prompt: string;
  /** Matches directional light: from +Y, +X, or +Z toward the scene */
  lightHint: string;
  correct: Shadow2D;
  options: Shadow2D[];
};

const CHALLENGES: Challenge[] = [
  {
    solid: "cylinder",
    lightDir: "top",
    prompt: "Light from above onto the ground plane. What shadow does the cylinder make on the ground?",
    lightHint: "Light travels from above (downward along −Y).",
    correct: "circle",
    options: ["circle", "rectangle", "ellipse", "triangle"],
  },
  {
    solid: "cylinder",
    lightDir: "side",
    prompt: "Light from the side (horizontal beam). What shadow does the cylinder cast on a vertical wall?",
    lightHint: "Light travels horizontally from +X toward the wall.",
    correct: "rectangle",
    options: ["rectangle", "circle", "ellipse", "triangle"],
  },
  {
    solid: "cylinder",
    lightDir: "front",
    prompt: "Light from in front (along −Z). What shadow appears on a screen behind the object (ground shadow)?",
    lightHint: "Light travels from +Z toward the scene.",
    correct: "rectangle",
    options: ["rectangle", "circle", "triangle", "ellipse"],
  },
  {
    solid: "cone",
    lightDir: "top",
    prompt: "Light from above (vertical rays). What shadow does the cone make on the horizontal ground?",
    lightHint: "Light travels straight down toward the floor.",
    correct: "triangle",
    options: ["triangle", "circle", "ellipse", "rectangle"],
  },
  {
    solid: "cone",
    lightDir: "side",
    prompt: "Light from the side (horizontal rays). What shadow does the cone make on a vertical wall?",
    lightHint: "Light travels horizontally from +X toward the wall.",
    correct: "circle",
    options: ["circle", "triangle", "rectangle", "ellipse"],
  },
  {
    solid: "cube",
    lightDir: "top",
    prompt: "Light from above. What shadow does the cube make on the ground?",
    lightHint: "Light travels from above (downward along −Y).",
    correct: "square",
    options: ["square", "rectangle", "circle", "ellipse"],
  },
  {
    solid: "cube",
    lightDir: "side",
    prompt: "Light from the side. What shadow does the cube make on a vertical wall?",
    lightHint: "Light travels horizontally from +X.",
    correct: "rectangle",
    options: ["rectangle", "circle", "triangle", "ellipse"],
  },
  {
    solid: "cube",
    lightDir: "front",
    prompt: "Light from in front (+Z). Shadow on the ground plane in front of the solid?",
    lightHint: "Light travels from +Z toward −Z; shadow stretches toward you on the ground.",
    correct: "square",
    options: ["square", "circle", "triangle", "ellipse"],
  },
  {
    solid: "cone",
    lightDir: "front",
    prompt: "Light from in front toward the cone. What shadow appears on the horizontal ground under the solid?",
    lightHint: "Rays come horizontally toward the cone; the outline on the floor matches a vertical slice through the cone.",
    correct: "triangle",
    options: ["triangle", "rectangle", "circle", "square"],
  },
];

/** Light positions and beam so the orange segment matches the hint: straight top / side / front toward the solid. */
function lightVector(dir: LightDir): { position: [number, number, number]; beamEnd: [number, number, number] } {
  const y = 0.35;
  switch (dir) {
    case "top":
      return { position: [0, 9, 0], beamEnd: [0, y, 0] };
    case "side":
      return { position: [9, y, 0], beamEnd: [0, y, 0] };
    case "front":
      return { position: [0, y, 9], beamEnd: [0, y, 0] };
  }
}

/** Bold arrow from light source toward the scene — direction matches the directional light. */
function LightDirectionArrow({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const arrow = useMemo(() => {
    const f = new THREE.Vector3(from[0], from[1], from[2]);
    const t = new THREE.Vector3(to[0], to[1], to[2]);
    const dir = t.clone().sub(f);
    const length = dir.length();
    dir.normalize();
    const headLen = Math.min(1.1, Math.max(0.4, length * 0.18));
    const headWidth = headLen * 0.65;
    return new THREE.ArrowHelper(dir, f, length * 0.92, 0xf97316, headLen, headWidth);
  }, [from, to]);

  useEffect(() => {
    return () => {
      arrow.line.geometry.dispose();
      (arrow.line.material as THREE.Material).dispose();
      arrow.cone.geometry.dispose();
      (arrow.cone.material as THREE.Material).dispose();
    };
  }, [arrow]);

  return <primitive object={arrow} />;
}

function Solid3D({ solid, transparent }: { solid: Solid; transparent: boolean }) {
  const color = transparent ? "#818cf8" : "#4f46e5";
  const opacity = transparent ? 0.7 : 1;
  switch (solid) {
    case "cube":
      return (
        <mesh>
          <boxGeometry args={[1.8, 1.8, 1.8]} />
          <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} roughness={0.2} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      );
    case "cylinder":
      return (
        <Cylinder args={[0.95, 0.95, 2.0, 32]}>
          <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} roughness={0.2} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </Cylinder>
      );
    case "cone":
      return (
        <Cone args={[1.1, 2.2, 32]}>
          <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} roughness={0.2} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </Cone>
      );
  }
}

function ShadowIcon({ shape }: { shape: Shadow2D }) {
  const s = 80;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.32;
  const fill = "#818cf8";
  const stroke = "#312e81";

  if (shape === "circle") {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }
  if (shape === "ellipse") {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <ellipse cx={cx} cy={cy} rx={r * 1.2} ry={r * 0.7} fill={fill} stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }
  if (shape === "rectangle") {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <rect x={cx - r * 1.25} y={cy - r * 0.75} width={r * 2.5} height={r * 1.5} fill={fill} stroke={stroke} strokeWidth="2" rx="4" />
      </svg>
    );
  }
  if (shape === "square") {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={fill} stroke={stroke} strokeWidth="2" rx="2" />
      </svg>
    );
  }
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      <polygon
        points={`${cx},${cy - r} ${cx - r * 1.1},${cy + r * 0.9} ${cx + r * 1.1},${cy + r * 0.9}`}
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
    </svg>
  );
}

interface Props {
  questionId: string;
  isRemediation: boolean;
  onComplete: (correct: boolean) => void;
}

export function ShadowProjectionLab({ questionId, isRemediation, onComplete }: Props) {
  const idx = useMemo(() => parseShadowIndex(questionId), [questionId]);
  const challenge = useMemo(() => CHALLENGES[idx % CHALLENGES.length], [idx]);
  const { position: lightPosition, beamEnd } = useMemo(() => lightVector(challenge.lightDir), [challenge.lightDir]);

  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);

  const correctIdx = challenge.options.indexOf(challenge.correct);

  const handleSubmit = () => {
    if (selected === null) return;
    const isCorrect = challenge.options[selected] === challenge.correct;
    setResult(isCorrect ? "correct" : "incorrect");
    setTimeout(() => {
      setResult(null);
      setSelected(null);
      onComplete(isCorrect);
    }, isCorrect ? 1500 : 2500);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
      <div className="relative w-full flex-1 max-h-[55vh] practice-3d-stage border-b border-slate-200">
        {isRemediation && (
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm max-w-[20rem] shadow-md">
            Rotate the solid. The <span className="text-amber-700 font-semibold">orange arrow</span> shows light direction.
          </div>
        )}

        <div className="absolute top-4 right-4 z-10 bg-amber-50 backdrop-blur border border-amber-200 px-4 py-2 rounded-xl text-amber-950 text-sm max-w-[20rem] space-y-1 shadow-sm">
          <p className="font-medium">{challenge.prompt}</p>
          <p className="text-amber-900/90 text-xs border-t border-amber-200 pt-1">{challenge.lightHint}</p>
        </div>

        <Canvas camera={{ position: [3, 2.7, 3], fov: 40 }}>
          <ambientLight intensity={0.35} />
          <directionalLight position={lightPosition} intensity={1.05} />
          <directionalLight position={[-6, 4, -3]} intensity={0.2} />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
            <planeGeometry args={[10, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} metalness={0} />
          </mesh>

          <group position={[0, -0.1, 0]}>
            <Solid3D solid={challenge.solid} transparent={isRemediation} />
          </group>

          <LightDirectionArrow from={lightPosition} to={beamEnd} />

          <OrbitControls
            enablePan={false}
            enableZoom={isRemediation}
            enableRotate
            autoRotate={!isRemediation}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      <div className="w-full bg-slate-50 p-6 border-t border-slate-100">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Silhouette quiz (shadow / projection)</h3>
          <p className="text-slate-600 text-sm mb-4">
            Use the orange arrow as the light direction; choose the 2D outline the solid would cast.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {challenge.options.map((shape, i) => {
              let borderClass = "border-slate-200 hover:border-violet-300";
              if (selected === i && !result) borderClass = "border-violet-500 ring-2 ring-violet-200 shadow-md";
              if (result === "correct" && i === correctIdx) borderClass = "border-teal-500 ring-2 ring-teal-100";
              if (result === "incorrect" && selected === i) borderClass = "border-rose-400 ring-2 ring-rose-100";

              const dimmed = result === "incorrect" && selected !== i;

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => !result && setSelected(i)}
                  className={`
                    bg-white rounded-xl border-2 ${borderClass} p-3
                    cursor-pointer transition-all flex flex-col items-center gap-2 shadow-sm
                    ${dimmed ? "opacity-40 pointer-events-none" : ""}
                  `}
                >
                  <ShadowIcon shape={shape} />
                  <span className="text-xs text-slate-600 font-medium">{shape.charAt(0).toUpperCase() + shape.slice(1)}</span>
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
                Not quite. Match the silhouette the light would paint on the surface.
              </motion.div>
            )}
            {result === "correct" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-900 rounded-xl text-sm text-center"
              >
                Correct — good projection intuition.
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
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
