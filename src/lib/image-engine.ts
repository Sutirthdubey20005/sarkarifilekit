import { Pica } from "pica";
import { whitenSignature } from "./signature-cleaner";

export interface ImageProcessOptions {
  width?: number;
  height?: number;
  unit?: "px" | "cm" | "mm";
  dpi?: number;
  format: "image/jpeg" | "image/png" | "image/webp";
  minKB?: number;
  maxKB?: number;
  cropAreaPixels?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  whitenSig?: boolean;
  whitenThreshold?: number;
  nameDateStrip?: {
    name: string;
    date: string;
  };
}

export interface ProcessedImageResult {
  blob: Blob;
  url: string;
  finalKB: number;
  width: number;
  height: number;
  format: string;
  passed: boolean;
  warning?: string;
}

interface LoadedImage {
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}

let picaInstance: Pica | null = null;

function assertBrowserEnvironment(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("processImage can only run in a browser environment.");
  }
}

function getPica(): Pica {
  if (!picaInstance) {
    picaInstance = new Pica();
  }
  return picaInstance;
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function get2DContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Failed to acquire 2D canvas context.");
  }
  return ctx;
}

async function loadImageViaElement(file: File): Promise<LoadedImage> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("Failed to decode image file in browser."));
      element.src = objectUrl;
    });

    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function loadImageSource(file: File): Promise<LoadedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement if createImageBitmap fails on a format/device
    }
  }

  return loadImageViaElement(file);
}

function toPixelDimension(
  value: number,
  unit: "px" | "cm" | "mm",
  dpi: number
): number {
  let pixels = value;
  if (unit === "cm") {
    pixels = (value / 2.54) * dpi;
  } else if (unit === "mm") {
    pixels = (value / 25.4) * dpi;
  }
  return Math.max(1, Math.round(pixels));
}

function resolveTargetDimensions(
  cropWidth: number,
  cropHeight: number,
  options: ImageProcessOptions
): { width: number; height: number } {
  const unit = options.unit ?? "px";
  const dpi = options.dpi && options.dpi > 0 ? options.dpi : 200;

  const hasWidth = options.width !== undefined && options.width > 0;
  const hasHeight = options.height !== undefined && options.height > 0;

  if (hasWidth && hasHeight) {
    return {
      width: toPixelDimension(options.width!, unit, dpi),
      height: toPixelDimension(options.height!, unit, dpi),
    };
  }

  if (hasWidth) {
    const width = toPixelDimension(options.width!, unit, dpi);
    const height = Math.max(1, Math.round(width * (cropHeight / cropWidth)));
    return { width, height };
  }

  if (hasHeight) {
    const height = toPixelDimension(options.height!, unit, dpi);
    const width = Math.max(1, Math.round(height * (cropWidth / cropHeight)));
    return { width, height };
  }

  return {
    width: Math.max(1, Math.round(cropWidth)),
    height: Math.max(1, Math.round(cropHeight)),
  };
}

function cropToCanvas(
  source: ImageBitmap | HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  cropAreaPixels?: ImageProcessOptions["cropAreaPixels"],
  fillWhiteBackground = false
): HTMLCanvasElement {
  const rawX = cropAreaPixels ? Math.round(cropAreaPixels.x) : 0;
  const rawY = cropAreaPixels ? Math.round(cropAreaPixels.y) : 0;
  const sx = Math.min(Math.max(0, rawX), Math.max(0, srcWidth - 1));
  const sy = Math.min(Math.max(0, rawY), Math.max(0, srcHeight - 1));

  const requestedW = cropAreaPixels
    ? Math.round(cropAreaPixels.width)
    : srcWidth;
  const requestedH = cropAreaPixels
    ? Math.round(cropAreaPixels.height)
    : srcHeight;

  const sw = Math.max(1, Math.min(srcWidth - sx, requestedW));
  const sh = Math.max(1, Math.min(srcHeight - sy, requestedH));

  const canvas = createCanvas(sw, sh);
  const ctx = get2DContext(canvas);

  if (fillWhiteBackground) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, sw, sh);
  }

  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  return canvas;
}

function renderNameDateStrip(
  canvas: HTMLCanvasElement,
  stripHeight: number,
  name: string,
  date: string
): void {
  const ctx = get2DContext(canvas);
  const { width, height } = canvas;
  const stripY = height - stripHeight;

  // Pure white bottom strip
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, stripY, width, stripHeight);

  // Thin crisp top border separating photo from strip
  const borderThickness = Math.max(1, Math.round(height * 0.004));
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, stripY, width, borderThickness);

  const lines: string[] = [];
  if (name) {
    lines.push(name);
  }
  if (date) {
    lines.push(`DOP: ${date}`);
  }

  if (lines.length === 0) {
    return;
  }

  const maxTextWidth = width * 0.92;
  const usableHeight = Math.max(1, stripHeight - borderThickness);
  const initialFontSize =
    lines.length === 2
      ? Math.floor(usableHeight * 0.34)
      : Math.floor(usableHeight * 0.45);

  let fontSize = Math.max(8, initialFontSize);

  while (fontSize > 8) {
    ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    const fitsAll = lines.every(
      (line) => ctx.measureText(line).width <= maxTextWidth
    );
    if (fitsAll) {
      break;
    }
    fontSize -= 1;
  }

  ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
  ctx.fillStyle = "#000000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const centerX = width / 2;
  const textAreaTop = stripY + borderThickness;

  if (lines.length === 1) {
    ctx.fillText(lines[0], centerX, textAreaTop + usableHeight / 2, maxTextWidth);
  } else {
    const lineGap = Math.max(2, Math.round(fontSize * 0.22));
    const totalTextHeight = fontSize * 2 + lineGap;
    const firstLineY =
      textAreaTop + (usableHeight - totalTextHeight) / 2 + fontSize / 2;
    const secondLineY = firstLineY + fontSize + lineGap;

    ctx.fillText(lines[0], centerX, firstLineY, maxTextWidth);
    ctx.fillText(lines[1], centerX, secondLineY, maxTextWidth);
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ImageProcessOptions["format"],
  quality?: number
): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to encode image as ${format}.`));
          return;
        }
        resolve(blob);
      },
      format,
      quality
    );
  });
}

async function encodeWithSizeTarget(
  canvas: HTMLCanvasElement,
  format: ImageProcessOptions["format"],
  minKB?: number,
  maxKB?: number
): Promise<Blob> {
  const isLossy = format === "image/jpeg" || format === "image/webp";

  if (!isLossy) {
    return canvasToBlob(canvas, format);
  }

  if (maxKB === undefined) {
    const defaultBlob = await canvasToBlob(canvas, format, 0.92);
    if (minKB !== undefined && defaultBlob.size / 1024 < minKB) {
      return canvasToBlob(canvas, format, 0.95);
    }
    return defaultBlob;
  }

  let low = 0.05;
  let high = 0.95;
  let bestValidBlob: Blob | null = null;
  let smallestBlob: Blob | null = null;

  // 8-step binary search over [0.05, 0.95] to find the highest quality <= maxKB
  for (let step = 0; step < 8; step += 1) {
    const mid = (low + high) / 2;
    const blob = await canvasToBlob(canvas, format, mid);
    const sizeKB = blob.size / 1024;

    if (!smallestBlob || blob.size < smallestBlob.size) {
      smallestBlob = blob;
    }

    if (sizeKB <= maxKB) {
      bestValidBlob = blob;
      low = mid;
    } else {
      high = mid;
    }
  }

  // If even ~0.0535 was over maxKB, check exact minimum quality 0.05
  if (!bestValidBlob) {
    const minQualityBlob = await canvasToBlob(canvas, format, 0.05);
    if (minQualityBlob.size / 1024 <= maxKB) {
      return minQualityBlob;
    }
    return !smallestBlob || minQualityBlob.size < smallestBlob.size
      ? minQualityBlob
      : smallestBlob;
  }

  // If we fit under maxKB but landed just shy of minKB, also try 0.95 ceiling
  if (minKB !== undefined && bestValidBlob.size / 1024 < minKB) {
    const maxQualityBlob = await canvasToBlob(canvas, format, 0.95);
    if (
      maxQualityBlob.size / 1024 <= maxKB &&
      maxQualityBlob.size > bestValidBlob.size
    ) {
      return maxQualityBlob;
    }
  }

  return bestValidBlob;
}

/**
 * Processes an image completely client-side: crops, optionally whitens
 * signatures, resizes with Pica Lanczos3, optionally renders a bottom Name/DOP
 * strip, and binary-searches lossy quality to meet exact exam KB constraints.
 */
export async function processImage(
  file: File,
  options: ImageProcessOptions
): Promise<ProcessedImageResult> {
  assertBrowserEnvironment();

  const loaded = await loadImageSource(file);

  try {
    if (loaded.width <= 0 || loaded.height <= 0) {
      throw new Error("Loaded image has invalid zero dimensions.");
    }

    const fillWhite = options.format === "image/jpeg" || Boolean(options.whitenSig);
    const croppedCanvas = cropToCanvas(
      loaded.source,
      loaded.width,
      loaded.height,
      options.cropAreaPixels,
      fillWhite
    );

    if (options.whitenSig) {
      whitenSignature(croppedCanvas, options.whitenThreshold);
    }

    const target = resolveTargetDimensions(
      croppedCanvas.width,
      croppedCanvas.height,
      options
    );

    const trimmedName = options.nameDateStrip?.name?.trim() ?? "";
    const trimmedDate = options.nameDateStrip?.date?.trim() ?? "";
    const hasStrip = trimmedName.length > 0 || trimmedDate.length > 0;

    const pica = getPica();
    const outputCanvas = createCanvas(target.width, target.height);

    if (hasStrip) {
      const stripHeight = Math.max(1, Math.round(target.height * 0.18));
      const photoHeight = Math.max(1, target.height - stripHeight);
      const photoCanvas = createCanvas(target.width, photoHeight);

      await pica.resize(croppedCanvas, photoCanvas, {
        filter: "lanczos3",
      });

      const outCtx = get2DContext(outputCanvas);
      outCtx.fillStyle = "#FFFFFF";
      outCtx.fillRect(0, 0, target.width, target.height);
      outCtx.drawImage(photoCanvas, 0, 0);

      renderNameDateStrip(outputCanvas, stripHeight, trimmedName, trimmedDate);
    } else {
      await pica.resize(croppedCanvas, outputCanvas, {
        filter: "lanczos3",
      });
    }

    const blob = await encodeWithSizeTarget(
      outputCanvas,
      options.format,
      options.minKB,
      options.maxKB
    );

    const exactKB = blob.size / 1024;
    const finalKB = Math.round(exactKB * 100) / 100;

    let passed = true;
    let warning: string | undefined;

    if (options.maxKB !== undefined && exactKB > options.maxKB) {
      passed = false;
      warning = `Output file is ${exactKB.toFixed(1)} KB, which exceeds the ${options.maxKB} KB limit${
        options.format === "image/png"
          ? " (PNG is lossless; try JPEG or smaller dimensions)."
          : " even at minimum compression quality. Try smaller dimensions."
      }`;
    } else if (options.minKB !== undefined && exactKB < options.minKB) {
      passed = false;
      warning = `Output file is ${exactKB.toFixed(1)} KB, which is below the ${options.minKB} KB minimum even at maximum quality. Try higher dimensions or DPI.`;
    }

    const url = URL.createObjectURL(blob);

    return {
      blob,
      url,
      finalKB,
      width: target.width,
      height: target.height,
      format: options.format,
      passed,
      warning,
    };
  } finally {
    loaded.cleanup();
  }
}
