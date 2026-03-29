"use client";

import { useState, useMemo, type ReactElement } from "react";
import {
  isIsometricCountQuestionId,
  parseIsometricCountIndex,
  parseIsometricIndex,
} from "@/lib/practiceBank";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Edges } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ───────────────────────────────────────────────────────────────
interface CubePos { x: number; y: number; z: number }

interface Challenge {
  label: string;
  cubes: CubePos[];
  options: CubePos[][];
  correctIndex: number;
}

// ─── Isometric Projection ───────────────────────────────────────────────
const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

function iso(x: number, y: number, z: number): [number, number] {
  return [(x - z) * COS30, (x + z) * SIN30 - y];
}

// ─── Challenges ─────────────────────────────────────────────────────────
const CHALLENGES: Challenge[] = [
  {
    label: "L-shaped block",
    cubes: [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 0, z: 1 }],
    options: [
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 0, z: 1 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }],
    ],
    correctIndex: 0,
  },
  {
    label: "Staircase",
    cubes: [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }],
    options: [
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 0, z: 1 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }],
    ],
    correctIndex: 1,
  },
  {
    label: "T-shaped block",
    cubes: [
      { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 }, { x: 1, y: 0, z: 1 },
    ],
    options: [
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 2, y: 0, z: 1 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 1, y: 0, z: 1 }],
      [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }],
    ],
    correctIndex: 2,
  },
  {
    label: "Corner tower",
    cubes: [
      { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 }, { x: 0, y: 1, z: 0 },
    ],
    options: [
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 1, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }, { x: 1, y: 0, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 2 }],
    ],
    correctIndex: 1,
  },
  {
    label: "3×1 tower",
    cubes: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }],
    options: [
      [{ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }],
      [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 2 }],
      [{ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }],
    ],
    correctIndex: 0,
  },
  {
    label: "Z-shaped four cubes",
    cubes: [
      { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
      { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 },
    ],
    options: [
      [
        { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
        { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 },
      ],
      [
        { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
        { x: 2, y: 0, z: 0 }, { x: 2, y: 0, z: 1 },
      ],
      [
        { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 },
        { x: 0, y: 0, z: 2 }, { x: 1, y: 0, z: 2 },
      ],
      [
        { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 0 },
        { x: 2, y: 0, z: 0 }, { x: 2, y: 1, z: 0 },
      ],
    ],
    correctIndex: 0,
  },
];

/** “How many cubes?” stacks — count hidden cubes too (typical Grade 7 arrangement drills). */
interface CountChallenge {
  label: string;
  cubes: CubePos[];
  /** Four choices; one equals cubes.length */
  countOptions: [number, number, number, number];
  correctIndex: number;
}

const COUNT_CHALLENGES: CountChallenge[] = [
  {
    label: "Arrangement (i) — stepped L",
    cubes: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 1, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
    ],
    countOptions: [4, 5, 6, 7],
    correctIndex: 1,
  },
  {
    label: "Arrangement (ii) — vertical strip with arms",
    cubes: [
      { x: 1, y: 0, z: 0 },
      { x: 1, y: 1, z: 0 },
      { x: 1, y: 2, z: 0 },
      { x: 0, y: 1, z: 0 },
      { x: 2, y: 1, z: 0 },
    ],
    countOptions: [5, 4, 6, 7],
    correctIndex: 0,
  },
  {
    label: "Arrangement (iii) — wider base with upper blocks",
    cubes: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
      { x: 1, y: 0, z: 1 },
      { x: 2, y: 0, z: 1 },
      { x: 2, y: 1, z: 0 },
      { x: 3, y: 1, z: 0 },
    ],
    countOptions: [7, 8, 9, 10],
    correctIndex: 1,
  },
  {
    label: "Flat 2×2 layer",
    cubes: [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: 1, y: 0, z: 1 },
    ],
    countOptions: [3, 4, 5, 6],
    correctIndex: 1,
  },
];

// ─── Isometric SVG Renderer ─────────────────────────────────────────────
function IsometricSVG({
  cubes,
  size = 140,
  selected = false,
  correct = false,
  incorrect = false,
  dimmed = false,
  onClick,
}: {
  cubes: CubePos[];
  size?: number;
  selected?: boolean;
  correct?: boolean;
  incorrect?: boolean;
  dimmed?: boolean;
  onClick?: () => void;
}) {
  const cubeSet = new Set(cubes.map(c => `${c.x},${c.y},${c.z}`));

  // Paint order: bottom-to-top, back-to-front
  const sorted = [...cubes].sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    return (a.x + a.z) - (b.x + b.z);
  });

  // Compute projected bounding box for centering
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  cubes.forEach(({ x, y, z }) => {
    for (let dx = 0; dx <= 1; dx++)
      for (let dy = 0; dy <= 1; dy++)
        for (let dz = 0; dz <= 1; dz++) {
          const [px, py] = iso(x + dx, y + dy, z + dz);
          minX = Math.min(minX, px);
          maxX = Math.max(maxX, px);
          minY = Math.min(minY, py);
          maxY = Math.max(maxY, py);
        }
  });

  const pad = 0.4;
  const rangeX = maxX - minX + pad * 2;
  const rangeY = maxY - minY + pad * 2;
  const vbSize = Math.max(rangeX, rangeY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  // Face colors
  const topFill = "#818cf8";
  const rightFill = "#4f46e5";
  const frontFill = "#6366f1";
  const stroke = "#312e81";

  const polygons: ReactElement[] = [];

  // Dot grid on ground plane
  const dots: ReactElement[] = [];
  for (let i = -1; i <= 4; i++) {
    for (let j = -1; j <= 4; j++) {
      const [dx, dy] = iso(i, 0, j);
      dots.push(<circle key={`d${i}_${j}`} cx={dx} cy={dy} r="0.04" fill="#334155" />);
    }
  }

  sorted.forEach((cube, ci) => {
    const { x, y, z } = cube;
    const hasTop = !cubeSet.has(`${x},${y + 1},${z}`);
    const hasRight = !cubeSet.has(`${x + 1},${y},${z}`);
    const hasFront = !cubeSet.has(`${x},${y},${z + 1}`);

    if (hasRight) {
      const pts = [iso(x+1,y+1,z), iso(x+1,y,z), iso(x+1,y,z+1), iso(x+1,y+1,z+1)]
        .map(([px, py]) => `${px},${py}`).join(" ");
      polygons.push(<polygon key={`r${ci}`} points={pts} fill={rightFill} stroke={stroke} strokeWidth="0.04" />);
    }
    if (hasFront) {
      const pts = [iso(x,y+1,z+1), iso(x+1,y+1,z+1), iso(x+1,y,z+1), iso(x,y,z+1)]
        .map(([px, py]) => `${px},${py}`).join(" ");
      polygons.push(<polygon key={`f${ci}`} points={pts} fill={frontFill} stroke={stroke} strokeWidth="0.04" />);
    }
    if (hasTop) {
      const pts = [iso(x,y+1,z), iso(x+1,y+1,z), iso(x+1,y+1,z+1), iso(x,y+1,z+1)]
        .map(([px, py]) => `${px},${py}`).join(" ");
      polygons.push(<polygon key={`t${ci}`} points={pts} fill={topFill} stroke={stroke} strokeWidth="0.04" />);
    }
  });

  let borderClass = "border-slate-200 hover:border-violet-300";
  if (selected) borderClass = "border-violet-500 ring-2 ring-violet-200 shadow-md";
  if (correct) borderClass = "border-teal-500 ring-2 ring-teal-100";
  if (incorrect) borderClass = "border-rose-400 ring-2 ring-rose-100";

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl border-2 ${borderClass} p-2 shadow-sm
        cursor-pointer transition-all flex items-center justify-center
        ${dimmed ? "opacity-40 pointer-events-none" : ""}
      `}
    >
      <svg
        width={size}
        height={size}
        viewBox={`${cx - vbSize / 2} ${cy - vbSize / 2} ${vbSize} ${vbSize}`}
      >
        {dots}
        {polygons}
      </svg>
    </div>
  );
}

// ─── 3D Cube Group (Three.js) ───────────────────────────────────────────
function CubeGroup({ cubes, transparent }: { cubes: CubePos[]; transparent: boolean }) {
  return (
    <group>
      {cubes.map((cube, i) => (
        <mesh key={i} position={[cube.x + 0.5, cube.y + 0.5, cube.z + 0.5]}>
          <boxGeometry args={[0.95, 0.95, 0.95]} />
          <meshStandardMaterial
            color={transparent ? "#818cf8" : "#4f46e5"}
            transparent={transparent}
            opacity={transparent ? 0.7 : 1}
            roughness={0.2}
            metalness={0.1}
          />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      ))}
    </group>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────
interface Props {
  questionId: string;
  isRemediation: boolean;
  onComplete: (correct: boolean) => void;
}

export function IsometricDrawingSandbox({ questionId, isRemediation, onComplete }: Props) {
  const isCount = isIsometricCountQuestionId(questionId);
  const idx = useMemo(
    () => (isCount ? parseIsometricCountIndex(questionId) : parseIsometricIndex(questionId)),
    [questionId, isCount]
  );
  const challenge = useMemo(
    () => (isCount ? COUNT_CHALLENGES[idx % COUNT_CHALLENGES.length] : CHALLENGES[idx % CHALLENGES.length]),
    [isCount, idx]
  );

  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);

  const center = useMemo(() => {
    const cubes = challenge.cubes;
    const xs = cubes.map((c) => c.x);
    const ys = cubes.map((c) => c.y);
    const zs = cubes.map((c) => c.z);
    return [
      (Math.min(...xs) + Math.max(...xs) + 1) / 2,
      (Math.min(...ys) + Math.max(...ys) + 1) / 2,
      (Math.min(...zs) + Math.max(...zs) + 1) / 2,
    ] as [number, number, number];
  }, [challenge]);

  const handleSubmit = () => {
    if (selected === null) return;
    const correctIdx = isCount
      ? (challenge as CountChallenge).correctIndex
      : (challenge as Challenge).correctIndex;
    const isCorrect = selected === correctIdx;
    setResult(isCorrect ? "correct" : "incorrect");

    setTimeout(() => {
      setResult(null);
      setSelected(null);
      onComplete(isCorrect);
    }, isCorrect ? 1500 : 2200);
  };

  if (isCount) {
    const c = challenge as CountChallenge;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
        <div className="relative w-full flex-1 max-h-[55vh] practice-3d-stage border-b border-slate-200">
          {isRemediation && (
            <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm shadow-md max-w-xs">
              Rotate the stack — cubes hidden behind others still count.
            </div>
          )}

          <Canvas camera={{ position: [center[0] + 3, center[1] + 2, center[2] + 3], fov: 35 }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <directionalLight position={[-10, -10, -5]} intensity={0.5} />
            <CubeGroup cubes={c.cubes} transparent={isRemediation} />
            <OrbitControls
              target={center}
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
            <h3 className="text-lg font-bold text-slate-900 mb-1">How many unit cubes?</h3>
            <p className="text-slate-600 text-sm mb-4">
              Count every cube in <span className="text-slate-900 font-medium">{c.label}</span> — include cubes you can’t see
              from the default view.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {c.countOptions.map((n, i) => {
                let border = "border-slate-200 hover:border-violet-300";
                if (selected === i && !result) border = "border-violet-500 ring-2 ring-violet-200";
                if (result === "incorrect" && selected === i) border = "border-rose-400 ring-2 ring-rose-100";
                if (result === "correct" && selected === i) border = "border-teal-500 ring-2 ring-teal-100";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={result !== null}
                    onClick={() => !result && setSelected(i)}
                    className={`rounded-xl border-2 ${border} bg-white py-6 text-2xl font-bold text-slate-900 transition-all shadow-sm`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {result === "incorrect" && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4 text-center text-rose-700 text-sm"
                >
                  Not quite — try rotating the solid and counting again.
                </motion.p>
              )}
              {result === "correct" && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4 text-center text-teal-700 text-sm font-medium"
                >
                  Correct count!
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={selected === null || result !== null}
              className="w-full py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-sm"
            >
              Check Answer
            </button>
          </div>
        </div>
      </div>
    );
  }

  const match = challenge as Challenge;
  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
      <div className="relative w-full flex-1 max-h-[55vh] practice-3d-stage border-b border-slate-200">
        {isRemediation && (
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm shadow-md">
            Rotate the 3D shape to match it with an isometric view below.
          </div>
        )}

        <Canvas camera={{ position: [center[0] + 3, center[1] + 2, center[2] + 3], fov: 35 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, -10, -5]} intensity={0.5} />
          <CubeGroup cubes={match.cubes} transparent={isRemediation} />
          <OrbitControls
            target={center}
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
          <h3 className="text-lg font-bold text-slate-900 mb-1">Match the view (isometric sketch)</h3>
          <p className="text-slate-600 text-sm mb-4">
            Pick the 2D isometric drawing that matches the{" "}
            <span className="text-slate-900 font-medium">{match.label}</span> built from unit cubes.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {match.options.map((option, i) => (
              <IsometricSVG
                key={i}
                cubes={option}
                selected={selected === i && !result}
                correct={result === "correct" && i === match.correctIndex}
                incorrect={result === "incorrect" && selected === i}
                dimmed={false}
                onClick={() => !result && setSelected(i)}
              />
            ))}
          </div>

          <AnimatePresence>
            {result === "incorrect" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-sm text-center"
              >
                Incorrect — try another option.
              </motion.div>
            )}
            {result === "correct" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-sm text-center"
              >
                Correct — great spatial reasoning.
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
