"use client";

import React, { useRef } from "react";
import {
  ArrowLeft,
  Check,
  Crown,
  Download,
  Gauge,
  Lock,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  formatSecToTime,
  useVideoTrimmer,
  VideoQualityOption,
  VideoSpeedOption,
} from "./VideoTrimmerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const SPEED_OPTIONS: VideoSpeedOption[] = [0.5, 1, 1.25, 1.5, 2];

const QUALITY_OPTIONS: Array<{ id: VideoQualityOption; label: string }> = [
  { id: "standard", label: "720p" },
  { id: "high", label: "1080p" },
  { id: "original", label: "Max" },
];

export default function VideoTrimmerTool({
  backHref = "/category/video-tool",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    videoRef,
    videoUrl,
    durationSec,
    currentTimeSec,
    startSec,
    endSec,
    soundEnabled,
    speed,
    quality,
    isExporting,
    exportProgress,
    downloadedNotice,
    statusError,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleVideoUpload,
    handleLoadedMetadata,
    handleTimeUpdate,
    handleSetStartFromCurrent,
    handleSetEndFromCurrent,
    handleStartChange,
    handleEndChange,
    handleToggleSound,
    handleSelectSpeed,
    handleSelectQuality,
    handleDownloadTrimmed,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useVideoTrimmer({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  const trimmedDuration = Math.max(0, endSec - startSec);

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-sky-50/75 dark:bg-[#05121d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b2133] text-slate-800 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 hover:bg-sky-50 dark:hover:bg-[#11314d] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/25">
              <Crown className="h-3.5 w-3.5 text-sky-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/30 hover:bg-sky-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-sky-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b2133] text-slate-900 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-sky-100 dark:border-sky-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950 shrink-0">
                <Scissors className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Video Trimmer
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Cut video clips, toggle sound, adjust speed & quality
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-sky-200/80 dark:border-sky-800/70 bg-sky-50/60 dark:bg-[#071724] text-slate-700 dark:text-sky-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={(e) => {
              handleVideoUpload(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
            className="hidden"
          />

          <div className="mt-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-9 rounded-xl px-3 border border-sky-300 dark:border-sky-700/80 bg-sky-50/80 dark:bg-[#071724] hover:bg-sky-100/80 dark:hover:bg-[#11314d] text-xs font-bold text-sky-950 dark:text-sky-200 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Video className="h-3.5 w-3.5" />
              <span>{videoUrl ? "Change Video" : "Upload Video"}</span>
            </button>
          </div>

          {videoUrl ? (
            <div className="mt-3 rounded-2xl overflow-hidden border border-sky-200/80 dark:border-sky-800/70 bg-black">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdate}
                className="w-full max-h-48 object-contain block mx-auto"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 h-32 w-full rounded-2xl border border-dashed border-sky-300 dark:border-sky-700/80 bg-sky-50/60 dark:bg-[#071724] hover:bg-sky-100/60 dark:hover:bg-[#11314d] flex flex-col items-center justify-center gap-1.5 text-center p-3 transition cursor-pointer"
            >
              <Video className="h-5 w-5 text-sky-500 dark:text-sky-400" />
              <span className="text-xs font-bold text-sky-950 dark:text-sky-100">
                Upload a video to trim & export
              </span>
              <span className="text-[11px] text-slate-500 dark:text-sky-200/65">
                Supports MP4, WebM, MOV directly in browser
              </span>
            </button>
          )}

          <div className="mt-3 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-700 dark:text-sky-200/85">
              <span>Now: {formatSecToTime(currentTimeSec)}</span>
              <span>Clip: {formatSecToTime(trimmedDuration)}</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span>Start: {formatSecToTime(startSec)}</span>
                <button
                  type="button"
                  disabled={!videoUrl}
                  onClick={handleSetStartFromCurrent}
                  className="px-2 py-0.5 rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-[#0b2133] font-bold text-sky-900 dark:text-sky-200 cursor-pointer disabled:opacity-40"
                >
                  Use Current
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, durationSec)}
                step={0.1}
                value={startSec}
                disabled={!videoUrl}
                onChange={(e) => handleStartChange(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span>End: {formatSecToTime(endSec)}</span>
                <button
                  type="button"
                  disabled={!videoUrl}
                  onClick={handleSetEndFromCurrent}
                  className="px-2 py-0.5 rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-[#0b2133] font-bold text-sky-900 dark:text-sky-200 cursor-pointer disabled:opacity-40"
                >
                  Use Current
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, durationSec)}
                step={0.1}
                value={endSec}
                disabled={!videoUrl}
                onChange={(e) => handleEndChange(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="pt-1 flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-sky-200">
                Video Sound
              </span>
              <button
                type="button"
                onClick={handleToggleSound}
                className={`h-8 px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                  soundEnabled
                    ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                    : "bg-white dark:bg-[#0b2133] text-slate-700 dark:text-sky-200 border-sky-200 dark:border-sky-700"
                }`}
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Sound On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5" />
                    <span>Sound Off</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-2.5 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-sky-200">
                <Gauge className="h-3.5 w-3.5 text-sky-500" />
                <span>Video Speed</span>
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Pro</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {SPEED_OPTIONS.map((sp) => {
                const active = speed === sp;
                const locked = !proActive && sp !== 1;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => handleSelectSpeed(sp)}
                    className={`h-8 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                      active
                        ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950"
                        : "bg-white dark:bg-[#0b2133] text-slate-700 dark:text-sky-200 border border-sky-200/80 dark:border-sky-800/70"
                    }`}
                  >
                    <span>{sp}x</span>
                    {locked && <Lock className="h-2.5 w-2.5 text-sky-500" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-sky-200">
                <SlidersHorizontal className="h-3.5 w-3.5 text-sky-500" />
                <span>Quality</span>
              </span>
              <div className="inline-flex rounded-xl bg-sky-100/70 dark:bg-[#0b2133] p-0.5 border border-sky-200/80 dark:border-sky-800/70">
                {QUALITY_OPTIONS.map((q) => {
                  const active = quality === q.id;
                  const locked = !proActive && q.id !== "standard";
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleSelectQuality(q.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                        active
                          ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950"
                          : "text-slate-700 dark:text-sky-200"
                      }`}
                    >
                      <span>{q.label}</span>
                      {locked && <Lock className="h-2.5 w-2.5 text-sky-500" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {isExporting && (
            <div className="mt-3 rounded-2xl bg-sky-50 dark:bg-[#071724] border border-sky-200 dark:border-sky-800/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-sky-900 dark:text-sky-200">
                <span>Rendering trimmed video...</span>
                <span className="font-mono">{exportProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-sky-200/80 dark:bg-sky-950 overflow-hidden">
                <div
                  style={{ width: `${exportProgress}%` }}
                  className="h-full rounded-full bg-sky-500 dark:bg-sky-400 transition-all duration-150"
                />
              </div>
            </div>
          )}

          {downloadedNotice && !isExporting && (
            <div className="mt-3 rounded-2xl bg-sky-50 dark:bg-[#071724] border border-sky-200 dark:border-sky-800/70 px-3.5 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200 inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-sky-500 shrink-0" />
              <span>Render complete — download started automatically.</span>
            </div>
          )}

          {statusError && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {statusError}
            </div>
          )}

          <button
            type="button"
            disabled={!videoUrl || isExporting}
            onClick={() => void handleDownloadTrimmed()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {isExporting
                ? `Rendering (${exportProgress}%)`
                : "Download Trimmed Video"}
            </span>
          </button>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b2133] border border-sky-200 dark:border-sky-700/60 p-6 shadow-2xl text-slate-900 dark:text-sky-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-sky-200/75 mt-1.5 leading-relaxed">
              Unlock custom playback speed (`0.5x`–`2x`) and `1080p` / `Max`
              export quality with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-sky-200 dark:border-sky-800 text-slate-700 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-[#11314d] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 cursor-pointer"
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