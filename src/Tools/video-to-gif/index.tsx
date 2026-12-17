"use client";

import {
  ArrowLeft,
  Clapperboard,
  Crown,
  Download,
  Film,
  Lock,
  RotateCcw,
  Video,
} from "lucide-react";
import {
  formatBytes,
  PRO_MAX_SECONDS,
  useVideoToGif,
} from "./VideoToGifLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function VideoToGifTool({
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
    videoUrl,
    videoDuration,
    startSec,
    clipSec,
    maxClipAllowed,
    resolution,
    fps,
    isEncoding,
    progress,
    error,
    result,
    isPro: proActive,
    paidModalOpen,
    handleFileChange,
    handleMetadataLoaded,
    triggerFilePicker,
    setStartSec,
    handleChangeClipSec,
    handleSmartHighlight,
    handleSelectResolution,
    handleSelectFps,
    handleGenerateGif,
    handleDownloadGif,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useVideoToGif({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const maxStartAllowed = Math.max(
    0,
    Number(Math.max(0, videoDuration - 0.5).toFixed(1))
  );

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-violet-50/55 dark:bg-[#110a1c] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
     
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#1a102b] text-slate-800 dark:text-violet-50 border border-violet-200/80 dark:border-violet-500/20 hover:bg-violet-50/70 dark:hover:bg-[#23163a] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#1a102b] text-slate-900 dark:text-violet-50 border border-violet-200/75 dark:border-violet-500/20 shadow-xl"
        >
       
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-violet-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white dark:bg-violet-500 shrink-0">
                <Clapperboard className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Video to GIF
                </h1>
                <p className="text-xs text-slate-500 dark:text-violet-200/70 truncate">
                  Lightweight browser GIF maker with trim & smart highlight
                </p>
              </div>
            </div>

            {selectedFile && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isEncoding}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-violet-800/70 bg-slate-50 dark:bg-[#0e0817] text-slate-700 dark:text-violet-200 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-50 transition cursor-pointer shrink-0"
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

            {!videoUrl ? (
              <button
                type="button"
                onClick={triggerFilePicker}
                disabled={isEncoding}
                className="w-full rounded-2xl border-2 border-dashed border-violet-300 dark:border-violet-700/70 bg-violet-50/50 dark:bg-[#0e0817] hover:bg-violet-50 dark:hover:bg-[#150c24] py-7 px-4 text-center flex flex-col items-center justify-center disabled:opacity-60 transition cursor-pointer"
              >
                <div className="h-11 w-11 rounded-2xl bg-violet-600/15 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 flex items-center justify-center mb-2">
                  <Video className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold">Choose video to convert</p>
                <p className="text-xs text-slate-500 dark:text-violet-200/70 mt-0.5">
                  {proActive
                    ? "MP4, WEBM, MOV • Up to 10s GIF in Pro"
                    : "MP4, WEBM, MOV • Up to 4s GIF in Free"}
                </p>
              </button>
            ) : (
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0e0817] border border-slate-200/80 dark:border-violet-900/70 p-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold truncate">
                    {selectedFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={triggerFilePicker}
                    disabled={isEncoding}
                    className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                <video
                  src={videoUrl}
                  controls
                  muted
                  playsInline
                  onLoadedMetadata={(e) =>
                    handleMetadataLoaded(e.currentTarget.duration)
                  }
                  className="w-full max-h-[200px] rounded-xl bg-black object-contain"
                />
              </div>
            )}
          </div>

         
          {videoUrl && (
            <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#0e0817] border border-slate-200/80 dark:border-violet-900/70 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Clip Trim ({startSec.toFixed(1)}s –{" "}
                  {Math.min(videoDuration || startSec + clipSec, startSec + clipSec).toFixed(1)}s)
                </span>
                <button
                  type="button"
                  onClick={handleSmartHighlight}
                  disabled={isEncoding || videoDuration <= 0}
                  className="text-xs font-bold text-violet-700 dark:text-violet-300 bg-violet-600/10 dark:bg-violet-500/20 px-2.5 py-1 rounded-lg hover:bg-violet-600/20 transition cursor-pointer"
                >
                  Smart Highlight
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-violet-300/75 block mb-1">
                    Start Time (sec)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={maxStartAllowed}
                    step={0.5}
                    value={Math.min(startSec, maxStartAllowed)}
                    disabled={isEncoding}
                    onChange={(e) => setStartSec(Number(e.target.value))}
                    className="w-full accent-violet-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 dark:text-violet-300/75 block mb-1">
                    Duration: {clipSec}s (Max {maxClipAllowed}s)
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={PRO_MAX_SECONDS}
                    step={0.5}
                    value={clipSec}
                    disabled={isEncoding}
                    onChange={(e) => handleChangeClipSec(Number(e.target.value))}
                    className="w-full accent-violet-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

         
          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#0e0817] border border-slate-200/80 dark:border-violet-900/70 p-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 block mb-2">
                Resolution Width
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectResolution("320p")}
                  disabled={isEncoding}
                  className={`h-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                    resolution === "320p"
                      ? "bg-violet-600 text-white dark:bg-violet-500"
                      : "bg-white dark:bg-[#1a102b] text-slate-700 dark:text-violet-200 border border-slate-200 dark:border-violet-800/70"
                  }`}
                >
                  320px
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectResolution("480p")}
                  disabled={isEncoding}
                  className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                    resolution === "480p"
                      ? "bg-violet-600 text-white dark:bg-violet-500"
                      : "bg-white dark:bg-[#1a102b] text-slate-700 dark:text-violet-200 border border-slate-200 dark:border-violet-800/70"
                  }`}
                >
                  <span>480px</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#0e0817] border border-slate-200/80 dark:border-violet-900/70 p-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 block mb-2">
                Frame Rate
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectFps(8)}
                  disabled={isEncoding}
                  className={`h-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                    fps === 8
                      ? "bg-violet-600 text-white dark:bg-violet-500"
                      : "bg-white dark:bg-[#1a102b] text-slate-700 dark:text-violet-200 border border-slate-200 dark:border-violet-800/70"
                  }`}
                >
                  8 FPS
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectFps(12)}
                  disabled={isEncoding}
                  className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                    fps === 12
                      ? "bg-violet-600 text-white dark:bg-violet-500"
                      : "bg-white dark:bg-[#1a102b] text-slate-700 dark:text-violet-200 border border-slate-200 dark:border-violet-800/70"
                  }`}
                >
                  <span>12 FPS</span>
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
            onClick={() => void handleGenerateGif()}
            disabled={!selectedFile || isEncoding}
            className="mt-4 w-full h-11 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white disabled:opacity-45 inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Film className="h-4 w-4" />
            <span>
              {isEncoding ? `Creating GIF (${progress}%)...` : "Create GIF"}
            </span>
          </button>

         
          {isEncoding && (
            <div className="mt-3 w-full h-2 rounded-full bg-slate-200 dark:bg-violet-950 overflow-hidden">
              <div
                className="h-full bg-violet-600 dark:bg-violet-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          
          {result && (
            <div className="mt-4 rounded-2xl bg-violet-50/75 dark:bg-[#0e0817] border border-violet-200 dark:border-violet-800/80 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-violet-800 dark:text-violet-300 mb-2">
                <span>
                  {result.width}×{result.height} • {result.frameCount} frames
                </span>
                <span>{formatBytes(result.sizeBytes)}</span>
              </div>

              <img
                src={result.url}
                alt="Generated GIF preview"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                className="w-full max-h-[220px] rounded-xl object-contain bg-white dark:bg-[#1a102b] border border-slate-200/80 dark:border-violet-900/70 mb-3 select-none"
              />

              <button
                type="button"
                onClick={handleDownloadGif}
                className="w-full h-10 rounded-xl text-xs font-bold bg-violet-700 hover:bg-violet-800 dark:bg-violet-500 dark:hover:bg-violet-600 text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download GIF ({result.fileName})</span>
              </button>
            </div>
          )}
        </div>
      </div>

     
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#1a102b] border border-violet-200 dark:border-violet-700/60 p-6 shadow-2xl text-slate-900 dark:text-violet-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-violet-200/75 mt-1.5 leading-relaxed">
              Unlock up to 10s GIF clips, sharper 480px width, and smoother 12
              FPS encoding with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-violet-800 text-slate-700 dark:text-violet-200 hover:bg-slate-50 dark:hover:bg-[#23163a] cursor-pointer"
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