"use client";

import type { NetMcqChallenge } from "@/lib/netMcqData";

function TextFourOptions({
  options,
  selected,
  onSelect,
  disabled,
}: {
  options: [string, string, string, string];
  selected: number | null;
  onSelect: (i: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="grid gap-2">
      {options.map((t, i) => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(i)}
          className={`text-left px-4 py-3 rounded-xl border text-sm leading-relaxed ${
            selected === i
              ? "border-violet-500 bg-violet-50 shadow-sm"
              : "border-slate-200 bg-white hover:border-violet-300 text-slate-800 shadow-sm"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function CylinderOptions({ selected, onSelect, disabled }: { selected: number | null; onSelect: (i: number) => void; disabled: boolean }) {
  const opt = (i: number, node: React.ReactNode) => (
    <button
      type="button"
      key={i}
      disabled={disabled}
      onClick={() => onSelect(i)}
      className={`rounded-xl border-2 p-3 flex items-center justify-center min-h-[100px] transition-all ${
        selected === i
          ? "border-violet-500 bg-violet-50 ring-2 ring-violet-200"
          : "border-slate-200 bg-white hover:border-violet-300 shadow-sm"
      }`}
    >
      <svg width="120" height="72" viewBox="0 0 120 72" className="text-violet-500">
        {node}
      </svg>
    </button>
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      {opt(
        0,
        <>
          <ellipse cx="24" cy="36" rx="12" ry="12" fill="currentColor" opacity="0.5" stroke="#6366f1" />
          <rect x="36" y="24" width="48" height="24" fill="currentColor" opacity="0.35" stroke="#6366f1" />
          <ellipse cx="96" cy="36" rx="12" ry="12" fill="currentColor" opacity="0.5" stroke="#6366f1" />
        </>
      )}
      {opt(
        1,
        <>
          <ellipse cx="36" cy="24" rx="12" ry="12" fill="currentColor" opacity="0.5" stroke="#6366f1" />
          <ellipse cx="36" cy="48" rx="12" ry="12" fill="currentColor" opacity="0.5" stroke="#6366f1" />
          <rect x="52" y="28" width="40" height="16" fill="currentColor" opacity="0.25" stroke="#6366f1" />
        </>
      )}
      {opt(
        2,
        <>
          <rect x="28" y="24" width="64" height="24" fill="currentColor" opacity="0.35" stroke="#6366f1" />
        </>
      )}
      {opt(
        3,
        <>
          <ellipse cx="28" cy="36" rx="10" ry="10" fill="currentColor" opacity="0.5" stroke="#6366f1" />
          <ellipse cx="52" cy="36" rx="10" ry="10" fill="currentColor" opacity="0.5" stroke="#6366f1" />
          <rect x="64" y="26" width="40" height="20" fill="currentColor" opacity="0.35" stroke="#6366f1" />
        </>
      )}
    </div>
  );
}

function TetrahedronOptions({ selected, onSelect, disabled }: { selected: number | null; onSelect: (i: number) => void; disabled: boolean }) {
  const tri = (points: string) => <polygon points={points} fill="currentColor" opacity="0.45" stroke="#6366f1" strokeWidth="1.5" />;
  const btn = (i: number, el: React.ReactNode) => (
    <button
      type="button"
      key={i}
      disabled={disabled}
      onClick={() => onSelect(i)}
      className={`rounded-xl border-2 p-3 flex items-center justify-center min-h-[100px] ${
        selected === i
          ? "border-violet-500 bg-violet-50 ring-2 ring-violet-200"
          : "border-slate-200 bg-white hover:border-violet-300 shadow-sm"
      }`}
    >
      <svg width="120" height="90" viewBox="0 0 120 90" className="text-violet-500">
        {el}
      </svg>
    </button>
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      {btn(
        0,
        <>
          <rect x="30" y="25" width="22" height="22" fill="currentColor" opacity="0.4" stroke="#6366f1" />
          <rect x="52" y="25" width="22" height="22" fill="currentColor" opacity="0.4" stroke="#6366f1" />
          <rect x="41" y="47" width="22" height="22" fill="currentColor" opacity="0.4" stroke="#6366f1" />
          <rect x="63" y="47" width="22" height="22" fill="currentColor" opacity="0.4" stroke="#6366f1" />
        </>
      )}
      {btn(
        1,
        <>
          {tri("60,12 95,52 25,52")}
          {tri("60,52 90,82 30,82")}
          {tri("35,52 60,52 47,72")}
          {tri("60,52 85,52 73,72")}
        </>
      )}
      {btn(
        2,
        <>
          {tri("60,20 95,70 25,70")}
          {tri("60,70 95,82 25,82")}
        </>
      )}
      {btn(
        3,
        <>
          {tri("40,20 80,20 60,55")}
          {tri("20,55 100,55 60,85")}
          {tri("30,40 70,40 50,65")}
        </>
      )}
    </div>
  );
}

export function NetMcqOptionGroup({
  challenge,
  selected,
  onSelect,
  disabled,
}: {
  challenge: NetMcqChallenge;
  selected: number | null;
  onSelect: (i: number) => void;
  disabled: boolean;
}) {
  if (challenge.textOptions) {
    return <TextFourOptions options={challenge.textOptions} selected={selected} onSelect={onSelect} disabled={disabled} />;
  }
  switch (challenge.id) {
    case "cylinder_1":
      return <CylinderOptions selected={selected} onSelect={onSelect} disabled={disabled} />;
    case "tetrahedron_1":
      return <TetrahedronOptions selected={selected} onSelect={onSelect} disabled={disabled} />;
    default:
      return (
        <p className="text-slate-600 text-sm text-center py-4">
          Use the four choices below if this question shows text options; refresh if diagrams are missing.
        </p>
      );
  }
}
