"use client";

import JSZip from "jszip";
import { useEffect, useRef, useState } from "react";
import { processImage } from "@/lib/image-engine";

type TargetFormat = "image/jpeg" | "image/png" | "image/webp";

interface ConvertedItem {
  originalName: string;
  originalKB: number;
  outputFilename: string;
  url: string;
  blob: Blob;
  finalKB: number;
  width: number;
  height: number;
}

export function FormatConverterClient() {
  const [files, setFiles] = useState<File[]>([]);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>("image/jpeg");
  const [maxKB, setMaxKB] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ConvertedItem[]>([]);

  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    urlsRef.current = results.map((r) => r.url);
  }, [results]);

  useEffect(() => {
    return () => {
      for (const u of urlsRef.current) {
        URL.revokeObjectURL(u);
      }
    };
  }, []);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);

    for (const r of results) {
      URL.revokeObjectURL(r.url);
    }

    const ext =
      targetFormat === "image/png"
        ? "png"
        : targetFormat === "image/webp"
        ? "webp"
        : "jpg";
    const parsedMax = maxKB.trim() ? Number(maxKB) : undefined;

    try {
      const converted: ConvertedItem[] = [];
      for (const file of files) {
        const res = await processImage(file, {
          format: targetFormat,
          maxKB:
            parsedMax !== undefined && !Number.isNaN(parsedMax) && parsedMax > 0
              ? parsedMax
              : undefined,
        });

        const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
        converted.push({
          originalName: file.name,
          originalKB: Math.round((file.size / 1024) * 100) / 100,
          outputFilename: `${baseName}.${ext}`,
          url: res.url,
          blob: res.blob,
          finalKB: res.finalKB,
          width: res.width,
          height: res.height,
        });
      }
      setResults(converted);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to convert image(s)."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadZip = async () => {
    if (results.length === 0) return;
    const zip = new JSZip();
    for (const item of results) {
      zip.file(item.outputFilename, item.blob);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sarkarifilekit-converted-images.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          100% Client-Side • Batch Up to 30 Images
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Image Format Converter (JPG ↔ PNG ↔ WebP)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Convert PNG, WebP, or HEIC/JPG photos into exam-ready JPG or lossless
          PNG without uploading files to any server.
        </p>

        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Convert To
            </span>
            <select
              value={targetFormat}
              onChange={(e) => setTargetFormat(e.target.value as TargetFormat)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="image/jpeg">JPG / JPEG (Exam Standard)</option>
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/webp">WebP</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Optional Max File Size (KB)
            </span>
            <input
              type="number"
              min={5}
              placeholder="Leave empty to keep full quality"
              value={maxKB}
              onChange={(e) => setMaxKB(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
            <input
              type="file"
              multiple
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const selected = Array.from(e.target.files ?? []).slice(0, 30);
                if (selected.length === 0) return;
                setFiles(selected);
                setError(null);
                e.target.value = "";
              }}
            />
            Select Images (Up to 30)
          </label>

          {files.length > 0 && (
            <>
              <span className="text-xs font-medium text-slate-600">
                {files.length} image{files.length > 1 ? "s" : ""} selected
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={handleConvert}
                className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                {busy ? "Converting..." : "Convert Now"}
              </button>
            </>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}

        {results.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900">
                Converted Files ({results.length})
              </h2>
              {results.length > 1 && (
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Download All (.ZIP)
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
              {results.map((item, idx) => (
                <div
                  key={`${item.outputFilename}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {item.outputFilename}
                    </p>
                    <p className="font-mono text-xs text-slate-600">
                      {item.originalKB} KB →{" "}
                      <span className="font-semibold text-[#059669]">
                        {item.finalKB} KB
                      </span>{" "}
                      · {item.width}×{item.height} px
                    </p>
                  </div>
                  <a
                    href={item.url}
                    download={item.outputFilename}
                    className="rounded-lg border border-[#1D4ED8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
