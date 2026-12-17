"use client";

import {
  ArrowLeft,
  Crown,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { useTextToSpeechStudio } from "./TextToSpeechStudioLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function TextToSpeechStudioTool({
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
    isSupported,
    text,
    setText,
    voices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    rate,
    handleRateChange,
    pitch,
    handlePitchChange,
    volume,
    handleVolumeChange,
    playbackState,
    errorMessage,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleSpeak,
    handlePause,
    handleStop,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useTextToSpeechStudio({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const isSpeaking = playbackState === "speaking";
  const isPaused = playbackState === "paused";
  const isActive = isSpeaking || isPaused;

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-violet-50/55 dark:bg-[#0b0718] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#150f2e] text-slate-800 dark:text-violet-50 border border-violet-200/80 dark:border-violet-500/20 hover:bg-violet-50/70 dark:hover:bg-[#201745] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#150f2e] text-slate-900 dark:text-violet-50 border border-violet-200/75 dark:border-violet-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-violet-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white dark:bg-violet-500 shrink-0">
                <Volume2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Text to Speech Studio
                </h1>
                <p className="text-xs text-slate-500 dark:text-violet-200/70 truncate">
                  Convert written text into natural speech in your browser
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-violet-800/70 bg-slate-50 dark:bg-[#0e0921] text-slate-700 dark:text-violet-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="tts-text-input"
                className="text-xs font-bold text-slate-700 dark:text-violet-200"
              >
                Script / Text
              </label>
              <span className="text-[11px] font-mono text-slate-400 dark:text-violet-200/60">
                {text.length} chars
              </span>
            </div>
            <textarea
              id="tts-text-input"
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write or paste text to read aloud..."
              className="w-full rounded-2xl bg-slate-50 dark:bg-[#0e0921] border border-slate-200 dark:border-violet-800/80 p-3 text-xs leading-relaxed text-slate-900 dark:text-violet-50 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-y"
            />
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#0e0921] border border-slate-200/80 dark:border-violet-900/70 p-3 space-y-3 text-xs">
            <div>
              <label
                htmlFor="tts-voice-select"
                className="block text-[11px] font-bold text-slate-600 dark:text-violet-200/80 mb-1"
              >
                Voice ({voices.length} available)
              </label>
              <select
                id="tts-voice-select"
                value={selectedVoiceUri}
                onChange={(e) => setSelectedVoiceUri(e.target.value)}
                disabled={voices.length === 0}
                className="w-full h-9 rounded-xl bg-white dark:bg-[#150f2e] border border-slate-200 dark:border-violet-800/70 px-3 text-xs font-semibold text-slate-800 dark:text-violet-100 disabled:opacity-60"
              >
                {voices.length === 0 ? (
                  <option value="">Default System Voice</option>
                ) : (
                  voices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[11px] font-bold text-slate-600 dark:text-violet-200/80">
                Voice Tuning
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Tuning in Pro</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Speed: {rate.toFixed(1)}x</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={rate}
                  onChange={(e) => handleRateChange(Number(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Pitch: {pitch.toFixed(1)}</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={pitch}
                  onChange={(e) => handlePitchChange(Number(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span>Vol: {Math.round(volume * 100)}%</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {(!isSupported || errorMessage) && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage ||
                "Your browser does not support Web Speech synthesis."}
            </div>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={!isSupported || !text.trim() || isSpeaking}
              onClick={handleSpeak}
              className="h-10 rounded-xl bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isPaused ? "Resume" : "Speak"}</span>
            </button>

            <button
              type="button"
              disabled={!isSupported || !isSpeaking}
              onClick={handlePause}
              className="h-10 rounded-xl border border-violet-300 dark:border-violet-700/70 bg-violet-50 dark:bg-[#0e0921] text-violet-950 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-[#201745] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </button>

            <button
              type="button"
              disabled={!isSupported || !isActive}
              onClick={handleStop}
              className="h-10 rounded-xl border border-slate-200 dark:border-violet-800/70 bg-slate-50 dark:bg-[#0e0921] text-slate-800 dark:text-violet-100 hover:bg-slate-100 dark:hover:bg-[#201745] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Square className="h-3.5 w-3.5" />
              <span>Stop</span>
            </button>
          </div>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#150f2e] border border-violet-200 dark:border-violet-700/60 p-6 shadow-2xl text-slate-900 dark:text-violet-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-violet-200/75 mt-1.5 leading-relaxed">
              Customize speech speed, pitch, and volume levels with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-violet-800 text-slate-700 dark:text-violet-200 hover:bg-slate-50 dark:hover:bg-[#201745] cursor-pointer"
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