/** Stylised isometric cube mark for the tutor header (SVG, no external assets). */
export function AppLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="logo-v" x1="6" y1="8" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7c3aed" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <path
        d="M20 4L34 12V28L20 36L6 28V12L20 4Z"
        stroke="url(#logo-v)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="white"
        className="drop-shadow-sm"
      />
      <path
        d="M6 12L20 20L34 12M20 20V36"
        stroke="url(#logo-v)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M13 16L20 12L27 16M13 24L20 28L27 24"
        stroke="#0284c7"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
