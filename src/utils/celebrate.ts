import confetti from 'canvas-confetti';

const PALETTE = ['#762222', '#f6d9d5', '#ffd875', '#f8f3e9', '#e0406a'];

export function haptic(kind: 'tap' | 'pop' | 'celebrate' = 'tap') {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const patterns: Record<typeof kind, number[]> = {
    tap: [12],
    pop: [18, 25, 28],
    celebrate: [30, 40, 60, 40, 90],
  };
  try {
    navigator.vibrate(patterns[kind]);
  } catch {
    // Ignore on unsupported browsers
  }
}

export function fireConfetti(mode: 'enter' | 'wish' | 'crazy' = 'enter') {
  if (mode === 'enter') {
    confetti({ particleCount: 55, angle: 60, spread: 60, origin: { x: 0.1, y: 0.7 }, colors: PALETTE });
    confetti({ particleCount: 55, angle: 120, spread: 60, origin: { x: 0.9, y: 0.7 }, colors: PALETTE });
    return;
  }

  if (mode === 'wish') {
    confetti({
      particleCount: 85,
      spread: 85,
      startVelocity: 38,
      origin: { y: 0.62 },
      colors: ['#ffd875', '#fff4d6', '#f6d9d5', '#e0406a'],
    });
    return;
  }

  // Crazy multi-burst cannon
  const end = Date.now() + 900;
  const burst = () => {
    confetti({
      particleCount: 36,
      angle: 55 + Math.random() * 20,
      spread: 65,
      origin: { x: 0, y: 0.75 },
      colors: PALETTE,
    });
    confetti({
      particleCount: 36,
      angle: 105 + Math.random() * 20,
      spread: 65,
      origin: { x: 1, y: 0.75 },
      colors: PALETTE,
    });
    if (Date.now() < end) requestAnimationFrame(burst);
  };
  burst();
}
