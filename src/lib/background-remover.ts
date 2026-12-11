import { whitenSignature } from "./signature-cleaner";

export type BackgroundCleanMode = "portrait" | "shadow";

export interface BackgroundCleanOptions {
  mode: BackgroundCleanMode;
  tolerance?: number; // 15..95 for portrait flood-fill; 120..220 for shadow threshold
  format?: "image/jpeg" | "image/png";
}

export interface BackgroundCleanResult {
  blob: Blob;
  url: string;
  finalKB: number;
  width: number;
  height: number;
  format: "image/jpeg" | "image/png";
}

function assertBrowser(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("Background cleaner can only run in a browser.");
  }
}

async function decodeImageToCanvas(file: File): Promise<HTMLCanvasElement> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image file."));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (width <= 0 || height <= 0) {
      throw new Error("Image has invalid dimensions.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Failed to acquire 2D canvas context.");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function cleanPortraitBorderToWhite(
  canvas: HTMLCanvasElement,
  tolerance: number
): void {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  const { width, height } = canvas;
  const imageData = ctx.getImageData(0, 0, width, height);
  const { data } = imageData;

  // Estimate average background RGB from top corners & upper side edges
  const sampleCoords: Array<[number, number]> = [
    [0, 0],
    [width - 1, 0],
    [Math.floor(width * 0.1), 0],
    [Math.floor(width * 0.9), 0],
    [0, Math.floor(height * 0.25)],
    [width - 1, Math.floor(height * 0.25)],
  ];

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const [sx, sy] of sampleCoords) {
    const idx = (sy * width + sx) * 4;
    sumR += data[idx];
    sumG += data[idx + 1];
    sumB += data[idx + 2];
  }

  const bgR = sumR / sampleCoords.length;
  const bgG = sumG / sampleCoords.length;
  const bgB = sumB / sampleCoords.length;

  const maxDistSq = tolerance * tolerance * 3;
  const featherDistSq = (tolerance + 14) * (tolerance + 14) * 3;

  const totalPixels = width * height;
  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const pos = y * width + x;
    if (visited[pos]) return;
    visited[pos] = 1;

    const idx = pos * 4;
    const dr = data[idx] - bgR;
    const dg = data[idx + 1] - bgG;
    const db = data[idx + 2] - bgB;
    const distSq = dr * dr + dg * dg + db * db;

    if (distSq <= featherDistSq) {
      queue[tail++] = pos;
    }
  };

  // Seed flood-fill from top, left, and right edges (avoid bottom shirt edge)
  for (let x = 0; x < width; x += 1) {
    enqueueIfBg(x, 0);
  }
  for (let y = 0; y < Math.floor(height * 0.85); y += 1) {
    enqueueIfBg(0, y);
    enqueueIfBg(width - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;

    const dr = data[idx] - bgR;
    const dg = data[idx + 1] - bgG;
    const db = data[idx + 2] - bgB;
    const distSq = dr * dr + dg * dg + db * db;

    if (distSq <= maxDistSq) {
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = 255;
    } else {
      // Soft feather blend on edge pixels
      const t =
        (Math.sqrt(distSq) - Math.sqrt(maxDistSq)) /
        Math.max(1, Math.sqrt(featherDistSq) - Math.sqrt(maxDistSq));
      const keep = Math.min(1, Math.max(0, t));
      data[idx] = Math.round(data[idx] * keep + 255 * (1 - keep));
      data[idx + 1] = Math.round(data[idx + 1] * keep + 255 * (1 - keep));
      data[idx + 2] = Math.round(data[idx + 2] * keep + 255 * (1 - keep));
      data[idx + 3] = 255;
      continue;
    }

    const x = pos % width;
    const y = (pos - x) / width;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x < width - 1) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y < height - 1) enqueueIfBg(x, y + 1);
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Cleans image background to pure white client-side:
 * - "shadow": luminance-based paper & notebook shadow removal (signatures/scans)
 * - "portrait": border flood-fill with soft edge feathering (ID & passport photos)
 */
export async function cleanImageBackground(
  file: File,
  options: BackgroundCleanOptions
): Promise<BackgroundCleanResult> {
  assertBrowser();

  const canvas = await decodeImageToCanvas(file);

  if (options.mode === "shadow") {
    whitenSignature(canvas, options.tolerance ?? 175);
  } else {
    cleanPortraitBorderToWhite(canvas, options.tolerance ?? 42);
  }

  const format = options.format ?? "image/jpeg";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) {
          reject(new Error("Failed to encode cleaned image."));
          return;
        }
        resolve(b);
      },
      format,
      format === "image/jpeg" ? 0.92 : undefined
    );
  });

  const url = URL.createObjectURL(blob);
  const finalKB = Math.round((blob.size / 1024) * 100) / 100;

  return {
    blob,
    url,
    finalKB,
    width: canvas.width,
    height: canvas.height,
    format,
  };
}
