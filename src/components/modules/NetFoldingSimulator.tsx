"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { getNetPracticeSpec } from "@/lib/netMcqData";
import { NetMcqPanel } from "@/components/modules/NetMcqPanel";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox, Edges } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";

// ─── All 11 valid cube nets (as sets of [row,col] on a normalised grid) ───
// Each net is stored as an array of 6 [row,col] pairs, normalised so the
// minimum row and col are both 0.
const VALID_NETS: number[][][] = [
  // ┼ cross / plus
  [[0,1],[1,0],[1,1],[1,2],[1,3],[2,1]],
  // T shapes and variations
  [[0,0],[0,1],[0,2],[0,3],[1,1],[2,1]],
  [[0,0],[0,1],[0,2],[0,3],[1,0],[2,0]],
  [[0,0],[0,1],[0,2],[0,3],[1,2],[2,2]],
  [[0,0],[0,1],[1,1],[1,2],[2,1],[2,2]],
  [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]],
  // L / Z / S shapes
  [[0,0],[0,1],[0,2],[1,2],[1,3],[1,4]],
  [[0,0],[0,1],[0,2],[1,0],[1,1],[2,0]],
  [[0,0],[1,0],[1,1],[1,2],[2,2],[2,3]],
  [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]],
  [[0,0],[1,0],[1,1],[1,2],[1,3],[2,3]],
];

// ─── Helpers ─────────────────────────────────────────────────────────────
function normalise(cells: number[][]): string {
  if (cells.length === 0) return "";
  const minR = Math.min(...cells.map(c => c[0]));
  const minC = Math.min(...cells.map(c => c[1]));
  const shifted = cells.map(([r, c]) => [r - minR, c - minC]);
  shifted.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return shifted.map(([r, c]) => `${r},${c}`).join("|");
}

function rotate90(cells: number[][]): number[][] {
  // (r,c) -> (c, -r) then re-normalise
  return cells.map(([r, c]) => [c, -r]);
}

function reflectH(cells: number[][]): number[][] {
  return cells.map(([r, c]) => [r, -c]);
}

function allOrientations(cells: number[][]): Set<string> {
  const orientations = new Set<string>();
  let current = cells;
  for (let i = 0; i < 4; i++) {
    orientations.add(normalise(current));
    orientations.add(normalise(reflectH(current)));
    current = rotate90(current);
  }
  return orientations;
}

// Pre-compute all valid canonical keys
const VALID_KEYS = new Set<string>();
VALID_NETS.forEach(net => {
  allOrientations(net).forEach(key => VALID_KEYS.add(key));
});

function isValidCubeNet(cells: number[][]): boolean {
  if (cells.length !== 6) return false;
  // Check connectivity via BFS
  const key = (r: number, c: number) => `${r},${c}`;
  const cellSet = new Set(cells.map(([r, c]) => key(r, c)));
  const visited = new Set<string>();
  const queue = [cells[0]];
  visited.add(key(cells[0][0], cells[0][1]));
  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const k = key(r + dr, c + dc);
      if (cellSet.has(k) && !visited.has(k)) {
        visited.add(k);
        queue.push([r + dr, c + dc]);
      }
    }
  }
  if (visited.size !== 6) return false;

  return VALID_KEYS.has(normalise(cells));
}

// Check if cells are connected (for partial validation feedback)
function isConnected(cells: number[][]): boolean {
  if (cells.length <= 1) return true;
  const key = (r: number, c: number) => `${r},${c}`;
  const cellSet = new Set(cells.map(([r, c]) => key(r, c)));
  const visited = new Set<string>();
  const queue = [cells[0]];
  visited.add(key(cells[0][0], cells[0][1]));
  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const k = key(r + dr, c + dc);
      if (cellSet.has(k) && !visited.has(k)) {
        visited.add(k);
        queue.push([r + dr, c + dc]);
      }
    }
  }
  return visited.size === cells.length;
}

// ─── 3D Animated Cube Component ──────────────────────────────────────────
function AnimatedCube({ folding, onFoldComplete }: { folding: boolean; onFoldComplete: () => void }) {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  // Fold progress (0 -> 1) lives in state so each animation frame re-renders the
  // faces; reading progressRef during render left the fold frozen.
  const [t, setT] = useState(0);
  const [prevFolding, setPrevFolding] = useState(folding);
  if (folding !== prevFolding) {
    setPrevFolding(folding);
    setT(0);
  }

  useEffect(() => {
    progressRef.current = 0;
    completedRef.current = false;
  }, [folding]);

  useFrame((_, delta) => {
    if (!folding || completedRef.current) return;
    progressRef.current = Math.min(progressRef.current + delta * 0.8, 1);
    setT(progressRef.current);
    if (progressRef.current >= 1 && !completedRef.current) {
      completedRef.current = true;
      onFoldComplete();
    }
  });

  if (!folding) {
    return (
      <group>
        {/* Show a flat cross net */}
        {[
          [0, 0, 0],   // centre
          [1, 0, 0],   // right
          [-1, 0, 0],  // left
          [0, 0, 1],   // front
          [0, 0, -1],  // back
          [0, 0, -2],  // far back (bottom when folded)
        ].map(([x, , z], i) => (
          <mesh key={i} position={[x * 1.05, 0, z * 1.05]}>
            <boxGeometry args={[1, 0.08, 1]} />
            <meshStandardMaterial color="#6366f1" roughness={0.3} metalness={0.1} />
            <Edges scale={1} threshold={15} color="#312e81" />
          </mesh>
        ))}
      </group>
    );
  }

  // Animated fold: interpolate from flat to cube
  const angle = (t * Math.PI) / 2; // 0 → π/2

  return (
    <group ref={groupRef}>
      {/* Bottom face – stays flat */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1, 0.08, 1]} />
        <meshStandardMaterial color="#6366f1" roughness={0.3} metalness={0.1} />
        <Edges scale={1} threshold={15} color="#312e81" />
      </mesh>

      {/* Right face folds up */}
      <group position={[0.5, 0, 0]} rotation={[0, 0, angle]}>
        <mesh position={[0.5, 0, 0]}>
          <boxGeometry args={[1, 0.08, 1]} />
          <meshStandardMaterial color="#818cf8" roughness={0.3} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      </group>

      {/* Left face folds up */}
      <group position={[-0.5, 0, 0]} rotation={[0, 0, -angle]}>
        <mesh position={[-0.5, 0, 0]}>
          <boxGeometry args={[1, 0.08, 1]} />
          <meshStandardMaterial color="#818cf8" roughness={0.3} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      </group>

      {/* Front face folds up */}
      <group position={[0, 0, 0.5]} rotation={[-angle, 0, 0]}>
        <mesh position={[0, 0, 0.5]}>
          <boxGeometry args={[1, 0.08, 1]} />
          <meshStandardMaterial color="#a5b4fc" roughness={0.3} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      </group>

      {/* Back face folds up */}
      <group position={[0, 0, -0.5]} rotation={[angle, 0, 0]}>
        <mesh position={[0, 0, -0.5]}>
          <boxGeometry args={[1, 0.08, 1]} />
          <meshStandardMaterial color="#a5b4fc" roughness={0.3} metalness={0.1} />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      </group>

      {/* Top face – appears at end */}
      {t > 0.8 && (
        <mesh position={[0, 1 * Math.min((t - 0.8) / 0.2, 1), 0]}>
          <boxGeometry args={[1, 0.08, 1]} />
          <meshStandardMaterial
            color="#c7d2fe"
            roughness={0.3}
            metalness={0.1}
            transparent
            opacity={Math.min((t - 0.8) / 0.2, 1)}
          />
          <Edges scale={1} threshold={15} color="#312e81" />
        </mesh>
      )}
    </group>
  );
}

// ─── Success Cube (fully assembled, gently rotating) ─────────────────────
function SuccessCube() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      groupRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <RoundedBox args={[1.2, 1.2, 1.2]} radius={0.05} smoothness={4}>
        <meshStandardMaterial color="#6366f1" roughness={0.2} metalness={0.15} />
        <Edges scale={1} threshold={15} color="#312e81" />
      </RoundedBox>
    </group>
  );
}

// ─── Grid Size ───────────────────────────────────────────────────────────
const GRID_SIZE = 6;

// ─── Main Component ─────────────────────────────────────────────────────
interface Props {
  questionId: string;
  isRemediation: boolean;
  onComplete: (correct: boolean) => void;
}

function CubeNetGrid({ isRemediation, onComplete }: { isRemediation: boolean; onComplete: (correct: boolean) => void }) {
  const [selectedCells, setSelectedCells] = useState<number[][]>([]);
  const [showResult, setShowResult] = useState<"valid" | "invalid" | null>(null);
  const [isFolding, setIsFolding] = useState(false);
  const [showCube, setShowCube] = useState(false);

  const cellKey = (r: number, c: number) => `${r},${c}`;
  const selectedSet = useMemo(
    () => new Set(selectedCells.map(([r, c]) => cellKey(r, c))),
    [selectedCells]
  );

  const toggleCell = useCallback(
    (r: number, c: number) => {
      if (showResult) return; // locked during result display
      const key = cellKey(r, c);
      if (selectedSet.has(key)) {
        setSelectedCells(prev => prev.filter(([pr, pc]) => !(pr === r && pc === c)));
      } else {
        if (selectedCells.length >= 6) return; // max 6
        setSelectedCells(prev => [...prev, [r, c]]);
      }
    },
    [selectedCells, selectedSet, showResult]
  );

  const handleCheck = () => {
    if (selectedCells.length !== 6) return;

    const valid = isValidCubeNet(selectedCells);
    if (valid) {
      setShowResult("valid");
      setIsFolding(true);
    } else {
      setShowResult("invalid");
      setTimeout(() => {
        setShowResult(null);
        onComplete(false);
      }, 2500);
    }
  };

  const handleFoldComplete = () => {
    setShowCube(true);
    setTimeout(() => {
      onComplete(true);
      // Reset state for next round
      setSelectedCells([]);
      setShowResult(null);
      setIsFolding(false);
      setShowCube(false);
    }, 2000);
  };

  const handleReset = () => {
    setSelectedCells([]);
    setShowResult(null);
    setIsFolding(false);
    setShowCube(false);
  };

  const connected = isConnected(selectedCells);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden bg-white">
      {/* 3D Preview / Animation Viewport */}
      <div className="relative w-full flex-1 max-h-[55vh] practice-3d-stage border-b border-slate-200">
        {isRemediation && (
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur px-4 py-2 rounded-xl border border-violet-200 text-violet-900 text-sm shadow-md">
            Try different arrangements — a valid net folds into a perfect cube.
          </div>
        )}

        <Canvas camera={{ position: [3, 3, 3], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, -10, -5]} intensity={0.4} />

          {showCube ? (
            <SuccessCube />
          ) : (
            <AnimatedCube folding={isFolding} onFoldComplete={handleFoldComplete} />
          )}

          <OrbitControls
            enablePan={false}
            enableZoom={isRemediation}
            enableRotate
            autoRotate={!isFolding && !showCube}
            autoRotateSpeed={0.4}
          />
        </Canvas>

        {/* Success overlay */}
        <AnimatePresence>
          {showCube && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div className="bg-emerald-50 backdrop-blur-sm border border-emerald-200 px-6 py-3 rounded-xl shadow-sm">
                <span className="text-emerald-800 font-bold text-lg">Valid cube net!</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2D Grid + Controls */}
      <div className="w-full bg-slate-50 p-6 border-t border-slate-100">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">
              Select 6 squares to form a cube net
            </h3>
            <span className="text-sm font-mono px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-sm">
              {selectedCells.length}/6
            </span>
          </div>

          {/* The Grid */}
          <div
            className="inline-grid gap-1 mb-4"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            }}
          >
            {Array.from({ length: GRID_SIZE }).map((_, r) =>
              Array.from({ length: GRID_SIZE }).map((_, c) => {
                const isSelected = selectedSet.has(cellKey(r, c));
                const isInvalid = showResult === "invalid" && isSelected;
                return (
                  <button
                    key={cellKey(r, c)}
                    onClick={() => toggleCell(r, c)}
                    disabled={showResult === "valid"}
                    className={`
                      w-11 h-11 sm:w-12 sm:h-12 rounded-lg border-2 transition-all duration-150 
                      ${
                        isInvalid
                          ? "bg-rose-100 border-rose-400 scale-95"
                          : isSelected
                          ? "bg-violet-200 border-violet-500 shadow-md scale-105"
                          : "bg-white border-slate-200 hover:border-violet-300 hover:bg-violet-50/50"
                      }
                      ${showResult === "valid" ? "cursor-not-allowed opacity-60" : "cursor-pointer active:scale-95"}
                    `}
                  />
                );
              })
            )}
          </div>

          {/* Feedback messages */}
          <AnimatePresence>
            {selectedCells.length > 1 && !connected && !showResult && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-3 p-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-sm text-center"
              >
                Squares must be connected edge-to-edge
              </motion.div>
            )}
            {showResult === "invalid" && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-3 p-2.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-sm text-center"
              >
                This shape doesn&apos;t fold into a cube. Try a different arrangement.
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCheck}
              disabled={selectedCells.length !== 6 || !connected || showResult !== null}
              className="flex-1 py-3.5 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-sm active:scale-[0.98]"
            >
              Check Net
            </button>
            <button
              onClick={handleReset}
              className="px-5 py-3.5 bg-white hover:bg-slate-100 text-slate-800 font-medium rounded-xl transition-all border border-slate-200 shadow-sm"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NetFoldingSimulator({ questionId, isRemediation, onComplete }: Props) {
  const spec = useMemo(() => getNetPracticeSpec(questionId), [questionId]);

  if (spec.kind === "mcq") {
    return (
      <NetMcqPanel
        challenge={spec.challenge}
        isRemediation={isRemediation}
        onComplete={onComplete}
        showInlineHint={false}
      />
    );
  }

  return <CubeNetGrid isRemediation={isRemediation} onComplete={onComplete} />;
}
