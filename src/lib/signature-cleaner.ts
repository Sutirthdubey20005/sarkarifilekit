/**
 * Cleans a scanned or photographed signature on a canvas by removing paper
 * grain/shadows above a luminance threshold and boosting ink contrast toward
 * crisp black while preserving anti-aliased stroke edges.
 *
 * Runs 100% locally in the browser using Canvas 2D pixel manipulation.
 */
export function whitenSignature(
  canvas: HTMLCanvasElement,
  threshold = 175
): HTMLCanvasElement {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("whitenSignature can only run in a browser environment.");
  }

  if (canvas.width <= 0 || canvas.height <= 0) {
    throw new Error("Cannot whiten signature on an empty canvas.");
  }

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Failed to acquire 2D canvas context for signature cleaning.");
  }

  const clampedThreshold = Math.min(254, Math.max(1, threshold));
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;

  const crispInk = 15;
  const inkRange = 255 - crispInk;

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255;

    // Composite partially transparent pixels against white so transparent PNG
    // backgrounds are treated as white rather than dark ink.
    const r = data[i] * alpha + 255 * (1 - alpha);
    const g = data[i + 1] * alpha + 255 * (1 - alpha);
    const b = data[i + 2] * alpha + 255 * (1 - alpha);

    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

    if (luminance >= clampedThreshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    } else {
      // Smooth non-linear contrast curve: pulls ink strokes cleanly toward
      // (15, 15, 15) while preserving anti-aliased edge transitions near threshold.
      const normalized = luminance / clampedThreshold;
      const curved = Math.pow(normalized, 2.8);
      const value = Math.round(crispInk + inkRange * curved);

      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}
