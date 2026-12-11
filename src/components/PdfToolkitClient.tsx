"use client";

import { useEffect, useRef, useState } from "react";
import {
  compressPdfToTargetKB,
  imagesToPdf,
  mergePdfs,
  unlockPdf,
} from "@/lib/pdf-engine";
import { ValidationBadge } from "./ValidationBadge";

type PdfTab = "compress" | "images-to-pdf" | "merge" | "unlock";

const COMPRESS_PRESETS = [100, 200, 300, 500] as const;

const TABS: Array<{ id: PdfTab; label: string }> = [
  { id: "compress", label: "Compress PDF to KB" },
  { id: "images-to-pdf", label: "Images to PDF" },
  { id: "merge", label: "Merge PDFs" },
  { id: "unlock", label: "Unlock e-Aadhaar / PDF" },
];

function moveItem<T>(items: T[], index: number, delta: -1 | 1): T[] {
  const targetIndex = index + delta;
  if (targetIndex < 0 || targetIndex >= items.length) return items;
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}

export function PdfToolkitClient() {
  const [activeTab, setActiveTab] = useState<PdfTab>("compress");

  // Compress tab state
  const [compressFile, setCompressFile] = useState<File | null>(null);
  const [targetMaxKB, setTargetMaxKB] = useState<number>(300);
  const [compressBusy, setCompressBusy] = useState(false);
  const [compressError, setCompressError] = useState<string | null>(null);
  const [compressResult, setCompressResult] = useState<{
    url: string;
    finalKB: number;
    passed: boolean;
    warning?: string;
  } | null>(null);

  // Images to PDF tab state
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<"A4" | "ORIGINAL">("A4");
  const [imgPdfBusy, setImgPdfBusy] = useState(false);
  const [imgPdfError, setImgPdfError] = useState<string | null>(null);
  const [imgPdfResult, setImgPdfResult] = useState<{
    url: string;
    finalKB: number;
    pageCount: number;
  } | null>(null);

  // Merge PDFs tab state
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [mergeBusy, setMergeBusy] = useState(false);
  const [mergeError, setMergeError] = useState<string | null>(null);
  const [mergeResult, setMergeResult] = useState<{
    url: string;
    finalKB: number;
    pageCount: number;
  } | null>(null);

  // Unlock PDF tab state
  const [unlockFile, setUnlockFile] = useState<File | null>(null);
  const [pdfPassword, setPdfPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockResult, setUnlockResult] = useState<{
    url: string;
    finalKB: number;
  } | null>(null);

  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const syncTabFromUrl = () => {
      const hash = window.location.hash.replace("#", "") as PdfTab;
      const queryTab = new URLSearchParams(window.location.search).get(
        "tab"
      ) as PdfTab | null;
      const candidate = hash || queryTab;
      if (
        candidate === "compress" ||
        candidate === "images-to-pdf" ||
        candidate === "merge" ||
        candidate === "unlock"
      ) {
        setActiveTab(candidate);
      }
    };

    syncTabFromUrl();
    window.addEventListener("hashchange", syncTabFromUrl);
    return () => window.removeEventListener("hashchange", syncTabFromUrl);
  }, []);

  useEffect(() => {
    const created: string[] = [];
    if (compressResult?.url) created.push(compressResult.url);
    if (imgPdfResult?.url) created.push(imgPdfResult.url);
    if (mergeResult?.url) created.push(mergeResult.url);
    if (unlockResult?.url) created.push(unlockResult.url);
    urlsRef.current = created;
  }, [compressResult, imgPdfResult, mergeResult, unlockResult]);

  useEffect(() => {
    return () => {
      for (const u of urlsRef.current) {
        URL.revokeObjectURL(u);
      }
    };
  }, []);

  const handleCompress = async () => {
    if (!compressFile || targetMaxKB <= 0) return;
    setCompressBusy(true);
    setCompressError(null);

    try {
      const res = await compressPdfToTargetKB(compressFile, targetMaxKB);
      if (compressResult?.url) URL.revokeObjectURL(compressResult.url);
      setCompressResult({
        url: res.url,
        finalKB: res.finalKB,
        passed: res.passed,
        warning: res.warning,
      });
    } catch (err) {
      setCompressError(
        err instanceof Error ? err.message : "Failed to compress PDF."
      );
    } finally {
      setCompressBusy(false);
    }
  };

  const handleImagesToPdf = async () => {
    if (imageFiles.length === 0) return;
    setImgPdfBusy(true);
    setImgPdfError(null);

    try {
      const res = await imagesToPdf(imageFiles, pageSize);
      if (imgPdfResult?.url) URL.revokeObjectURL(imgPdfResult.url);
      setImgPdfResult({
        url: res.url,
        finalKB: res.finalKB,
        pageCount: res.pageCount,
      });
    } catch (err) {
      setImgPdfError(
        err instanceof Error ? err.message : "Failed to convert images to PDF."
      );
    } finally {
      setImgPdfBusy(false);
    }
  };

  const handleMergePdfs = async () => {
    if (mergeFiles.length === 0) return;
    setMergeBusy(true);
    setMergeError(null);

    try {
      const res = await mergePdfs(mergeFiles);
      if (mergeResult?.url) URL.revokeObjectURL(mergeResult.url);
      setMergeResult({
        url: res.url,
        finalKB: res.finalKB,
        pageCount: res.pageCount,
      });
    } catch (err) {
      setMergeError(
        err instanceof Error ? err.message : "Failed to merge PDFs."
      );
    } finally {
      setMergeBusy(false);
    }
  };

  const handleUnlockPdf = async () => {
    if (!unlockFile) return;
    setUnlockBusy(true);
    setUnlockError(null);

    try {
      const res = await unlockPdf(unlockFile, pdfPassword);
      if (unlockResult?.url) URL.revokeObjectURL(unlockResult.url);
      setUnlockResult({
        url: res.url,
        finalKB: res.finalKB,
      });
    } catch (err) {
      setUnlockError(
        err instanceof Error ? err.message : "Failed to unlock PDF."
      );
    } finally {
      setUnlockBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          100% Browser-Local PDF Engine
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          All-in-One Student PDF Toolkit
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Compress certificates to exact portal KB limits, combine images into a
          PDF, merge mark sheets, or unlock password-protected e-Aadhaar PDFs —
          with zero server uploads.
        </p>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="PDF tools"
          className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (typeof window !== "undefined") {
                    window.history.replaceState(null, "", `#${tab.id}`);
                  }
                }}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-[#1D4ED8] text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Compress PDF */}
        {activeTab === "compress" && (
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Target Max Size (KB)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {COMPRESS_PRESETS.map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    onClick={() => setTargetMaxKB(kb)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      targetMaxKB === kb
                        ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {kb} KB
                  </button>
                ))}
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <span>Custom:</span>
                  <input
                    type="number"
                    min={20}
                    value={targetMaxKB}
                    onChange={(e) => setTargetMaxKB(Number(e.target.value))}
                    className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <span>KB</span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    if (!file) return;
                    if (compressResult?.url)
                      URL.revokeObjectURL(compressResult.url);
                    setCompressFile(file);
                    setCompressResult(null);
                    setCompressError(null);
                    e.target.value = "";
                  }}
                />
                {compressFile ? "Replace PDF" : "Select PDF"}
              </label>

              {compressFile && (
                <>
                  <span className="text-xs text-slate-600">
                    {compressFile.name} (
                    {(compressFile.size / 1024).toFixed(1)} KB)
                  </span>
                  <button
                    type="button"
                    disabled={compressBusy}
                    onClick={handleCompress}
                    className="rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {compressBusy
                      ? "Compressing..."
                      : `Compress to ≤ ${targetMaxKB} KB`}
                  </button>
                </>
              )}
            </div>

            {compressError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {compressError}
              </p>
            )}

            {compressResult && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <ValidationBadge
                  passed={compressResult.passed}
                  finalKB={compressResult.finalKB}
                  format="application/pdf"
                  warning={compressResult.warning}
                />
                <a
                  href={compressResult.url}
                  download={`compressed-${targetMaxKB}kb.pdf`}
                  className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Download Compressed PDF ({compressResult.finalKB.toFixed(1)}{" "}
                  KB)
                </a>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Images to PDF */}
        {activeTab === "images-to-pdf" && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const selected = Array.from(e.target.files ?? []);
                    if (selected.length === 0) return;
                    setImageFiles((prev) => [...prev, ...selected]);
                    setImgPdfError(null);
                    e.target.value = "";
                  }}
                />
                Add Images (JPG / PNG / WebP)
              </label>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Page Size:</span>
                {(["A4", "ORIGINAL"] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPageSize(sz)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      pageSize === sz
                        ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {sz === "A4" ? "A4 Standard" : "Original Size"}
                  </button>
                ))}
              </div>
            </div>

            {imageFiles.length > 0 && (
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
                {imageFiles.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm"
                  >
                    <span className="truncate font-medium text-slate-800">
                      {idx + 1}. {file.name}{" "}
                      <span className="font-mono text-xs text-slate-500">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setImageFiles((prev) => moveItem(prev, idx, -1))
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        ↑ Up
                      </button>
                      <button
                        type="button"
                        disabled={idx === imageFiles.length - 1}
                        onClick={() =>
                          setImageFiles((prev) => moveItem(prev, idx, 1))
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        ↓ Down
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setImageFiles((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded border border-red-200 bg-white px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {imageFiles.length > 0 && (
              <button
                type="button"
                disabled={imgPdfBusy}
                onClick={handleImagesToPdf}
                className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                {imgPdfBusy
                  ? "Building PDF..."
                  : `Convert ${imageFiles.length} Image${
                      imageFiles.length > 1 ? "s" : ""
                    } to PDF`}
              </button>
            )}

            {imgPdfError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {imgPdfError}
              </p>
            )}

            {imgPdfResult && (
              <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-sm font-semibold text-emerald-950">
                  PDF Ready — {imgPdfResult.pageCount} page
                  {imgPdfResult.pageCount > 1 ? "s" : ""} ·{" "}
                  {imgPdfResult.finalKB.toFixed(1)} KB
                </p>
                <a
                  href={imgPdfResult.url}
                  download="images-combined.pdf"
                  className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Download PDF
                </a>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Merge PDFs */}
        {activeTab === "merge" && (
          <div className="mt-6 space-y-5">
            <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
              <input
                type="file"
                multiple
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={(e) => {
                  const selected = Array.from(e.target.files ?? []);
                  if (selected.length === 0) return;
                  setMergeFiles((prev) => [...prev, ...selected]);
                  setMergeError(null);
                  e.target.value = "";
                }}
              />
              Add PDF Files
            </label>

            {mergeFiles.length > 0 && (
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
                {mergeFiles.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm"
                  >
                    <span className="truncate font-medium text-slate-800">
                      {idx + 1}. {file.name}{" "}
                      <span className="font-mono text-xs text-slate-500">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setMergeFiles((prev) => moveItem(prev, idx, -1))
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        ↑ Up
                      </button>
                      <button
                        type="button"
                        disabled={idx === mergeFiles.length - 1}
                        onClick={() =>
                          setMergeFiles((prev) => moveItem(prev, idx, 1))
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        ↓ Down
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMergeFiles((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded border border-red-200 bg-white px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {mergeFiles.length > 0 && (
              <button
                type="button"
                disabled={mergeBusy}
                onClick={handleMergePdfs}
                className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                {mergeBusy
                  ? "Merging..."
                  : `Merge ${mergeFiles.length} PDF${
                      mergeFiles.length > 1 ? "s" : ""
                    }`}
              </button>
            )}

            {mergeError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {mergeError}
              </p>
            )}

            {mergeResult && (
              <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-sm font-semibold text-emerald-950">
                  Merged PDF Ready — {mergeResult.pageCount} page
                  {mergeResult.pageCount > 1 ? "s" : ""} ·{" "}
                  {mergeResult.finalKB.toFixed(1)} KB
                </p>
                <a
                  href={mergeResult.url}
                  download="merged-documents.pdf"
                  className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Download Merged PDF
                </a>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Unlock e-Aadhaar / Protected PDF */}
        {activeTab === "unlock" && (
          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Government portals reject password-protected PDFs like e-Aadhaar.
              For e-Aadhaar, the default password is usually the{" "}
              <span className="font-semibold text-slate-800">
                first 4 letters of your name in CAPITAL letters + Year of Birth
              </span>{" "}
              (e.g., <code className="font-mono">RAHU1999</code>). Your password
              and file never leave your device.
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    if (!file) return;
                    if (unlockResult?.url) URL.revokeObjectURL(unlockResult.url);
                    setUnlockFile(file);
                    setUnlockResult(null);
                    setUnlockError(null);
                    e.target.value = "";
                  }}
                />
                {unlockFile ? "Replace Protected PDF" : "Select Protected PDF"}
              </label>

              {unlockFile && (
                <span className="text-xs text-slate-600">
                  {unlockFile.name} ({(unlockFile.size / 1024).toFixed(1)} KB)
                </span>
              )}
            </div>

            {unlockFile && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="block flex-1 space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    PDF Password
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={pdfPassword}
                      onChange={(e) => setPdfPassword(e.target.value)}
                      placeholder="Enter PDF password"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 pr-16 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>

                <button
                  type="button"
                  disabled={unlockBusy || !pdfPassword}
                  onClick={handleUnlockPdf}
                  className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {unlockBusy ? "Unlocking..." : "Unlock PDF Locally"}
                </button>
              </div>
            )}

            {unlockError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {unlockError}
              </p>
            )}

            {unlockResult && (
              <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-sm font-semibold text-emerald-950">
                  Unencrypted PDF Ready — {unlockResult.finalKB.toFixed(1)} KB
                </p>
                <a
                  href={unlockResult.url}
                  download="unlocked-document.pdf"
                  className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Download Unlocked PDF
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
