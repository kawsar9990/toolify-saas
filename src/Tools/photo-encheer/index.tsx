"use client";

import {
  ArrowLeft,
  Crown,
  Download,
  Eye,
  ImagePlus,
  Lock,
  RotateCcw,
  SlidersHorizontal,
  Wand2,
} from "lucide-react";
import { usePhotoEnhancer } from "./PhotoEnhancerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PhotoEnhancerTool({
  backHref = "/categories/image-design",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    fileInputRef,
    fileName,
    originalUrl,
    enhancedUrl,
    sharpness,
    brightness,
    contrast,
    showBefore,
    isProcessing,
    error,
    isPro: proActive,
    paidModalOpen,
    handleFileChange,
    triggerFilePicker,
    handleSharpnessChange,
    handleBrightnessChange,
    handleContrastChange,
    handleAutoEnhance,
    setShowBefore,
    handleReset,
    handleDownload,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = usePhotoEnhancer({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const activePreviewSrc = showBefore ? originalUrl : enhancedUrl || originalUrl;

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-cyan-50/55 dark:bg-[#08141a] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">

        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0e1e26] text-slate-800 dark:text-cyan-50 border border-cyan-200/80 dark:border-cyan-500/20 hover:bg-cyan-50/70 dark:hover:bg-[#142a35] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0e1e26] text-slate-900 dark:text-cyan-50 border border-cyan-200/75 dark:border-cyan-500/20 shadow-xl"
        >
    
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-cyan-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white dark:bg-cyan-500 shrink-0">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Photo Enhancer
                </h1>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 truncate">
                  Lightweight clarity & sharpness enhancer in browser
                </p>
              </div>
            </div>

            {originalUrl && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#071015] text-slate-700 dark:text-cyan-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

       
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {!activePreviewSrc ? (
              <button
                type="button"
                onClick={triggerFilePicker}
                className="w-full rounded-2xl border-2 border-dashed border-cyan-300 dark:border-cyan-700/70 bg-cyan-50/50 dark:bg-[#071015] hover:bg-cyan-50 dark:hover:bg-[#0b1920] py-8 px-4 text-center flex flex-col items-center justify-center transition cursor-pointer"
              >
                <div className="h-12 w-12 rounded-2xl bg-cyan-600/15 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 flex items-center justify-center mb-2">
                  <ImagePlus className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold">Choose a photo to enhance</p>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 mt-0.5">
                  PNG, JPG, WEBP • No heavy AI model required
                </p>
              </button>
            ) : (
              <div className="rounded-2xl bg-slate-50 dark:bg-[#071015] border border-slate-200/80 dark:border-cyan-900/70 p-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold truncate">
                    {showBefore ? `Original • ${fileName}` : `Enhanced • ${fileName}`}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowBefore((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{showBefore ? "Show Enhanced" : "Before"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={triggerFilePicker}
                      className="text-xs font-semibold text-slate-600 dark:text-cyan-200/75 hover:underline cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                </div>

                <img
                  src={activePreviewSrc}
                  alt={showBefore ? "Original photo" : "Enhanced photo"}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full max-h-[240px] rounded-xl object-contain bg-white dark:bg-[#0e1e26] border border-slate-200/80 dark:border-cyan-900/70 select-none"
                />
              </div>
            )}
          </div>

          {error && (
            <div className="mt-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

         
          {originalUrl && (
            <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#071015] border border-slate-200/80 dark:border-cyan-900/70 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-cyan-200">
                  Sharpness: {sharpness}%
                </span>
                <button
                  type="button"
                  onClick={handleAutoEnhance}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1 text-xs font-bold text-cyan-700 dark:text-cyan-300 bg-cyan-600/10 dark:bg-cyan-500/20 px-2.5 py-1 rounded-lg hover:bg-cyan-600/20 transition cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Auto Enhance</span>
                </button>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={sharpness}
                disabled={isProcessing}
                onChange={(e) => handleSharpnessChange(Number(e.target.value))}
                className="w-full accent-cyan-600 cursor-pointer"
              />

             
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-cyan-200/75 mb-1">
                    <span>Brightness ({brightness})</span>
                    {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    value={proActive ? brightness : 0}
                    onChange={(e) => handleBrightnessChange(Number(e.target.value))}
                    className="w-full accent-cyan-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-cyan-200/75 mb-1">
                    <span>Contrast ({contrast})</span>
                    {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    value={proActive ? contrast : 0}
                    onChange={(e) => handleContrastChange(Number(e.target.value))}
                    className="w-full accent-cyan-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}


          {enhancedUrl && (
            <button
              type="button"
              onClick={handleDownload}
              disabled={isProcessing}
              className="mt-4 w-full h-11 rounded-xl text-sm font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 text-white disabled:opacity-50 inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>
                {isProcessing ? "Enhancing..." : "Download Enhanced PNG"}
              </span>
            </button>
          )}
        </div>
      </div>

  
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0e1e26] border border-cyan-200 dark:border-cyan-700/60 p-6 shadow-2xl text-slate-900 dark:text-cyan-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-cyan-200/75 mt-1.5 leading-relaxed">
              Unlock Brightness and Contrast fine-tuning and full Auto tone
              balance with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-cyan-800 text-slate-700 dark:text-cyan-200 hover:bg-slate-50 dark:hover:bg-[#142a35] cursor-pointer"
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