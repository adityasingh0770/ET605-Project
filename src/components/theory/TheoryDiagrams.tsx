/** Inline wireframe cube for theory — always loads, no remote URL. */
export function WireframeCubeSvg({ className = "w-full max-w-[200px] mx-auto" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="cube-edge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#cube-edge)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        {/* back face */}
        <path d="M38 28 L82 28 L82 72 L38 72 Z" opacity="0.45" />
        {/* front face */}
        <path d="M28 48 L72 48 L72 92 L28 92 Z" />
        {/* connectors */}
        <path d="M38 28 L28 48" />
        <path d="M82 28 L72 48" />
        <path d="M82 72 L72 92" />
        <path d="M38 72 L28 92" />
      </g>
      <text x="60" y="112" textAnchor="middle" className="fill-slate-500 text-[9px] font-sans">
        12 edges · 8 vertices · 6 faces
      </text>
    </svg>
  );
}

/** Clean static isometric dot grid + unit cube outline (no motion). */
export function IsometricGridSvg({ className = "w-full max-w-[220px] mx-auto" }: { className?: string }) {
  const dots: [number, number][] = [];
  for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6; y++) dots.push([15 + x * 14 + y * 7, 85 - x * 4 - y * 11]);
  return (
    <svg className={className} viewBox="0 0 130 100" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <g fill="#94a3b8" opacity="0.45">
        {dots.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="1.4" />
        ))}
      </g>
      <g fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinejoin="round" opacity="0.9">
        <path d="M52 58 L82 42 L98 56 L68 72 Z" />
        <path d="M52 58 L52 76 L68 72 M82 42 L82 60 L98 56" opacity="0.75" />
      </g>
      <g stroke="#0d9488" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6">
        <path d="M52 58 L38 50" />
        <path d="M68 72 L54 64" />
      </g>
    </svg>
  );
}

/**
 * One valid cube net (6 squares) — same topology as the “cross” pattern in the app’s VALID_NETS[0]:
 * centre row of four with one square above and one below the second cell.
 */
export function CubeNetOutlineSvg({ className = "w-full max-w-[200px] mx-auto" }: { className?: string }) {
  const u = 20;
  const ox = 10;
  const oy = 8;
  const squares: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, 2],
    [1, 3],
    [2, 1],
  ];
  return (
    <svg className={className} viewBox="0 0 100 88" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <g fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinejoin="round">
        {squares.map(([r, c], i) => (
          <rect key={i} x={ox + c * u} y={oy + r * u} width={u - 1} height={u - 1} />
        ))}
      </g>
      <text x="50" y="82" textAnchor="middle" className="fill-slate-500 text-[8px] font-sans">
        One of 11 valid cube nets (6 squares)
      </text>
    </svg>
  );
}

export function SliceHintSvg({ className = "w-full max-w-[200px] mx-auto" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <ellipse cx="55" cy="42" rx="28" ry="32" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
      <path d="M20 40 L95 28" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" />
      <text x="100" y="22" className="fill-amber-600 text-[8px] font-sans">
        slice
      </text>
    </svg>
  );
}

export function ShadowHintSvg({ className = "w-full max-w-[200px] mx-auto" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <circle cx="38" cy="30" r="12" fill="#e9d5ff" stroke="#7c3aed" strokeWidth="2" />
      <path d="M52 18 L95 8" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="62" cy="58" rx="22" ry="7" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
      <text x="58" y="55" textAnchor="middle" className="fill-slate-600 text-[7px] font-sans">
        shadow
      </text>
    </svg>
  );
}
