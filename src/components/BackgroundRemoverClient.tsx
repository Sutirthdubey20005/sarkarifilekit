"use client";

import { useEffect, useRef, useState } from "react";
import {
  cleanImageBackground,
  type BackgroundCleanMode,
  type BackgroundCleanResult,
} from "@/lib/background-remover";

export function BackgroundRemoverClient() {
  const [mode, setMode] = useState<BackgroundCleanMode>("portrait");
  const [tolerance, setTolerance] = useState<number>(42);
  const [threshold, setThreshold] = useState<number>(175);
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BackgroundCleanResult | null>(null);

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

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (result?.url) URL.revokeObjectURL(result.url);

    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleClean = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setError(null);

    try {
      const cleaned = await cleanImageBackground(sourceFile, {
        mode,
        tolerance: mode === "portrait" ? tolerance : threshold,
        format,
      });

      if (result?.url) URL.revokeObjectURL(result.url);
      setResult(cleaned);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to clean background."
      );
    } finally {
      setBusy(false);
    }
  };

  const ext = format === "image/png" ? "png" : "jpg";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          100% Browser-Local • Zero Uploads
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Background Remover — White BG &amp; Shadow Cleaner
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Turn studio or wall backgrounds behind passport photos into clean
          white, or strip grey paper shadows from scanned signatures and
          documents.
        </p>

        {/* Mode & Controls */}
        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Cleaning Mode
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode("portrait")}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === "portrait"
                    ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                Photo White BG
              </button>
              <button
                type="button"
                onClick={() => setMode("shadow")}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === "shadow"
                    ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                Clean Paper Shadow
              </button>
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>
                {mode === "portrait"
                  ? "Background Tolerance"
                  : "Luminance Threshold"}
              </span>
              <span className="font-mono">
                {mode === "portrait" ? tolerance : threshold}
              </span>
            </div>
            {mode === "portrait" ? (
              <input
                type="range"
                min={15}
                max={95}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#1D4ED8]"
              />
            ) : (
              <input
                type="range"
                min={120}
                max={220}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#1D4ED8]"
              />
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Output Format
            </span>
            <select
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as "image/jpeg" | "image/png")
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="image/jpeg">JPG (White Background)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </label>
        </div>

        {/* Upload Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="sr-only"
              onChange={(e) => {
                handleFileChange(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
            {sourceFile ? "Replace Image" : "Upload Photo or Signature"}
          </label>

          {sourceFile && (
            <button
              type="button"
              disabled={busy}
              onClick={handleClean}
              className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? "Cleaning locally..." : "Clean Background to White"}
            </button>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}

        {sourceUrl && (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>Before</span>
                {sourceFile && (
                  <span className="font-mono">
                    {(sourceFile.size / 1024).toFixed(1)} KB
                  </span>
                )}
              </div>
              <div className="flex min-h-56 items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sourceUrl}
                  alt="Original image"
                  className="max-h-64 rounded object-contain"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>After (Clean White BG)</span>
                {result && (
                  <span className="font-mono text-[#059669]">
                    {result.finalKB.toFixed(1)} KB · {result.width}×
                    {result.height} px
                  </span>
                )}
              </div>

              {result ? (
                <div className="space-y-4">
                  <div className="flex min-h-56 items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={result.url}
                      alt="Cleaned white background result"
                      className="max-h-64 rounded object-contain"
                    />
                  </div>
                  <a
                    href={result.url}
                    download={`sarkarifilekit-clean-bg.${ext}`}
                    className="inline-flex w-full items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    Download Cleaned Image ({result.finalKB.toFixed(1)} KB)
                  </a>
                </div>
              ) : (
                <div className="flex min-h-56 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                  Click <strong className="mx-1">Clean Background to White</strong>{" "}
                  to preview and download.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
