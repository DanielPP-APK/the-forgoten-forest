/**
 * How many canvas pixels to draw for each pixel of the world. More than one shows the art that has
 * finer pixels. It always divides the scale, so the browser still enlarges by a whole number.
 */
export function sharpnessFor(scale, lowEffects) {
  if (lowEffects) return 1;
  return scale % 2 === 0 ? 2 : scale;
}

/**
 * Pick the largest whole-number scale that still shows the minimum area.
 * All sizes are in physical screen pixels, so Windows display scaling stays crisp.
 */
export function computeView(screenWidth, screenHeight, limits) {
  const fit = Math.min(screenWidth / limits.minWidth, screenHeight / limits.minHeight);
  const scale = Math.max(1, Math.floor(fit));
  return {
    scale,
    width: Math.max(1, Math.min(limits.maxWidth, Math.floor(screenWidth / scale))),
    height: Math.max(1, Math.min(limits.maxHeight, Math.floor(screenHeight / scale)))
  };
}
