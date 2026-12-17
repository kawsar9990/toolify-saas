"use client";

import { useRef } from "react";
import {
  ArrowLeft,
  Crown,
  Download,
  Images,
  Lock,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  COLLAGE_BACKGROUNDS,
  COLLAGE_LAYOUTS,
  usePhotoCollageMaker,
} from "./PhotoCollageMakerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PhotoCollageMakerTool({
  backHref = "/category/image-design",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    canvasRef,
    photos,
    layout,
    setLayout,
    activeLayoutMeta,
    gap,
    radius,
    bgId,
    errorMessage,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleFilesSelected,
    handleGapChange,
    handleRadiusChange,
    handleBgSelect,
    handleDownloadCollage,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = usePhotoCollageMaker({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-rose-50/55 dark:bg-[#16060b] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#260b14] text-slate-800 dark:text-rose-50 border border-rose-200/80 dark:border-rose-500/20 hover:bg-rose-50/70 dark:hover:bg-[#35101c] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#260b14] text-slate-900 dark:text-rose-50 border border-rose-200/75 dark:border-rose-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-rose-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-600 text-white dark:bg-rose-500 shrink-0">
                <Images className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Photo Collage Maker
                </h1>
                <p className="text-xs text-slate-500 dark:text-rose-200/70 truncate">
                  Combine up to 4 photos into clean grid layouts
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-rose-800/70 bg-slate-50 dark:bg-[#19070d] text-slate-700 dark:text-rose-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                void handleFilesSelected(e.target.files);
                e.target.value = "";
              }}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-rose-300 dark:border-rose-700/70 bg-rose-50/50 dark:bg-[#19070d] hover:bg-rose-50 dark:hover:bg-[#2f0d19] p-3.5 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Upload className="h-4 w-4 text-rose-700 dark:text-rose-300" />
              <span className="text-xs font-bold text-rose-950 dark:text-rose-100">
                Choose Photos ({photos.length}/4 loaded)
              </span>
            </button>
          </div>

          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          <div className="mt-3">
            <span className="block text-xs font-bold text-slate-700 dark:text-rose-200 mb-1.5">
              Grid Layout ({activeLayoutMeta.slots} slots)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {COLLAGE_LAYOUTS.map((item) => {
                const active = layout === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLayout(item.id)}
                    className={`h-9 rounded-xl px-2.5 text-xs font-bold border transition cursor-pointer ${
                      active
                        ? "bg-rose-600 text-white border-rose-600 dark:bg-rose-500 dark:border-rose-500"
                        : "bg-slate-50 dark:bg-[#19070d] text-slate-700 dark:text-rose-200 border-slate-200 dark:border-rose-800/70"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#19070d] border border-slate-200/80 dark:border-rose-900/70 p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-rose-200">
                Spacing, Corners & Theme
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Pro Controls</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Gap: {gap}px</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={0}
                  max={48}
                  value={gap}
                  onChange={(e) => handleGapChange(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Radius: {radius}px</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={radius}
                  onChange={(e) => handleRadiusChange(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {COLLAGE_BACKGROUNDS.map((bg) => {
                const active = bgId === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => handleBgSelect(bg.id)}
                    className={`h-8 rounded-lg px-2 text-[11px] font-bold border inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      active
                        ? "bg-rose-600 text-white border-rose-600 dark:bg-rose-500 dark:border-rose-500"
                        : "bg-white dark:bg-[#260b14] text-slate-700 dark:text-rose-200 border-slate-200 dark:border-rose-800/70"
                    }`}
                  >
                    <span>{bg.label}</span>
                    {!proActive && <Lock className="h-2.5 w-2.5 opacity-80" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#19070d] border border-slate-200/80 dark:border-rose-900/70 p-2.5 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full max-w-[340px] aspect-square rounded-xl border border-slate-200/80 dark:border-rose-800/70"
            />
          </div>

          <button
            type="button"
            onClick={handleDownloadCollage}
            className="mt-4 w-full h-11 rounded-2xl bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download Collage PNG</span>
          </button>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#260b14] border border-rose-200 dark:border-rose-700/60 p-6 shadow-2xl text-slate-900 dark:text-rose-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-rose-200/75 mt-1.5 leading-relaxed">
              Customize spacing gap, corner radius, and collage background
              themes with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-rose-800 text-slate-700 dark:text-rose-200 hover:bg-slate-50 dark:hover:bg-[#35101c] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 text-white cursor-pointer"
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