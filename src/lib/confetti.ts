import confetti from "canvas-confetti";

const palette = ["#7c3aed", "#0d9488", "#0284c7", "#f59e0b", "#10b981"];

/** Subtle burst when the learner gets 3 correct in a row during practice. */
export function fireStreakConfetti(): void {
  if (typeof window === "undefined") return;
  confetti({
    particleCount: 90,
    spread: 62,
    startVelocity: 28,
    gravity: 1.05,
    ticks: 220,
    origin: { x: 0.5, y: 0.72 },
    colors: palette,
    scalar: 0.9,
  });
}

/** Richer celebration when a lesson module is completed. */
export function fireModuleCompleteConfetti(): void {
  if (typeof window === "undefined") return;
  const end = Date.now() + 1400;
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.65 },
      colors: palette,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.65 },
      colors: palette,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  confetti({
    particleCount: 130,
    spread: 100,
    origin: { x: 0.5, y: 0.55 },
    colors: palette,
  });
}
