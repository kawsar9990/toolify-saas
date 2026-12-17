"use client";

import React, { useRef } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  FileCode2,
  Lock,
  Minimize2,
  RotateCcw,
  Upload,
} from "lucide-react";
import { PreviewBackdrop, useSvgPreview } from "./SvgPreviewLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const BACKDROP_OPTIONS: Array<{ id: PreviewBackdrop; label: string }> = [
  { id: "checker", label: "Grid" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export default function SvgPreviewTool({
  backHref = "/category/productivity",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    previewStageRef,
    svgCode,
    setSvgCode,
    meta,
    backdrop,
    setBackdrop,
    copied,
    exportError,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleFileUpload,
    handleMinifySvg,
    handleDownloadSvg,
    handleDownloadPng,
    handleCopySvg,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useSvgPreview({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  const stageSurfaceClass =
    backdrop === "dark"
      ? "bg-slate-900 border-slate-700"
      : backdrop === "light"
      ? "bg-white border-slate-200"
      : "bg-cyan-50/60 dark:bg-[#06181c] border-cyan-200/80 dark:border-cyan-800/70";

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-cyan-50/55 dark:bg-[#041317] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#092026] text-slate-800 dark:text-cyan-50 border border-cyan-200/80 dark:border-cyan-500/20 hover:bg-cyan-50/70 dark:hover:bg-[#0f313a] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/25">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/30 hover:bg-amber-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#092026] text-slate-900 dark:text-cyan-50 border border-cyan-200/75 dark:border-cyan-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-cyan-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white dark:bg-cyan-500 shrink-0">
                <FileCode2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  SVG Preview
                </h1>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 truncate">
                  Inspect, preview, minify, and export vector SVG code
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#06161a] text-slate-700 dark:text-cyan-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".svg,image/svg+xml"
              onChange={(e) => {
                void handleFileUpload(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 rounded-xl px-3 border border-cyan-300 dark:border-cyan-800/80 bg-cyan-50/70 dark:bg-[#06161a] text-xs font-bold text-cyan-900 dark:text-cyan-200 hover:bg-cyan-100/70 dark:hover:bg-[#0f313a] inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload .SVG</span>
            </button>

            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#06161a] p-0.5 border border-slate-200 dark:border-cyan-900/70">
              {BACKDROP_OPTIONS.map((item) => {
                const active = backdrop === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBackdrop(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? "bg-cyan-600 text-white dark:bg-cyan-500"
                        : "text-slate-600 dark:text-cyan-200/75"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`mt-3 h-48 w-full rounded-2xl border p-4 flex items-center justify-center overflow-hidden ${stageSurfaceClass}`}
          >
            {meta.isValid ? (
              <div
                ref={previewStageRef}
                className="w-full h-full flex items-center justify-center"
              />
            ) : (
              <span className="text-xs font-semibold text-slate-400 dark:text-cyan-200/50">
                {meta.error || "Enter valid <svg> markup below to preview"}
              </span>
            )}
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#06161a] border border-slate-200/80 dark:border-cyan-900/70 px-3.5 py-2.5 grid grid-cols-3 gap-2 text-[11px] font-mono">
            <div>
              <span className="text-slate-400 dark:text-cyan-200/55 block font-sans">
                Width
              </span>
              <span className="font-bold truncate block">{meta.width}</span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-cyan-200/55 block font-sans">
                Height
              </span>
              <span className="font-bold truncate block">{meta.height}</span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-cyan-200/55 block font-sans">
                viewBox
              </span>
              <span className="font-bold truncate block">{meta.viewBox}</span>
            </div>
          </div>

          <div className="mt-3">
            <label
              htmlFor="svg-code-editor"
              className="block text-xs font-bold text-slate-700 dark:text-cyan-200 mb-1.5"
            >
              SVG Markup
            </label>
            <textarea
              id="svg-code-editor"
              rows={5}
              value={svgCode}
              onChange={(e) => setSvgCode(e.target.value)}
              placeholder='<svg viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="40" fill="#2563eb" /></svg>'
              className="w-full rounded-2xl bg-slate-50 dark:bg-[#06161a] border border-slate-200 dark:border-cyan-800/80 p-3 text-xs font-mono text-slate-900 dark:text-cyan-50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-y"
            />
          </div>

          {(meta.error || exportError) && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {exportError || meta.error}
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!meta.isValid}
              onClick={handleDownloadSvg}
              className="h-10 rounded-xl bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download SVG</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="h-10 rounded-xl border border-cyan-300 dark:border-cyan-700/70 bg-cyan-50 dark:bg-[#06161a] text-cyan-950 dark:text-cyan-200 hover:bg-cyan-100 dark:hover:bg-[#0f313a] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PNG</span>
              {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleMinifySvg}
              className="h-10 rounded-xl border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#06161a] text-slate-800 dark:text-cyan-100 hover:bg-slate-100 dark:hover:bg-[#0f313a] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Minify SVG</span>
              {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
            </button>

            <button
              type="button"
              onClick={() => void handleCopySvg()}
              className="h-10 rounded-xl border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#06161a] text-slate-800 dark:text-cyan-100 hover:bg-slate-100 dark:hover:bg-[#0f313a] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied SVG</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy SVG</span>
                </>
              )}
            </button>
          </div>

          {!proActive && (
            <button
              type="button"
              onClick={openUpgradePrompt}
              className="sr-only"
            >
              Upgrade
            </button>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#092026] border border-cyan-200 dark:border-cyan-700/60 p-6 shadow-2xl text-slate-900 dark:text-cyan-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-cyan-200/75 mt-1.5 leading-relaxed">
              Export 2x PNG images and minify SVG markup cleanly with Toolify
              Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-cyan-800 text-slate-700 dark:text-cyan-200 hover:bg-slate-50 dark:hover:bg-[#0f313a] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 text-white cursor-pointer"
              >
                View Pro Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}