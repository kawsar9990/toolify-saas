"use client";

import { useRef } from "react";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Crown,
  Download,
  Lock,
  RotateCcw,
  AppWindow,
  Upload,
} from "lucide-react";
import {
  FAVICON_SIZES,
  PRESET_BG_COLORS,
  useFaviconGenerator,
} from "./FaviconGeneratorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function FaviconGeneratorTool({
  backHref = "/category/security-utilities",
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
    sourceMode,
    setSourceMode,
    glyphText,
    setGlyphText,
    bgColor,
    setBgColor,
    textColor,
    setTextColor,
    radiusRatio,
    handleRadiusChange,
    uploadedImage,
    errorMessage,
    copiedHtml,
    htmlSnippet,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleImageUpload,
    handleDownloadSize,
    handleCopySnippet,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useFaviconGenerator({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-indigo-50/55 dark:bg-[#070919] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#101533] text-slate-800 dark:text-indigo-50 border border-indigo-200/80 dark:border-indigo-500/20 hover:bg-indigo-50/70 dark:hover:bg-[#18204a] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#101533] text-slate-900 dark:text-indigo-50 border border-indigo-200/75 dark:border-indigo-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-indigo-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500 shrink-0">
                <AppWindow className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Favicon Generator
                </h1>
                <p className="text-xs text-slate-500 dark:text-indigo-200/70 truncate">
                  Create crisp favicons from text, emoji, or uploaded images
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-[#0a0e24] text-slate-700 dark:text-indigo-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center rounded-2xl bg-slate-50 dark:bg-[#0a0e24] border border-slate-200/80 dark:border-indigo-900/70 p-4">
            <canvas
              ref={previewCanvasRef}
              className="h-28 w-28 rounded-2xl shadow-sm"
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSourceMode("text")}
              className={`h-9 rounded-xl text-xs font-bold border transition cursor-pointer ${
                sourceMode === "text"
                  ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                  : "bg-slate-50 dark:bg-[#0a0e24] text-slate-700 dark:text-indigo-200 border-slate-200 dark:border-indigo-800/70"
              }`}
            >
              Text / Emoji
            </button>
            <button
              type="button"
              onClick={() => {
                if (uploadedImage) {
                  setSourceMode("image");
                } else {
                  fileInputRef.current?.click();
                }
              }}
              className={`h-9 rounded-xl text-xs font-bold border transition cursor-pointer ${
                sourceMode === "image"
                  ? "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                  : "bg-slate-50 dark:bg-[#0a0e24] text-slate-700 dark:text-indigo-200 border-slate-200 dark:border-indigo-800/70"
              }`}
            >
              Upload Image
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

          {sourceMode === "text" ? (
            <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#0a0e24] border border-slate-200/80 dark:border-indigo-900/70 p-3 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="favicon-glyph-input"
                    className="block text-[11px] font-bold text-slate-600 dark:text-indigo-200/80 mb-1"
                  >
                    Text / Emoji (1–3 chars)
                  </label>
                  <input
                    id="favicon-glyph-input"
                    type="text"
                    maxLength={4}
                    value={glyphText}
                    onChange={(e) => setGlyphText(e.target.value)}
                    className="w-full h-9 rounded-xl bg-white dark:bg-[#101533] border border-slate-200 dark:border-indigo-800/70 px-3 text-xs font-bold"
                  />
                </div>
                <div>
                  <label
                    htmlFor="favicon-text-color"
                    className="block text-[11px] font-bold text-slate-600 dark:text-indigo-200/80 mb-1"
                  >
                    Text Color
                  </label>
                  <input
                    id="favicon-text-color"
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full h-9 rounded-xl bg-white dark:bg-[#101533] border border-slate-200 dark:border-indigo-800/70 p-1 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border border-dashed border-indigo-300 dark:border-indigo-700/80 bg-indigo-50/50 dark:bg-[#0a0e24] hover:bg-indigo-50 dark:hover:bg-[#18204a] p-3 flex items-center justify-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-200 transition cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>
                  {uploadedImage
                    ? "Change Uploaded Image"
                    : "Select Image for Favicon"}
                </span>
              </button>
            </div>
          )}

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#0a0e24] border border-slate-200/80 dark:border-indigo-900/70 p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-indigo-200">
                Background & Corner Radius
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Radius in Pro</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {PRESET_BG_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select color ${hex}`}
                  onClick={() => setBgColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`h-7 w-7 rounded-lg border transition cursor-pointer ${
                    bgColor.toLowerCase() === hex.toLowerCase()
                      ? "ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-[#0a0e24] border-white"
                      : "border-black/15"
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom Background Color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-7 w-9 rounded-lg border border-slate-200 dark:border-indigo-800/70 p-0.5 bg-white dark:bg-[#101533] cursor-pointer ml-auto"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span>Corner Radius: {radiusRatio}%</span>
                {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={radiusRatio}
                onChange={(e) => handleRadiusChange(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2">
            {FAVICON_SIZES.map((item) => {
              const locked = Boolean(item.isProOnly && !proActive);
              return (
                <button
                  key={item.size}
                  type="button"
                  onClick={() => handleDownloadSize(item)}
                  className={`h-10 rounded-xl px-3 text-xs font-bold border inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    item.size === 32
                      ? "bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white border-indigo-600 dark:border-indigo-500"
                      : "bg-slate-50 dark:bg-[#0a0e24] text-slate-800 dark:text-indigo-100 border-slate-200 dark:border-indigo-800/70 hover:bg-indigo-50/70 dark:hover:bg-[#18204a]"
                  }`}
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {locked && <Lock className="h-3 w-3 text-amber-500 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#0a0e24] border border-slate-200/80 dark:border-indigo-900/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-indigo-200">
                <Code2 className="h-3.5 w-3.5" />
                <span>HTML Head Tags</span>
              </span>
              <button
                type="button"
                onClick={() => void handleCopySnippet()}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
              >
                {copiedHtml ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Tags</span>
                  </>
                )}
                {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
              </button>
            </div>
            <pre className="text-[10px] font-mono leading-relaxed text-slate-600 dark:text-indigo-200/75 overflow-x-auto whitespace-pre">
              {htmlSnippet}
            </pre>
          </div>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#101533] border border-indigo-200 dark:border-indigo-700/60 p-6 shadow-2xl text-slate-900 dark:text-indigo-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-indigo-200/75 mt-1.5 leading-relaxed">
              Export 16×16, 180×180 Apple Touch, and 512×512 app icons, adjust
              corner radius, and copy HTML link tags with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-indigo-800 text-slate-700 dark:text-indigo-200 hover:bg-slate-50 dark:hover:bg-[#18204a] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white cursor-pointer"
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