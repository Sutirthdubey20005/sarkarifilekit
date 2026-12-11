"use client";

import JSZip from "jszip";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Area } from "react-easy-crop";
import type { ExamDocument, ExamPreset } from "@/data/schema";
import { processImage } from "@/lib/image-engine";
import { compressPdfToTargetKB } from "@/lib/pdf-engine";
import { ImageCropper } from "./ImageCropper";
import { ValidationBadge } from "./ValidationBadge";

interface ProcessedDocOutput {
  blob: Blob;
  url: string;
  finalKB: number;
  width?: number;
  height?: number;
  format: string;
  passed: boolean;
  warning?: string;
}

interface DocumentCardState {
  sourceFile: File | null;
  sourcePreviewUrl: string | null;
  cropAreaPixels: Area | null;
  whitenSig: boolean;
  whitenThreshold: number;
  candidateName: string;
  dopDate: string;
  isProcessing: boolean;
  error: string | null;
  output: ProcessedDocOutput | null;
}

function createInitialDocState(doc: ExamDocument): DocumentCardState {
  return {
    sourceFile: null,
    sourcePreviewUrl: null,
    cropAreaPixels: null,
    whitenSig: doc.type === "signature",
    whitenThreshold: 175,
    candidateName: "",
    dopDate: "",
    isProcessing: false,
    error: null,
    output: null,
  };
}

function buildInitialStateMap(
  exam: ExamPreset
): Record<string, DocumentCardState> {
  const map: Record<string, DocumentCardState> = {};
  for (const doc of exam.documents) {
    map[doc.id] = createInitialDocState(doc);
  }
  return map;
}

interface ExamPackBuilderClientProps {
  exam: ExamPreset;
}

export function ExamPackBuilderClient({ exam }: ExamPackBuilderClientProps) {
  const [docStates, setDocStates] = useState<Record<string, DocumentCardState>>(
    () => buildInitialStateMap(exam)
  );
  const [isZipping, setIsZipping] = useState(false);
  const stateRef = useRef(docStates);

  useEffect(() => {
    stateRef.current = docStates;
  }, [docStates]);

  // Revoke all object URLs on unmount
  useEffect(() => {
    return () => {
      for (const state of Object.values(stateRef.current)) {
        if (state.sourcePreviewUrl) URL.revokeObjectURL(state.sourcePreviewUrl);
        if (state.output?.url) URL.revokeObjectURL(state.output.url);
      }
    };
  }, []);

  const updateDocState = (
    docId: string,
    updater: (prev: DocumentCardState) => DocumentCardState
  ) => {
    setDocStates((prev) => ({
      ...prev,
      [docId]: updater(prev[docId]),
    }));
  };

  const handleFileSelect = (doc: ExamDocument, file: File | null) => {
    if (!file) return;

    updateDocState(doc.id, (prev) => {
      if (prev.sourcePreviewUrl) URL.revokeObjectURL(prev.sourcePreviewUrl);
      if (prev.output?.url) URL.revokeObjectURL(prev.output.url);

      const previewUrl =
        doc.type === "pdf" ? null : URL.createObjectURL(file);

      return {
        ...prev,
        sourceFile: file,
        sourcePreviewUrl: previewUrl,
        cropAreaPixels: null,
        error: null,
        output: null,
      };
    });
  };

  const handleProcessDoc = async (doc: ExamDocument) => {
    const current = docStates[doc.id];
    if (!current?.sourceFile) return;

    updateDocState(doc.id, (prev) => ({
      ...prev,
      isProcessing: true,
      error: null,
    }));

    try {
      if (doc.type === "pdf") {
        const result = await compressPdfToTargetKB(
          current.sourceFile,
          doc.maxKB
        );

        let passed = result.passed;
        let warning = result.warning;
        if (passed && result.finalKB < doc.minKB) {
          passed = false;
          warning = `PDF size is ${result.finalKB.toFixed(
            1
          )} KB, which is below the ${doc.minKB} KB minimum requirement.`;
        }

        updateDocState(doc.id, (prev) => {
          if (prev.output?.url) URL.revokeObjectURL(prev.output.url);
          return {
            ...prev,
            isProcessing: false,
            output: {
              blob: result.blob,
              url: result.url,
              finalKB: result.finalKB,
              format: "application/pdf",
              passed,
              warning,
            },
          };
        });
      } else {
        const result = await processImage(current.sourceFile, {
          width: doc.widthPx,
          height: doc.heightPx,
          unit: "px",
          dpi: 200,
          format: "image/jpeg",
          minKB: doc.minKB,
          maxKB: doc.maxKB,
          cropAreaPixels: current.cropAreaPixels ?? undefined,
          whitenSig: current.whitenSig,
          whitenThreshold: current.whitenThreshold,
          nameDateStrip: doc.requiresNameDate
            ? {
                name: current.candidateName,
                date: current.dopDate,
              }
            : undefined,
        });

        updateDocState(doc.id, (prev) => {
          if (prev.output?.url) URL.revokeObjectURL(prev.output.url);
          return {
            ...prev,
            isProcessing: false,
            output: {
              blob: result.blob,
              url: result.url,
              finalKB: result.finalKB,
              width: result.width,
              height: result.height,
              format: result.format,
              passed: result.passed,
              warning: result.warning,
            },
          };
        });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Processing failed unexpectedly.";
      updateDocState(doc.id, (prev) => ({
        ...prev,
        isProcessing: false,
        error: message,
      }));
    }
  };

  const handleResetAll = () => {
    for (const state of Object.values(docStates)) {
      if (state.sourcePreviewUrl) URL.revokeObjectURL(state.sourcePreviewUrl);
      if (state.output?.url) URL.revokeObjectURL(state.output.url);
    }
    setDocStates(buildInitialStateMap(exam));
  };

  const processedEntries = exam.documents
    .map((doc) => ({ doc, state: docStates[doc.id] }))
    .filter((entry) => entry.state?.output !== null);

  const requiredDocs = exam.documents.filter((d) => d.required);
  const readyRequiredCount = requiredDocs.filter(
    (d) => docStates[d.id]?.output?.passed
  ).length;

  const handleDownloadZip = async () => {
    if (processedEntries.length === 0) return;
    setIsZipping(true);

    try {
      const zip = new JSZip();
      const summaryLines: string[] = [
        `SarkariFileKit — Verification Summary`,
        `Exam: ${exam.name} (${exam.cycle})`,
        `Authority: ${exam.authority}`,
        `Generated: ${new Date().toISOString()}`,
        `Privacy: 100% Client-Side Processed (Zero Server Uploads)`,
        ``,
        `Files Included:`,
      ];

      for (const { doc, state } of processedEntries) {
        if (!state.output) continue;
        zip.file(doc.outputFilename, state.output.blob);

        const dims =
          state.output.width && state.output.height
            ? `${state.output.width}x${state.output.height}px`
            : "PDF";
        summaryLines.push(
          `- ${doc.outputFilename} | ${doc.label} | ${state.output.finalKB.toFixed(
            1
          )} KB (Target: ${doc.minKB}-${doc.maxKB} KB) | ${dims} | Status: ${
            state.output.passed ? "PASS" : "ADJUST"
          }`
        );
      }

      zip.file("verification-summary.txt", summaryLines.join("\n"));

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const zipUrl = URL.createObjectURL(zipBlob);
      const anchor = document.createElement("a");
      anchor.href = zipUrl;
      anchor.download = `${exam.slug}-${exam.cycle}-verified-pack.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(zipUrl), 1000);
    } finally {
      setIsZipping(false);
    }
  };

  const shareText = encodeURIComponent(
    `Prepare ${exam.shortName} photo, signature & PDF documents 100% privately on your device using SarkariFileKit: ${
      typeof window !== "undefined" ? window.location.href : ""
    }`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pb-32 pt-8 sm:px-6 sm:pt-10">
      {/* Exam Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
              Cycle {exam.cycle}
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
              Verified {exam.lastVerified}
            </span>
          </div>

          <Link
            href="/exams"
            className="text-xs font-semibold text-slate-600 transition-colors hover:text-[#1D4ED8]"
          >
            ← Switch Exam
          </Link>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {exam.name}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Conducting Body:{" "}
          <span className="font-semibold text-slate-800">{exam.authority}</span>
          {" · "}
          <a
            href={exam.officialSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF]"
          >
            Official Portal ↗
          </a>
        </p>

        {/* Amber Live Photo / Important Warnings Alert */}
        {(exam.livePhotoRequired || exam.importantWarnings.length > 0) && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <span aria-hidden="true">⚠</span>
              <span>
                {exam.livePhotoRequired
                  ? "Live Webcam Capture & Official Portal Rules"
                  : "Important Official Upload Rules"}
              </span>
            </div>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-amber-900 sm:text-sm">
              {exam.importantWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Document Checklist Cards */}
      <div className="mt-6 space-y-6">
        {exam.documents.map((doc, index) => {
          const state = docStates[doc.id];
          const aspect =
            doc.aspectRatio ??
            (doc.widthPx && doc.heightPx
              ? doc.widthPx / doc.heightPx
              : doc.type === "signature"
              ? 2.2
              : 3.5 / 4.5);

          return (
            <section
              key={doc.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      {index + 1}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">
                      {doc.label}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        doc.required
                          ? "bg-blue-50 text-[#1D4ED8]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {doc.required ? "Required" : "Optional"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {doc.notes}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
                    {doc.minKB}–{doc.maxKB} KB
                  </span>
                  {doc.widthPx && doc.heightPx && (
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
                      {doc.widthPx}×{doc.heightPx} px
                    </span>
                  )}
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
                    {doc.outputFilename}
                  </span>
                </div>
              </div>

              {/* Upload / Camera Controls */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]">
                  <input
                    type="file"
                    accept={
                      doc.type === "pdf"
                        ? "application/pdf,.pdf"
                        : "image/jpeg,image/png,image/webp,image/*"
                    }
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      handleFileSelect(doc, file);
                      e.target.value = "";
                    }}
                  />
                  {state?.sourceFile
                    ? "Replace File"
                    : doc.type === "pdf"
                    ? "Upload PDF"
                    : "Upload Image"}
                </label>

                {doc.type !== "pdf" && (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
                    <input
                      type="file"
                      accept="image/*"
                      capture={doc.type === "image" ? "user" : "environment"}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        handleFileSelect(doc, file);
                        e.target.value = "";
                      }}
                    />
                    Camera Capture
                  </label>
                )}

                {state?.sourceFile && (
                  <span className="text-xs text-slate-500">
                    Selected:{" "}
                    <span className="font-medium text-slate-700">
                      {state.sourceFile.name}
                    </span>{" "}
                    ({(state.sourceFile.size / 1024).toFixed(1)} KB)
                  </span>
                )}
              </div>

              {/* Interactive Controls once file is chosen */}
              {state?.sourceFile && (
                <div className="mt-5 grid gap-6 lg:grid-cols-2">
                  {/* Left: Editor / Options */}
                  <div className="space-y-4">
                    {doc.type !== "pdf" && state.sourcePreviewUrl && (
                      <ImageCropper
                        imageSrc={state.sourcePreviewUrl}
                        aspect={aspect}
                        onCropComplete={(areaPixels) =>
                          updateDocState(doc.id, (prev) => ({
                            ...prev,
                            cropAreaPixels: areaPixels,
                          }))
                        }
                      />
                    )}

                    {doc.type === "signature" && (
                      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <label className="flex cursor-pointer items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-slate-800">
                            Auto Signature Paper Whitener
                          </span>
                          <input
                            type="checkbox"
                            checked={state.whitenSig}
                            onChange={(e) =>
                              updateDocState(doc.id, (prev) => ({
                                ...prev,
                                whitenSig: e.target.checked,
                              }))
                            }
                            className="h-4 w-4 accent-[#1D4ED8]"
                          />
                        </label>

                        {state.whitenSig && (
                          <label className="block space-y-1">
                            <div className="flex justify-between text-xs text-slate-600">
                              <span>Paper Threshold</span>
                              <span className="font-mono font-semibold">
                                {state.whitenThreshold}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={120}
                              max={220}
                              value={state.whitenThreshold}
                              onChange={(e) =>
                                updateDocState(doc.id, (prev) => ({
                                  ...prev,
                                  whitenThreshold: Number(e.target.value),
                                }))
                              }
                              className="h-1.5 w-full cursor-pointer accent-[#1D4ED8]"
                            />
                          </label>
                        )}
                      </div>
                    )}

                    {doc.requiresNameDate && (
                      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-slate-700">
                            Candidate Name (Bottom Strip)
                          </span>
                          <input
                            type="text"
                            placeholder="e.g. RAHUL SHARMA"
                            value={state.candidateName}
                            onChange={(e) =>
                              updateDocState(doc.id, (prev) => ({
                                ...prev,
                                candidateName: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-slate-700">
                            Date of Photo (DOP)
                          </span>
                          <input
                            type="text"
                            placeholder="e.g. 10-02-2026"
                            value={state.dopDate}
                            onChange={(e) =>
                              updateDocState(doc.id, (prev) => ({
                                ...prev,
                                dopDate: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                          />
                        </label>
                      </div>
                    )}

                    {doc.type === "pdf" && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                        Compresses your PDF locally to meet the{" "}
                        <span className="font-semibold text-slate-800">
                          {doc.minKB}–{doc.maxKB} KB
                        </span>{" "}
                        limit. If your PDF is password-protected (e.g. e-Aadhaar),{" "}
                        <Link
                          href="/tools/pdf-tools#unlock"
                          className="font-semibold text-[#1D4ED8] underline"
                        >
                          unlock it first in PDF Tools
                        </Link>
                        .
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={state.isProcessing}
                      onClick={() => handleProcessDoc(doc)}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {state.isProcessing
                        ? "Processing locally..."
                        : doc.type === "pdf"
                        ? "Compress & Validate PDF"
                        : "Process & Validate"}
                    </button>

                    {state.error && (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                        {state.error}
                      </p>
                    )}
                  </div>

                  {/* Right: Output & Validation */}
                  <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    {state.output ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Validation Output
                          </span>
                          <span className="font-mono text-xs text-slate-600">
                            {doc.outputFilename}
                          </span>
                        </div>

                        <ValidationBadge
                          passed={state.output.passed}
                          finalKB={state.output.finalKB}
                          width={state.output.width}
                          height={state.output.height}
                          format={state.output.format}
                          warning={state.output.warning}
                        />

                        {doc.type !== "pdf" ? (
                          <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={state.output.url}
                              alt={`Processed ${doc.label}`}
                              className="max-h-56 rounded object-contain"
                            />
                          </div>
                        ) : (
                          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
                            PDF ready for upload ({state.output.finalKB.toFixed(1)}{" "}
                            KB).
                          </div>
                        )}

                        <a
                          href={state.output.url}
                          download={doc.outputFilename}
                          className="inline-flex w-full items-center justify-center rounded-lg border border-[#1D4ED8] bg-white px-4 py-2 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-50"
                        >
                          Download {doc.outputFilename}
                        </a>
                      </div>
                    ) : (
                      <div className="flex h-full min-h-40 items-center justify-center text-center text-sm text-slate-500">
                        Click{" "}
                        <span className="mx-1 font-semibold text-slate-700">
                          {doc.type === "pdf"
                            ? "Compress & Validate PDF"
                            : "Process & Validate"}
                        </span>{" "}
                        to generate and verify your output file.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Sticky Bottom Summary Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                readyRequiredCount === requiredDocs.length
                  ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {readyRequiredCount}/{requiredDocs.length} Required Passed
            </span>
            <span className="hidden text-xs text-slate-500 sm:inline">
              {processedEntries.length} file
              {processedEntries.length === 1 ? "" : "s"} ready for ZIP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:text-sm"
            >
              Reset &amp; Next Candidate
            </button>

            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#059669] transition-colors hover:bg-emerald-100 sm:text-sm"
            >
              Share on WhatsApp
            </a>

            <button
              type="button"
              disabled={processedEntries.length === 0 || isZipping}
              onClick={handleDownloadZip}
              className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              {isZipping
                ? "Bundling ZIP..."
                : "Download Verified Exam Pack (.ZIP)"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
