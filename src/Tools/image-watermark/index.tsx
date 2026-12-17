"use client";

import React, { useRef } from "react";
import {
  ArrowLeft,
  Crown,
  Download,
  Lock,
  RotateCcw,
  Stamp,
  Upload,
} from "lucide-react";
import {
  useImageWatermark,
  WatermarkExportFormat,
  WatermarkPosition,
} from "./ImageWatermarkLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const POSITION_OPTIONS: Array<{ id: WatermarkPosition; label: string }> = [
  { id: "bottom-right", label: "Bottom Right" },
  { id: "bottom-left", label: "Bottom Left" },
  { id: "top-right", label: "Top Right" },
  { id: "top-left", label: "Top Left" },
  { id: "center", label: "Center" },
  { id: "tiled", label: "Tiled" },
];

const FORMAT_OPTIONS: Array<{ id: WatermarkExportFormat; label: string }> = [
  { id: "png", label: "PNG" },
  { id: "jpeg", label: "JPG" },
  { id: "webp", label: "WebP" },
];

export default function ImageWatermarkTool({
  backHref = "/category/pdf-document",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    previewCanvasRef,
    sourceImage,
    watermarkText,
    setWatermarkText,
    textColor,
    setTextColor,
    opacity,
    setOpacity,
    position,
    handlePositionSelect,
    fontScale,
    handleFontScaleChange,
    angleDeg,
    handleAngleChange,
    exportFormat,
    handleFormatSelect,
    errorMessage,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleImageUpload,
    handleDownload,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useImageWatermark({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-teal-50/55 dark:bg-[#041516] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#092326] text-slate-800 dark:text-teal-50 border border-teal-200/80 dark:border-teal-500/20 hover:bg-teal-50/70 dark:hover:bg-[#0f363a] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#092326] text-slate-900 dark:text-teal-50 border border-teal-200/75 dark:border-teal-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-teal-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white dark:bg-teal-500 shrink-0">
                <Stamp className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Image Watermark
                </h1>
                <p className="text-xs text-slate-500 dark:text-teal-200/70 truncate">
                  Add text watermarks to any image in your browser
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-teal-800/70 bg-slate-50 dark:bg-[#06181a] text-slate-700 dark:text-teal-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              void handleImageUpload(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
            className="hidden"
          />

          {!sourceImage ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 h-44 w-full rounded-2xl border border-dashed border-teal-300 dark:border-teal-700/80 bg-teal-50/50 dark:bg-[#06181a] hover:bg-teal-50 dark:hover:bg-[#0f363a] flex flex-col items-center justify-center gap-2 text-center p-4 transition cursor-pointer"
            >
              <Upload className="h-6 w-6 text-teal-600 dark:text-teal-400" />
              <span className="text-xs font-bold text-teal-950 dark:text-teal-100">
                Upload an image to add watermark
              </span>
              <span className="text-[11px] text-slate-500 dark:text-teal-200/65">
                Supports PNG, JPG, WebP, and other browser image formats
              </span>
            </button>
          ) : (
            <div className="mt-4 space-y-2.5">
              <div className="max-h-56 w-full rounded-2xl border border-slate-200/80 dark:border-teal-900/70 bg-slate-100 dark:bg-[#06181a] p-2.5 flex items-center justify-center overflow-hidden">
                <canvas
                  ref={previewCanvasRef}
                  className="max-h-52 max-w-full w-auto h-auto rounded-xl object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-9 rounded-xl border border-teal-300 dark:border-teal-800/80 bg-teal-50/70 dark:bg-[#06181a] hover:bg-teal-100/70 dark:hover:bg-[#0f363a] text-xs font-bold text-teal-900 dark:text-teal-200 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Change Image</span>
              </button>
            </div>
          )}

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#06181a] border border-slate-200/80 dark:border-teal-900/70 p-3 space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label
                  htmlFor="watermark-text-input"
                  className="block text-[11px] font-bold text-slate-600 dark:text-teal-200/80 mb-1"
                >
                  Watermark Text
                </label>
                <input
                  id="watermark-text-input"
                  type="text"
                  maxLength={60}
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="Enter watermark text..."
                  className="w-full h-9 rounded-xl bg-white dark:bg-[#092326] border border-slate-200 dark:border-teal-800/70 px-3 text-xs font-semibold"
                />
              </div>
              <div>
                <label
                  htmlFor="watermark-color-input"
                  className="block text-[11px] font-bold text-slate-600 dark:text-teal-200/80 mb-1"
                >
                  Color
                </label>
                <input
                  id="watermark-color-input"
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-full h-9 rounded-xl bg-white dark:bg-[#092326] border border-slate-200 dark:border-teal-800/70 p-1 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-slate-600 dark:text-teal-200/80">
                  Opacity
                </span>
                <span className="font-mono font-bold">{opacity}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="font-bold text-slate-600 dark:text-teal-200/80">
                  Position
                </span>
                {!proActive && (
                  <button
                    type="button"
                    onClick={openUpgradePrompt}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    <Lock className="h-3 w-3" />
                    <span>More in Pro</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {POSITION_OPTIONS.map((opt) => {
                  const active = position === opt.id;
                  const locked = !proActive && opt.id !== "bottom-right";
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePositionSelect(opt.id)}
                      className={`h-8 rounded-lg px-2 text-[11px] font-bold border inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                        active
                          ? "bg-teal-600 text-white border-teal-600 dark:bg-teal-500 dark:border-teal-500"
                          : "bg-white dark:bg-[#092326] text-slate-700 dark:text-teal-200 border-slate-200 dark:border-teal-800/70"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {locked && (
                        <Lock className="h-2.5 w-2.5 text-amber-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Size: {fontScale}%</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={2}
                  max={18}
                  value={fontScale}
                  onChange={(e) => handleFontScaleChange(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Angle: {angleDeg}°</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  value={angleDeg}
                  onChange={(e) => handleAngleChange(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-600 dark:text-teal-200/80">
                Export Format
              </span>
              <div className="inline-flex rounded-xl bg-white dark:bg-[#092326] p-0.5 border border-slate-200 dark:border-teal-800/70">
                {FORMAT_OPTIONS.map((fmt) => {
                  const active = exportFormat === fmt.id;
                  const locked = !proActive && fmt.id !== "png";
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => handleFormatSelect(fmt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                        active
                          ? "bg-teal-600 text-white dark:bg-teal-500"
                          : "text-slate-600 dark:text-teal-200/75"
                      }`}
                    >
                      <span>{fmt.label}</span>
                      {locked && (
                        <Lock className="h-2.5 w-2.5 text-amber-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          <button
            type="button"
            disabled={!sourceImage}
            onClick={handleDownload}
            className="mt-4 h-10 w-full rounded-xl bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Watermarked {exportFormat.toUpperCase()}</span>
          </button>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#092326] border border-teal-200 dark:border-teal-700/60 p-6 shadow-2xl text-slate-900 dark:text-teal-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-teal-200/75 mt-1.5 leading-relaxed">
              Unlock all watermark positions including Tiled, custom size &
              rotation angle, and JPG/WebP export with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-teal-800 text-slate-700 dark:text-teal-200 hover:bg-slate-50 dark:hover:bg-[#0f363a] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 text-white cursor-pointer"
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