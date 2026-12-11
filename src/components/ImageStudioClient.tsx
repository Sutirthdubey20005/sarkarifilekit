"use client";

import { useEffect, useRef, useState } from "react";
import type { Area } from "react-easy-crop";
import { processImage, type ProcessedImageResult } from "@/lib/image-engine";
import { ImageCropper } from "./ImageCropper";
import { ValidationBadge } from "./ValidationBadge";

type UnitType = "px" | "cm" | "mm";
type ImageFormat = "image/jpeg" | "image/png" | "image/webp";

interface QuickPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  unit: UnitType;
  dpi: number;
  minKB: number;
  maxKB: number;
  format: ImageFormat;
  whitenSig?: boolean;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    id: "20kb",
    label: "20 KB",
    width: 200,
    height: 230,
    unit: "px",
    dpi: 200,
    minKB: 5,
    maxKB: 20,
    format: "image/jpeg",
  },
  {
    id: "50kb",
    label: "50 KB",
    width: 350,
    height: 450,
    unit: "px",
    dpi: 200,
    minKB: 10,
    maxKB: 50,
    format: "image/jpeg",
  },
  {
    id: "100kb",
    label: "100 KB",
    width: 413,
    height: 531,
    unit: "px",
    dpi: 200,
    minKB: 10,
    maxKB: 100,
    format: "image/jpeg",
  },
  {
    id: "200kb",
    label: "200 KB",
    width: 550,
    height: 700,
    unit: "px",
    dpi: 200,
    minKB: 10,
    maxKB: 200,
    format: "image/jpeg",
  },
  {
    id: "passport-35x45",
    label: "Passport 3.5×4.5cm",
    width: 3.5,
    height: 4.5,
    unit: "cm",
    dpi: 200,
    minKB: 20,
    maxKB: 100,
    format: "image/jpeg",
  },
  {
    id: "sig-4x2",
    label: "Signature 4×2cm (10–20 KB)",
    width: 4,
    height: 2,
    unit: "cm",
    dpi: 200,
    minKB: 10,
    maxKB: 20,
    format: "image/jpeg",
    whitenSig: true,
  },
  {
    id: "bpsc-photo",
    label: "BPSC Photo (250×250px, ≤25 KB)",
    width: 250,
    height: 250,
    unit: "px",
    dpi: 200,
    minKB: 5,
    maxKB: 25,
    format: "image/jpeg",
  },
  {
    id: "csbc-photo",
    label: "CSBC Bihar (15–25 KB)",
    width: 350,
    height: 450,
    unit: "px",
    dpi: 200,
    minKB: 15,
    maxKB: 25,
    format: "image/jpeg",
  },
];

const CROP_RATIOS = [
  { id: "match", label: "Match Target", ratio: null },
  { id: "passport", label: "Passport (3.5:4.5)", ratio: 3.5 / 4.5 },
  { id: "square", label: "Square (1:1)", ratio: 1 },
  { id: "sig", label: "Signature (2:1)", ratio: 2 },
  { id: "postcard", label: "Postcard (4:6)", ratio: 4 / 6 },
] as const;

interface ImageStudioClientProps {
  defaultMode: "photo" | "signature";
}

export function ImageStudioClient({ defaultMode }: ImageStudioClientProps) {
  const isSigDefault = defaultMode === "signature";

  const [activePresetId, setActivePresetId] = useState<string>(
    isSigDefault ? "sig-4x2" : "passport-35x45"
  );
  const [width, setWidth] = useState<number>(isSigDefault ? 4 : 3.5);
  const [height, setHeight] = useState<number>(isSigDefault ? 2 : 4.5);
  const [unit, setUnit] = useState<UnitType>("cm");
  const [dpi, setDpi] = useState<100 | 200 | 300>(200);
  const [minKB, setMinKB] = useState<string>(isSigDefault ? "10" : "20");
  const [maxKB, setMaxKB] = useState<string>(isSigDefault ? "20" : "100");
  const [format, setFormat] = useState<ImageFormat>("image/jpeg");

  const [whitenSig, setWhitenSig] = useState<boolean>(isSigDefault);
  const [whitenThreshold, setWhitenThreshold] = useState<number>(175);
  const [stripName, setStripName] = useState<string>("");
  const [stripDate, setStripDate] = useState<string>("");

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceDims, setSourceDims] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [cropAreaPixels, setCropAreaPixels] = useState<Area | null>(null);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedImageResult | null>(null);
  const [cropRatioId, setCropRatioId] = useState<string>("match");

  const urlsRef = useRef<{ src: string | null; out: string | null }>({
    src: null,
    out: null,
  });

  useEffect(() => {
    urlsRef.current = { src: sourceUrl, out: result?.url ?? null };
  }, [sourceUrl, result]);

  useEffect(() => {
    return () => {
      if (urlsRef.current.src) URL.revokeObjectURL(urlsRef.current.src);
      if (urlsRef.current.out) URL.revokeObjectURL(urlsRef.current.out);
    };
  }, []);

  const applyPreset = (preset: QuickPreset) => {
    setActivePresetId(preset.id);
    setWidth(preset.width);
    setHeight(preset.height);
    setUnit(preset.unit);
    setDpi(preset.dpi as 100 | 200 | 300);
    setMinKB(String(preset.minKB));
    setMaxKB(String(preset.maxKB));
    setFormat(preset.format);
    if (preset.whitenSig !== undefined) {
      setWhitenSig(preset.whitenSig);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (result?.url) URL.revokeObjectURL(result.url);

    const nextUrl = URL.createObjectURL(file);
    setSourceFile(file);
    setSourceUrl(nextUrl);
    setCropAreaPixels(null);
    setResult(null);
    setError(null);

    const img = new Image();
    img.onload = () => {
      setSourceDims({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
      });
    };
    img.src = nextUrl;
  };

  const handleProcess = async () => {
    if (!sourceFile) return;

    setIsProcessing(true);
    setError(null);

    try {
      const parsedMin = minKB.trim() ? Number(minKB) : undefined;
      const parsedMax = maxKB.trim() ? Number(maxKB) : undefined;

      const processed = await processImage(sourceFile, {
        width: width > 0 ? width : undefined,
        height: height > 0 ? height : undefined,
        unit,
        dpi,
        format,
        minKB:
          parsedMin !== undefined && !Number.isNaN(parsedMin)
            ? parsedMin
            : undefined,
        maxKB:
          parsedMax !== undefined && !Number.isNaN(parsedMax)
            ? parsedMax
            : undefined,
        cropAreaPixels: cropAreaPixels ?? undefined,
        whitenSig,
        whitenThreshold,
        nameDateStrip:
          stripName.trim() || stripDate.trim()
            ? { name: stripName, date: stripDate }
            : undefined,
      });

      if (result?.url) URL.revokeObjectURL(result.url);
      setResult(processed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to process image."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const targetAspect = width > 0 && height > 0 ? width / height : 3.5 / 4.5;
  const selectedCropRatio =
    CROP_RATIOS.find((r) => r.id === cropRatioId)?.ratio ?? targetAspect;
  const aspect = selectedCropRatio;
  const fileExt =
    format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
              100% Client-Side Studio
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isSigDefault
                ? "Signature Cleaner & Resizer Studio"
                : "Photo Resizer & Format Studio"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isSigDefault
                ? "Whiten notebook backgrounds, boost ink contrast, and compress signatures to exact KB limits."
                : "Crop, resize by px/cm/mm, add a Name & DOP strip, and hit exact exam KB limits offline."}
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick Presets
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Settings Grid */}
        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">Width</span>
            <input
              type="number"
              min={0.1}
              step="any"
              value={width}
              onChange={(e) => {
                setActivePresetId("custom");
                setWidth(Number(e.target.value));
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">Height</span>
            <input
              type="number"
              min={0.1}
              step="any"
              value={height}
              onChange={(e) => {
                setActivePresetId("custom");
                setHeight(Number(e.target.value));
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">Unit</span>
            <select
              value={unit}
              onChange={(e) => {
                setActivePresetId("custom");
                setUnit(e.target.value as UnitType);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="px">Pixels (px)</option>
              <option value="cm">Centimeters (cm)</option>
              <option value="mm">Millimeters (mm)</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">DPI</span>
            <select
              value={dpi}
              onChange={(e) => {
                setActivePresetId("custom");
                setDpi(Number(e.target.value) as 100 | 200 | 300);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value={100}>100 DPI</option>
              <option value={200}>200 DPI</option>
              <option value={300}>300 DPI</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Min Size (KB)
            </span>
            <input
              type="number"
              min={0}
              value={minKB}
              onChange={(e) => {
                setActivePresetId("custom");
                setMinKB(e.target.value);
              }}
              placeholder="Optional"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Max Size (KB)
            </span>
            <input
              type="number"
              min={1}
              value={maxKB}
              onChange={(e) => {
                setActivePresetId("custom");
                setMaxKB(e.target.value);
              }}
              placeholder="Optional"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-semibold text-slate-700">
              Output Format
            </span>
            <select
              value={format}
              onChange={(e) => {
                setActivePresetId("custom");
                setFormat(e.target.value as ImageFormat);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="image/jpeg">JPG / JPEG (Recommended for Exams)</option>
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/webp">WebP</option>
            </select>
          </label>
        </div>

        {/* Signature Whitener + Name/DOP Strip Options */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="text-sm font-semibold text-slate-900">
                  Signature Paper Whitener
                </span>
                <p className="text-xs text-slate-500">
                  Removes grey notebook shadows &amp; sharpens ink strokes
                </p>
              </div>
              <input
                type="checkbox"
                checked={whitenSig}
                onChange={(e) => setWhitenSig(e.target.checked)}
                className="h-4 w-4 accent-[#1D4ED8]"
              />
            </label>

            {whitenSig && (
              <label className="mt-3 block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Luminance Threshold</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {whitenThreshold}
                  </span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={220}
                  value={whitenThreshold}
                  onChange={(e) => setWhitenThreshold(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#1D4ED8]"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>120 (Stronger Ink)</span>
                  <span>175 (Balanced)</span>
                  <span>220 (Cleaner Paper)</span>
                </div>
              </label>
            )}
          </div>

          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Name Strip (Optional)
              </span>
              <input
                type="text"
                placeholder="e.g. PRIYA VERMA"
                value={stripName}
                onChange={(e) => setStripName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Date of Photo / DOP
              </span>
              <input
                type="text"
                placeholder="e.g. 12-03-2026"
                value={stripDate}
                onChange={(e) => setStripDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Upload Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="sr-only"
              onChange={(e) => {
                handleFileChange(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
            {sourceFile ? "Choose Another Image" : "Upload Photo or Signature"}
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
            <input
              type="file"
              accept="image/*"
              capture={isSigDefault ? "environment" : "user"}
              className="sr-only"
              onChange={(e) => {
                handleFileChange(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
            Camera Capture
          </label>

          {sourceFile && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleProcess}
              className="inline-flex items-center rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? "Processing..." : "Generate Output"}
            </button>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}

        {/* Interactive Cropper + Side-by-Side Before/After */}
        {sourceUrl && (
          <div className="mt-6 space-y-6">
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-800">
                  1. Adjust Crop Area (Passport &amp; Custom Ratios)
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {CROP_RATIOS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setCropRatioId(r.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        cropRatioId === r.id
                          ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              <ImageCropper
                imageSrc={sourceUrl}
                aspect={aspect}
                onCropComplete={setCropAreaPixels}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Before */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Before (Original)
                  </span>
                  {sourceFile && (
                    <span className="font-mono text-xs text-slate-700">
                      {(sourceFile.size / 1024).toFixed(1)} KB
                      {sourceDims
                        ? ` · ${sourceDims.width}×${sourceDims.height} px`
                        : ""}
                    </span>
                  )}
                </div>
                <div className="flex min-h-52 items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sourceUrl}
                    alt="Original upload preview"
                    className="max-h-60 rounded object-contain"
                  />
                </div>
              </div>

              {/* After */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    After (Processed Output)
                  </span>
                </div>

                {result ? (
                  <div className="space-y-4">
                    <ValidationBadge
                      passed={result.passed}
                      finalKB={result.finalKB}
                      width={result.width}
                      height={result.height}
                      format={result.format}
                      warning={result.warning}
                    />

                    <div className="flex min-h-52 items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={result.url}
                        alt="Processed output preview"
                        className="max-h-60 rounded object-contain"
                      />
                    </div>

                    <a
                      href={result.url}
                      download={`sarkarifilekit-${
                        isSigDefault ? "signature" : "photo"
                      }.${fileExt}`}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
                    >
                      Download Output ({result.finalKB.toFixed(1)} KB)
                    </a>
                  </div>
                ) : (
                  <div className="flex min-h-52 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                    Click <strong className="mx-1">Generate Output</strong> to
                    preview the processed file and verify its exact KB size.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
