export function motionPolicy({ reducedMotion = false, saveData = false, width = 1280, lowEnd = false } = {}) {
  const motion = !reducedMotion;
  return { webgl: motion && !saveData && !lowEnd, smooth: motion && width > 800, pinned: motion && width > 800 };
}

// Adaptive quality: 0 full, 1 pixel ratio 1, 2 static poster. Steps down one tier when the measured fps is too low.
export function qualityStep(fps, tier) {
  return fps < 40 && tier < 2 ? tier + 1 : tier;
}
