"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Crown,
  Download,
  FilePlus2,
  FileUp,
  Lock,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useImageToPdf } from "./ImageToPdfLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function ImageToPdfTool({
  backHref = "/categories/pdf-document",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    fileInputRef,
    images,
    orientation,
    highQuality,
    isGenerating,
    error,
    isPro,
    freeImageLimit,
    paidModalOpen,
    handleFileSelect,
    handleDropFiles,
    triggerFilePicker,
    handleRemoveImage,
    handleMoveImage,
    handleToggleOrientation,
    handleToggleHighQuality,
    handleGenerateAndDownloadPdf,
    handleResetAll,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useImageToPdf({ backHref, isPro: propIsPro });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-indigo-50/55 dark:bg-[#090d16] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
  
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-100 border border-indigo-200/80 dark:border-indigo-500/20 hover:bg-indigo-50/70 dark:hover:bg-[#172033] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 bg-indigo-500/15 dark:bg-indigo-500/20 px-3 py-1.5 rounded-xl border border-indigo-500/25">
            <Crown className="h-3.5 w-3.5 text-amber-400" />
             {isPro ? "Pro Active" : "Pro Download"}
          </span>
        </div>

    
        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 border border-indigo-200/70 dark:border-indigo-500/20 shadow-xl"
        >
        
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/90">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500 shrink-0">
                <FilePlus2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Image to PDF
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Combine images into a single PDF in browser
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={handleToggleOrientation}
                className="rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b101b] text-slate-700 dark:text-slate-300 hover:border-indigo-400/60 transition cursor-pointer capitalize"
              >
                {orientation}
              </button>

              <button
                type="button"
                onClick={handleToggleHighQuality}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  highQuality
                    ? "border-indigo-500 bg-indigo-600 text-white dark:bg-indigo-500"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b101b] text-slate-700 dark:text-slate-300 hover:border-indigo-400/60"
                }`}
              >
                <span>HQ</span>
                {!isPro && <Lock className="h-3 w-3 text-amber-400" />}
              </button>

              {images.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b101b] text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

         
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropFiles}
              onClick={triggerFilePicker}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  triggerFilePicker();
                }
              }}
              className="w-full rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-500/35 bg-indigo-50/50 dark:bg-[#0b101b] hover:bg-indigo-50 dark:hover:bg-[#0f172a] transition p-5 flex flex-col items-center justify-center text-center cursor-pointer"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/15 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 mb-2">
                <FileUp className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Drop images here or click to select
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isPro
                  ? "Unlimited images • A4 pages • HQ mode available"
                  : `Free mode up to ${freeImageLimit} images • Pro for unlimited & HQ`}
              </p>
            </div>
          </div>

         
          {error && (
            <div className="mt-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          
          {images.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Pages ({images.length}
                  {!isPro ? ` / ${freeImageLimit}` : ""})
                </span>
                <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 uppercase">
                  A4 • {orientation}
                </span>
              </div>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {images.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-slate-50 dark:bg-[#0b101b] border border-slate-200/80 dark:border-slate-800 p-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-12 rounded-xl overflow-hidden bg-white dark:bg-[#111827] border border-slate-200/70 dark:border-slate-800 shrink-0 flex items-center justify-center">
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {idx + 1}. {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.width}×{item.height} • {item.sizeLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        aria-label="Move down"
                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(item.id)}
                        aria-label="Remove image"
                        className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleGenerateAndDownloadPdf}
                disabled={isGenerating}
                className="mt-4 w-full h-11 rounded-2xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {isGenerating ? "Generating PDF..." : "Download PDF"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

    
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-indigo-500/25">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                <Crown className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={closePaidModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-lg font-bold mt-4">Pro Image to PDF</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              Free mode allows up to {freeImageLimit} images. Upgrade to Pro for
              unlimited pages and high-quality PDF export.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep Free
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-indigo-600 text-white dark:bg-indigo-500 hover:opacity-95 transition cursor-pointer"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}