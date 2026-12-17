"use client";

import { useRef } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  ImageDown,
  Lock,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  MaxDimensionOption,
  OutputFormat,
  useImageCompressor,
} from "./ImageCompressorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const DIMENSION_OPTIONS: { value: MaxDimensionOption; label: string }[] = [
  { value: "original", label: "Original" },
  { value: "1920", label: "1920px" },
  { value: "1280", label: "1280px" },
  { value: "800", label: "800px" },
];

export default function ImageCompressorTool({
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
    qualityPercent,
    format,
    maxDimension,
    customName,
    setCustomName,
    result,
    compressing,
    errorMessage,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleFileSelect,
    handleQualityChange,
    handleFormatChange,
    handleDimensionChange,
    handleDownload,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useImageCompressor({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-violet-50/55 dark:bg-[#0c081d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
 
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#160f30] text-slate-800 dark:text-violet-50 border border-violet-200/80 dark:border-violet-500/20 hover:bg-violet-50/70 dark:hover:bg-[#211747] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#160f30] text-slate-900 dark:text-violet-50 border border-violet-200/75 dark:border-violet-500/20 shadow-xl"
        >

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-violet-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white dark:bg-violet-500 shrink-0">
                <ImageDown className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Image Compressor Pro
                </h1>
                <p className="text-xs text-slate-500 dark:text-violet-200/70 truncate">
                  Reduce image file size in browser without heavy servers
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-violet-800/70 bg-slate-50 dark:bg-[#0d081f] text-slate-700 dark:text-violet-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

    
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const selected = e.target.files?.[0] ?? null;
                void handleFileSelect(selected);
                e.target.value = "";
              }}
              className="hidden"
            />

            <button
              type="button"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-violet-300 dark:border-violet-700/70 bg-violet-50/50 dark:bg-[#0d081f] hover:bg-violet-50 dark:hover:bg-[#1d1340] p-4 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <Upload className="h-5 w-5 text-violet-700 dark:text-violet-300" />
              <span className="text-xs font-bold text-violet-950 dark:text-violet-100">
                {compressing ? "Compressing Image..." : "Select Image File"}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-violet-200/70">
                JPG, PNG, or WebP · Fast client-side worker
              </span>
            </button>
          </div>

           <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#0d081f] border border-slate-200/80 dark:border-violet-900/70 p-3.5 space-y-3">
         
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-violet-200">
                  Compression Quality
                </span>
                <span className="font-mono font-bold text-violet-700 dark:text-violet-300">
                  {qualityPercent}%
                </span>
              </div>
              <input
                type="range"
                min={proActive ? 20 : 50}
                max={proActive ? 95 : 90}
                step={5}
                value={qualityPercent}
                onChange={(e) => void handleQualityChange(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

         
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 dark:text-violet-200 block">
                Output Format
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "image/jpeg", label: "JPEG (.jpg)" },
                    { id: "image/webp", label: "WebP (.webp)" },
                  ] as { id: OutputFormat; label: string }[]
                ).map((item) => {
                  const active = format === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void handleFormatChange(item.id)}
                      className={`h-9 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        active
                          ? "bg-violet-600 text-white border-violet-600 dark:bg-violet-500 dark:border-violet-500"
                          : "bg-white dark:bg-[#160f30] text-slate-700 dark:text-violet-200 border-slate-200 dark:border-violet-800/70"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

          
            <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-violet-900/60">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-violet-200">
                  Max Width / Height
                </span>
                {!proActive && (
                  <button
                    type="button"
                    onClick={openUpgradePrompt}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Resize in Pro</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {DIMENSION_OPTIONS.map((opt) => {
                  const active = maxDimension === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => void handleDimensionChange(opt.value)}
                      className={`h-8 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer ${
                        active && proActive
                          ? "bg-violet-600 text-white border-violet-600 dark:bg-violet-500"
                          : "bg-white dark:bg-[#160f30] text-slate-700 dark:text-violet-200 border-slate-200 dark:border-violet-800/70"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

   
          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

         
          {result && (
            <div className="mt-4 space-y-3">
         
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0d081f] border border-slate-200/80 dark:border-violet-900/70 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-violet-200">
                    Compressed Preview
                  </span>
                  {!proActive && (
                    <button
                      type="button"
                      onClick={openUpgradePrompt}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Preview in Pro</span>
                    </button>
                  )}
                </div>

                {proActive ? (
                  <img
                    src={result.previewUrl}
                    alt={result.fileName}
                    className="w-full max-h-44 object-contain rounded-xl bg-white dark:bg-[#160f30] border border-slate-200/80 dark:border-violet-900/60 p-1.5"
                  />
                ) : (
                  <p className="text-xs text-slate-500 dark:text-violet-200/70">
                    Upgrade to Pro for live compressed image preview and custom
                    file naming.
                  </p>
                )}
              </div>

       
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0d081f] border border-slate-200/80 dark:border-violet-900/70 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-violet-50 truncate">
                    {result.fileName}
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                    -{result.savedPercent}% saved
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-200/70 dark:border-violet-900/60">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-violet-200/65 block">
                      Original
                    </span>
                    <span className="font-mono font-bold">
                      {result.originalSizeLabel}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-violet-200/65 block">
                      Compressed
                    </span>
                    <span className="font-mono font-bold text-violet-700 dark:text-violet-300">
                      {result.compressedSizeLabel}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-violet-200/65 block">
                      Dimensions
                    </span>
                    <span className="font-mono font-bold">
                      {result.width}×{result.height}
                    </span>
                  </div>
                </div>
              </div>

            
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0d081f] border border-slate-200/80 dark:border-violet-900/70 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="img-custom-name"
                    className="font-bold text-slate-700 dark:text-violet-200"
                  >
                    Output File Name
                  </label>
                  {!proActive && (
                    <button
                      type="button"
                      onClick={openUpgradePrompt}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Pro</span>
                    </button>
                  )}
                </div>
                <input
                  id="img-custom-name"
                  type="text"
                  disabled={!proActive}
                  value={proActive ? customName : `${result.baseName}-compressed`}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full h-10 rounded-xl bg-white dark:bg-[#160f30] border border-slate-200 dark:border-violet-800/80 px-3 text-xs font-mono text-slate-900 dark:text-violet-50 disabled:opacity-65"
                />
              </div>

           
              <button
                type="button"
                disabled={compressing}
                onClick={handleDownload}
                className="w-full h-11 rounded-2xl bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>Download Compressed (.{result.extension})</span>
              </button>

             
              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-violet-300 dark:border-violet-700/70 bg-violet-50 dark:bg-[#0d081f] text-violet-950 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-[#1d1340] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Compression Summary</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Compression Summary</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

     
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#160f30] border border-violet-200 dark:border-violet-700/60 p-6 shadow-2xl text-slate-900 dark:text-violet-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-violet-200/75 mt-1.5 leading-relaxed">
              Unlock dimension resizing, live compressed preview, wider quality
              range, and custom output file naming.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-violet-800 text-slate-700 dark:text-violet-200 hover:bg-slate-50 dark:hover:bg-[#211747] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 text-white cursor-pointer"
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