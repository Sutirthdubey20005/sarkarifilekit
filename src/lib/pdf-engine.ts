import { PDFDocument, PageSizes } from "pdf-lib";

type PdfJsModule = typeof import("pdfjs-dist");

let pdfJsPromise: Promise<PdfJsModule> | null = null;

function assertBrowserEnvironment(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("PDF engine operations can only run in a browser environment.");
  }
}

async function getPdfJs(): Promise<PdfJsModule> {
  assertBrowserEnvironment();

  if (!pdfJsPromise) {
    pdfJsPromise = import("pdfjs-dist").then((pdfjsLib) => {
      if (typeof window !== "undefined") {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      }
      return pdfjsLib;
    });
  }

  return pdfJsPromise;
}

function bytesToPdfResult(pdfBytes: Uint8Array): {
  blob: Blob;
  url: string;
  finalKB: number;
} {
  const blob = new Blob([new Uint8Array(pdfBytes)], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const finalKB = Math.round((blob.size / 1024) * 100) / 100;
  return { blob, url, finalKB };
}

function canvasToJpegBytes(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Uint8Array> {
  return new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error("Failed to encode canvas page as JPEG."));
          return;
        }
        const buffer = await blob.arrayBuffer();
        resolve(new Uint8Array(buffer));
      },
      "image/jpeg",
      quality
    );
  });
}

async function rasterizeImageFileToJpeg(file: File): Promise<Uint8Array> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error(`Unable to decode image file "${file.name}".`));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (width <= 0 || height <= 0) {
      throw new Error(`Image "${file.name}" has invalid dimensions.`);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Failed to acquire 2D canvas context.");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    return await canvasToJpegBytes(canvas, 0.92);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function embedImageFile(pdfDoc: PDFDocument, file: File) {
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  const rawBytes = new Uint8Array(await file.arrayBuffer());

  if (mime === "image/png" || name.endsWith(".png")) {
    try {
      return await pdfDoc.embedPng(rawBytes);
    } catch {
      const fallbackJpg = await rasterizeImageFileToJpeg(file);
      return await pdfDoc.embedJpg(fallbackJpg);
    }
  }

  if (
    mime === "image/jpeg" ||
    mime === "image/jpg" ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg")
  ) {
    try {
      return await pdfDoc.embedJpg(rawBytes);
    } catch {
      const fallbackJpg = await rasterizeImageFileToJpeg(file);
      return await pdfDoc.embedJpg(fallbackJpg);
    }
  }

  // Convert WebP or other browser-decodable raster formats via canvas
  const convertedJpg = await rasterizeImageFileToJpeg(file);
  return await pdfDoc.embedJpg(convertedJpg);
}

/**
 * Converts JPG, PNG, or WebP images into a clean PDF document in the browser.
 */
export async function imagesToPdf(
  files: File[],
  pageSize: "A4" | "ORIGINAL"
): Promise<{ blob: Blob; url: string; finalKB: number; pageCount: number }> {
  assertBrowserEnvironment();

  if (files.length === 0) {
    throw new Error("Select at least one image file to convert to PDF.");
  }

  const pdfDoc = await PDFDocument.create();

  for (const file of files) {
    const embedded = await embedImageFile(pdfDoc, file);

    if (pageSize === "ORIGINAL") {
      const page = pdfDoc.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: embedded.width,
        height: embedded.height,
      });
    } else {
      const [a4Width, a4Height] = PageSizes.A4;
      const page = pdfDoc.addPage([a4Width, a4Height]);
      const margin = 24;
      const maxW = a4Width - margin * 2;
      const maxH = a4Height - margin * 2;
      const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
      const drawWidth = embedded.width * scale;
      const drawHeight = embedded.height * scale;

      page.drawImage(embedded, {
        x: (a4Width - drawWidth) / 2,
        y: (a4Height - drawHeight) / 2,
        width: drawWidth,
        height: drawHeight,
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  const result = bytesToPdfResult(pdfBytes);

  return {
    ...result,
    pageCount: pdfDoc.getPageCount(),
  };
}

/**
 * Merges multiple PDF files sequentially into a single PDF document.
 */
export async function mergePdfs(
  files: File[]
): Promise<{ blob: Blob; url: string; finalKB: number; pageCount: number }> {
  assertBrowserEnvironment();

  if (files.length === 0) {
    throw new Error("Select at least one PDF file to merge.");
  }

  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const srcPdf = await PDFDocument.load(bytes);
    const copiedPages = await mergedPdf.copyPages(
      srcPdf,
      srcPdf.getPageIndices()
    );
    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }
  }

  const pdfBytes = await mergedPdf.save();
  const result = bytesToPdfResult(pdfBytes);

  return {
    ...result,
    pageCount: mergedPdf.getPageCount(),
  };
}

interface RenderedPdfPage {
  canvas: HTMLCanvasElement;
  pointWidth: number;
  pointHeight: number;
}

async function renderPdfPagesAtScale(
  pdfDoc: Awaited<ReturnType<PdfJsModule["getDocument"]>["promise"]>,
  scale: number
): Promise<RenderedPdfPage[]> {
  const rendered: RenderedPdfPage[] = [];

  for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber += 1) {
    const page = await pdfDoc.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(renderViewport.width));
    canvas.height = Math.max(1, Math.round(renderViewport.height));

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Failed to acquire 2D canvas context for PDF rendering.");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      viewport: renderViewport,
    }).promise;

    rendered.push({
      canvas,
      pointWidth: baseViewport.width,
      pointHeight: baseViewport.height,
    });
  }

  return rendered;
}

async function buildPdfFromRenderedPages(
  pages: RenderedPdfPage[],
  jpegQuality: number
): Promise<Uint8Array> {
  const outPdf = await PDFDocument.create();

  for (const pageData of pages) {
    const jpgBytes = await canvasToJpegBytes(pageData.canvas, jpegQuality);
    const embedded = await outPdf.embedJpg(jpgBytes);
    const page = outPdf.addPage([pageData.pointWidth, pageData.pointHeight]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width: pageData.pointWidth,
      height: pageData.pointHeight,
    });
  }

  return outPdf.save();
}

/**
 * Compresses a PDF purely on-device by rendering pages with pdfjs-dist and
 * stepping down DPI (150 -> 110 -> 85) and JPEG quality (0.75 -> 0.55 -> 0.38)
 * until the rebuilt PDF is <= targetMaxKB.
 */
export async function compressPdfToTargetKB(
  file: File,
  targetMaxKB: number
): Promise<{
  blob: Blob;
  url: string;
  finalKB: number;
  passed: boolean;
  warning?: string;
}> {
  assertBrowserEnvironment();

  const pdfjsLib = await getPdfJs();
  const inputBytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data: inputBytes });
  const pdfDoc = await loadingTask.promise;

  const compressionSteps: Array<{ dpi: number; qualities: number[] }> = [
    { dpi: 150, qualities: [0.75, 0.55] },
    { dpi: 110, qualities: [0.55, 0.38] },
    { dpi: 85, qualities: [0.38] },
  ];

  let smallestBytes: Uint8Array | null = null;

  try {
    for (const step of compressionSteps) {
      const renderedPages = await renderPdfPagesAtScale(pdfDoc, step.dpi / 72);

      for (const quality of step.qualities) {
        const candidateBytes = await buildPdfFromRenderedPages(
          renderedPages,
          quality
        );

        if (!smallestBytes || candidateBytes.byteLength < smallestBytes.byteLength) {
          smallestBytes = candidateBytes;
        }

        if (candidateBytes.byteLength / 1024 <= targetMaxKB) {
          const result = bytesToPdfResult(candidateBytes);
          return {
            ...result,
            passed: true,
          };
        }
      }
    }

    if (!smallestBytes) {
      throw new Error("Could not generate compressed PDF output.");
    }

    const result = bytesToPdfResult(smallestBytes);
    return {
      ...result,
      passed: false,
      warning: `Compressed PDF is ${result.finalKB.toFixed(
        1
      )} KB, which still exceeds the ${targetMaxKB} KB target even at 85 DPI. Try splitting multi-page certificates into separate files.`,
    };
  } finally {
    await pdfDoc.cleanup();
    await loadingTask.destroy();
  }
}

/**
 * Unlocks a password-protected PDF (e.g., e-Aadhaar or DigiLocker documents)
 * locally by rendering pages at high resolution (scale 2.0) and exporting a
 * fresh unencrypted PDF.
 */
export async function unlockPdf(
  file: File,
  password: string
): Promise<{ blob: Blob; url: string; finalKB: number }> {
  assertBrowserEnvironment();

  const pdfjsLib = await getPdfJs();
  const inputBytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({
    data: inputBytes,
    password,
  });

  let pdfDoc: Awaited<typeof loadingTask.promise> | null = null;

  try {
    pdfDoc = await loadingTask.promise;
    const renderedPages = await renderPdfPagesAtScale(pdfDoc, 2.0);
    const unlockedBytes = await buildPdfFromRenderedPages(renderedPages, 0.92);
    return bytesToPdfResult(unlockedBytes);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (
      message.toLowerCase().includes("password") ||
      (typeof err === "object" &&
        err !== null &&
        "name" in err &&
        err.name === "PasswordException")
    ) {
      throw new Error(
        "Incorrect PDF password. Please check the password and try again."
      );
    }
    throw err;
  } finally {
    if (pdfDoc) {
      await pdfDoc.cleanup();
    }
    await loadingTask.destroy();
  }
}

export interface ExtractedPdfPageImage {
  pageNumber: number;
  blob: Blob;
  url: string;
  finalKB: number;
  width: number;
  height: number;
  filename: string;
}

/**
 * Extracts every page of a PDF into high-resolution JPG or PNG images
 * directly inside the browser.
 */
export async function pdfToImages(
  file: File,
  format: "image/jpeg" | "image/png" = "image/jpeg",
  scale = 2.0
): Promise<ExtractedPdfPageImage[]> {
  assertBrowserEnvironment();

  const pdfjsLib = await getPdfJs();
  const inputBytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data: inputBytes });
  const pdfDoc = await loadingTask.promise;

  const ext = format === "image/png" ? "png" : "jpg";
  const baseName = file.name.replace(/\.pdf$/i, "") || "document";
  const results: ExtractedPdfPageImage[] = [];

  try {
    const renderedPages = await renderPdfPagesAtScale(pdfDoc, scale);

    for (let i = 0; i < renderedPages.length; i += 1) {
      const { canvas } = renderedPages[i];
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => {
            if (!b) {
              reject(new Error(`Failed to render page ${i + 1}.`));
              return;
            }
            resolve(b);
          },
          format,
          format === "image/jpeg" ? 0.92 : undefined
        );
      });

      results.push({
        pageNumber: i + 1,
        blob,
        url: URL.createObjectURL(blob),
        finalKB: Math.round((blob.size / 1024) * 100) / 100,
        width: canvas.width,
        height: canvas.height,
        filename: `${baseName}-page-${i + 1}.${ext}`,
      });
    }

    return results;
  } finally {
    await pdfDoc.cleanup();
    await loadingTask.destroy();
  }
}
