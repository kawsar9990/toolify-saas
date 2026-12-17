"use client";


import {
  ArrowLeft,
  Crown,
  Download,
  Film,
  Lock,
  RotateCcw,
  Shrink,
  Video,
} from "lucide-react";
import {
  formatFileSize,
  useVideoCompressor,
} from "./VideoCompressorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function VideoCompressorTool({
  backHref = "/categories/video-tool",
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
    selectedFile,
    resolution,
    compressionLevel,
    isCompressing,
    progress,
    error,
    result,
    isPro: proActive,
    paidModalOpen,
    handleFileChange,
    triggerFilePicker,
    handleSelectResolution,
    handleSelectCompressionLevel,
    handleCompressVideo,
    handleDownload,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useVideoCompressor({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/50 dark:bg-[#081310] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
   
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0e1f1a] text-slate-800 dark:text-emerald-50 border border-emerald-200/80 dark:border-emerald-500/20 hover:bg-emerald-50/70 dark:hover:bg-[#142c25] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0e1f1a] text-slate-900 dark:text-emerald-50 border border-emerald-200/75 dark:border-emerald-500/20 shadow-xl"
        >
      
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <Shrink className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Video Compressor
                </h1>
                <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
                  Lightweight browser compression with zero heavy WASM
                </p>
              </div>
            </div>

            {selectedFile && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isCompressing}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#07110e] text-slate-700 dark:text-emerald-200 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-50 transition cursor-pointer shrink-0"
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
              accept="video/mp4,video/webm,video/quicktime,video/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={triggerFilePicker}
              disabled={isCompressing}
              className="w-full rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/50 dark:bg-[#07110e] hover:bg-emerald-50 dark:hover:bg-[#0b1a16] py-6 px-4 text-center flex flex-col items-center justify-center disabled:opacity-60 transition cursor-pointer"
            >
              <div className="h-11 w-11 rounded-2xl bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mb-2">
                <Video className="h-5 w-5" />
              </div>
              <p className="text-sm font-bold truncate max-w-full">
                {selectedFile ? selectedFile.name : "Choose a video file"}
              </p>
              <p className="text-xs text-slate-500 dark:text-emerald-200/70 mt-0.5">
                {selectedFile
                  ? `Original size: ${formatFileSize(selectedFile.size)}`
                  : proActive
                  ? "MP4, WEBM, MOV • Up to 150 MB in Pro"
                  : "MP4, WEBM, MOV • Up to 25 MB in Free"}
              </p>
            </button>
          </div>

         
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          
            <div className="rounded-2xl bg-slate-50 dark:bg-[#07110e] border border-slate-200/80 dark:border-emerald-900/70 p-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300/70 block mb-2">
                Max Resolution
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectResolution("480p")}
                  disabled={isCompressing}
                  className={`h-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                    resolution === "480p"
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "bg-white dark:bg-[#0e1f1a] text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-800/70"
                  }`}
                >
                  480p
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectResolution("720p")}
                  disabled={isCompressing}
                  className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                    resolution === "720p"
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "bg-white dark:bg-[#0e1f1a] text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-800/70"
                  }`}
                >
                  <span>720p</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </button>
              </div>
            </div>

            
            <div className="rounded-2xl bg-slate-50 dark:bg-[#07110e] border border-slate-200/80 dark:border-emerald-900/70 p-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300/70 block mb-2">
                Compression Mode
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectCompressionLevel("balanced")}
                  disabled={isCompressing}
                  className={`h-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                    compressionLevel === "balanced"
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "bg-white dark:bg-[#0e1f1a] text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-800/70"
                  }`}
                >
                  Balanced
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCompressionLevel("high")}
                  disabled={isCompressing}
                  className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                    compressionLevel === "high"
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "bg-white dark:bg-[#0e1f1a] text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-800/70"
                  }`}
                >
                  <span>Max Save</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

         
          <button
            type="button"
            onClick={() => void handleCompressVideo()}
            disabled={!selectedFile || isCompressing}
            className="mt-4 w-full h-11 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white disabled:opacity-45 inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Film className="h-4 w-4" />
            <span>
              {isCompressing ? `Compressing (${progress}%)...` : "Compress Video"}
            </span>
          </button>

         
          {isCompressing && (
            <div className="mt-3 w-full h-2 rounded-full bg-slate-200 dark:bg-emerald-950 overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          
          {result && (
            <div className="mt-4 rounded-2xl bg-emerald-50/75 dark:bg-[#07110e] border border-emerald-200 dark:border-emerald-800/80 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-2">
                <span>Compression Complete</span>
                <span>{result.savedPercent}% smaller</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div className="rounded-xl bg-white dark:bg-[#0e1f1a] border border-slate-200/80 dark:border-emerald-900/70 p-2.5">
                  <span className="text-[11px] text-slate-500 dark:text-emerald-300/70 block">
                    Original
                  </span>
                  <span className="font-bold">
                    {formatFileSize(result.originalSize)}
                  </span>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#0e1f1a] border border-slate-200/80 dark:border-emerald-900/70 p-2.5">
                  <span className="text-[11px] text-slate-500 dark:text-emerald-300/70 block">
                    Compressed
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    {formatFileSize(result.compressedSize)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                className="w-full h-10 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download ({result.fileName})</span>
              </button>
            </div>
          )}
        </div>
      </div>

     
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0e1f1a] border border-emerald-200 dark:border-emerald-700/60 p-6 shadow-2xl text-slate-900 dark:text-emerald-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-emerald-200/75 mt-1.5 leading-relaxed">
              Unlock 720p output, Max Save compression mode, and up to 150 MB
              video size support with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[#142c25] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white cursor-pointer"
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