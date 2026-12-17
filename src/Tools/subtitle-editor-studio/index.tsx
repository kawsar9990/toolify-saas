"use client";

import { useRef } from "react";
import {
  ArrowLeft,
  Captions,
  Check,
  Clock,
  Crown,
  Download,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Video,
} from "lucide-react";
import {
  formatMsToTime,
  useSubtitleEditorStudio,
} from "./SubtitleEditorStudioLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function SubtitleEditorStudioTool({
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
    currentTimeMs,
    activeCue,
    cues,
    shiftMsInput,
    setShiftMsInput,
    fontSizePct,
    handleFontSizeChange,
    isExporting,
    exportProgress,
    downloadedNotice,
    statusError,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleVideoUpload,
    handleVideoTimeUpdate,
    handleAddCueAtCurrentTime,
    handleSetCueStartFromVideo,
    handleSetCueEndFromVideo,
    handleDeleteCue,
    handleUpdateCueText,
    handleUpdateCueStart,
    handleUpdateCueEnd,
    handleApplyTimeShift,
    handleDownloadMp4,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useSubtitleEditorStudio({ backHref, isPro, onUpgradeClick });

  const videoInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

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
                <Captions className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Subtitle Editor Studio
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Upload video, sync subtitles live, and download MP4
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
            ref={videoInputRef}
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
              onClick={() => videoInputRef.current?.click()}
              className="w-full h-9 rounded-xl px-3 border border-sky-300 dark:border-sky-700/80 bg-sky-50/80 dark:bg-[#071724] hover:bg-sky-100/80 dark:hover:bg-[#11314d] text-xs font-bold text-sky-950 dark:text-sky-200 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Video className="h-3.5 w-3.5" />
              <span>{videoUrl ? "Change Video" : "Upload Video"}</span>
            </button>
          </div>

          {videoUrl ? (
            <div className="mt-3 relative rounded-2xl overflow-hidden border border-sky-200/80 dark:border-sky-800/70 bg-black">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                onTimeUpdate={handleVideoTimeUpdate}
                className="w-full max-h-48 object-contain block mx-auto"
              />
              {activeCue?.text && (
                <div className="pointer-events-none absolute inset-x-3 bottom-10 flex justify-center">
                  <div className="rounded-lg bg-black/80 px-2.5 py-1 text-center text-xs font-semibold text-white shadow whitespace-pre-line">
                    {activeCue.text}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="mt-3 h-32 w-full rounded-2xl border border-dashed border-sky-300 dark:border-sky-700/80 bg-sky-50/60 dark:bg-[#071724] hover:bg-sky-100/60 dark:hover:bg-[#11314d] flex flex-col items-center justify-center gap-1.5 text-center p-3 transition cursor-pointer"
            >
              <Video className="h-5 w-5 text-sky-500 dark:text-sky-400" />
              <span className="text-xs font-bold text-sky-950 dark:text-sky-100">
                Upload a video to add & preview subtitles
              </span>
              <span className="text-[11px] text-slate-500 dark:text-sky-200/65">
                Supports MP4, WebM, MOV directly in browser
              </span>
            </button>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 px-3 py-2 text-xs">
            <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-sky-200/85">
              Time: {formatMsToTime(currentTimeMs)}
            </span>

            <button
              type="button"
              onClick={handleAddCueAtCurrentTime}
              className="h-8 rounded-xl px-2.5 bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Cue Here</span>
            </button>
          </div>

          <div className="mt-2.5 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-sky-200">
                <Clock className="h-3.5 w-3.5 text-sky-500" />
                <span>Shift All Timings (ms)</span>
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
            <div className="flex items-center gap-2">
              <input
                type="number"
                step={100}
                value={shiftMsInput}
                onChange={(e) => setShiftMsInput(e.target.value)}
                aria-label="Time shift in milliseconds"
                className="flex-1 h-8 rounded-xl bg-white dark:bg-[#0b2133] border border-sky-200/80 dark:border-sky-800/70 px-3 text-xs font-mono font-bold"
              />
              <button
                type="button"
                onClick={handleApplyTimeShift}
                className="h-8 rounded-xl px-3 border border-sky-300 dark:border-sky-700/70 bg-white dark:bg-[#0b2133] text-sky-950 dark:text-sky-200 hover:bg-sky-100/70 dark:hover:bg-[#11314d] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>Shift Cues</span>
                {!proActive && <Lock className="h-3 w-3 text-sky-500" />}
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span>Caption Size: {fontSizePct}%</span>
                {!proActive && <Lock className="h-3 w-3 text-sky-500" />}
              </div>
              <input
                type="range"
                min={3}
                max={12}
                value={fontSizePct}
                onChange={(e) => handleFontSizeChange(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-3 max-h-56 overflow-y-auto space-y-2 pr-1">
            {cues.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sky-200 dark:border-sky-800/70 p-5 text-center text-xs text-slate-400 dark:text-sky-200/50">
                No subtitle cues yet. Click Add Cue Here to create one.
              </div>
            ) : (
              cues.map((cue, index) => {
                const isPlayingCue = activeCue?.id === cue.id;
                return (
                  <div
                    key={cue.id}
                    className={`rounded-2xl border p-2.5 space-y-2 transition ${
                      isPlayingCue
                        ? "bg-sky-100/80 dark:bg-[#10304d] border-sky-400 dark:border-sky-400/60"
                        : "bg-sky-50/55 dark:bg-[#071724] border-sky-200/75 dark:border-sky-800/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-[11px] font-mono">
                      <span className="font-bold text-sky-700 dark:text-sky-300">
                        #{index + 1}
                      </span>

                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          defaultValue={formatMsToTime(cue.startMs)}
                          onBlur={(e) =>
                            handleUpdateCueStart(cue.id, e.target.value)
                          }
                          aria-label={`Start time for cue ${index + 1}`}
                          className="w-20 h-7 rounded-lg bg-white dark:bg-[#0b2133] border border-sky-200/80 dark:border-sky-800/70 px-1.5 text-[11px] font-mono"
                        />
                        {videoUrl && (
                          <button
                            type="button"
                            onClick={() => handleSetCueStartFromVideo(cue.id)}
                            className="h-7 px-1.5 rounded-lg border border-sky-300 dark:border-sky-700/70 bg-white dark:bg-[#0b2133] text-[10px] font-sans font-bold text-sky-900 dark:text-sky-200 cursor-pointer"
                          >
                            Set Start
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          defaultValue={formatMsToTime(cue.endMs)}
                          onBlur={(e) =>
                            handleUpdateCueEnd(cue.id, e.target.value)
                          }
                          aria-label={`End time for cue ${index + 1}`}
                          className="w-20 h-7 rounded-lg bg-white dark:bg-[#0b2133] border border-sky-200/80 dark:border-sky-800/70 px-1.5 text-[11px] font-mono"
                        />
                        {videoUrl && (
                          <button
                            type="button"
                            onClick={() => handleSetCueEndFromVideo(cue.id)}
                            className="h-7 px-1.5 rounded-lg border border-sky-300 dark:border-sky-700/70 bg-white dark:bg-[#0b2133] text-[10px] font-sans font-bold text-sky-900 dark:text-sky-200 cursor-pointer"
                          >
                            Set End
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteCue(cue.id)}
                        aria-label={`Delete cue ${index + 1}`}
                        className="h-7 w-7 rounded-lg border border-sky-200/80 dark:border-sky-800/70 bg-white dark:bg-[#0b2133] text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      value={cue.text}
                      onChange={(e) =>
                        handleUpdateCueText(cue.id, e.target.value)
                      }
                      className="w-full rounded-xl bg-white dark:bg-[#0b2133] border border-sky-200/80 dark:border-sky-800/70 p-2 text-xs leading-snug text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40 resize-none"
                    />
                  </div>
                );
              })
            )}
          </div>

          {isExporting && (
            <div className="mt-3 rounded-2xl bg-sky-50 dark:bg-[#071724] border border-sky-200 dark:border-sky-800/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-sky-900 dark:text-sky-200">
                <span>Rendering MP4 with subtitles...</span>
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
            onClick={() => void handleDownloadMp4()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {isExporting
                ? `Rendering MP4 (${exportProgress}%)`
                : "Download MP4 with Subtitles"}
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
              Shift all subtitle timings in milliseconds and customize caption
              font size with Toolify Pro.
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