"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { useMicrophoneTest } from "./MicrophoneTestLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function MicrophoneTestTool({
  backHref = "/categories/ai-coding",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    status,
    errorMessage,
    deviceLabel,
    volumePercent,
    peakPercent,
    bars,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    startMicTest,
    stopMicTest,
    handleReset,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useMicrophoneTest({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const isListening = status === "listening";
  const isClipping = peakPercent >= 90;

  const statusTextMap: Record<string, string> = {
    idle: "Ready to Test",
    listening: "Listening Live",
    denied: "Permission Denied",
    "not-found": "No Mic Found",
    unsupported: "Unsupported Browser",
    error: "Test Error",
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-orange-50/55 dark:bg-[#170c06] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
       
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#26140b] text-slate-800 dark:text-orange-50 border border-orange-200/80 dark:border-orange-500/20 hover:bg-orange-50/70 dark:hover:bg-[#331b0e] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#26140b] text-slate-900 dark:text-orange-50 border border-orange-200/75 dark:border-orange-500/20 shadow-xl"
        >
        
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-orange-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-600 text-white dark:bg-orange-500 shrink-0">
                {status === "denied" || status === "not-found" ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Microphone Test
                </h1>
                <p className="text-xs text-slate-500 dark:text-orange-200/70 truncate">
                  Check mic access, live input level & sound response
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-orange-800/70 bg-slate-50 dark:bg-[#140a05] text-slate-700 dark:text-orange-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          
          <div className="mt-4">
            {isListening ? (
              <button
                type="button"
                onClick={() => stopMicTest("idle")}
                className="w-full h-11 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Square className="h-4 w-4 fill-current" />
                <span>Stop Microphone Test</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startMicTest()}
                className="w-full h-11 rounded-2xl bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                <span>Start Microphone Test</span>
              </button>
            )}
          </div>

         
          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

      
          <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#140a05] border border-slate-200/80 dark:border-orange-900/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-orange-200 flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>Input Volume</span>
              </span>
              <span className="font-mono font-extrabold text-orange-700 dark:text-orange-300">
                {volumePercent}%
              </span>
            </div>

            <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-orange-950/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-600 dark:bg-orange-500 transition-[width] duration-75"
                style={{ width: `${volumePercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-orange-200/70">
              <span>Status: {statusTextMap[status] ?? status}</span>
              <span className="truncate max-w-[220px] font-mono">
                {deviceLabel}
              </span>
            </div>
          </div>

   
          <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#140a05] border border-slate-200/80 dark:border-orange-900/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-900 dark:text-orange-200">
                Frequency & Peak Meter
              </span>
              {!proActive ? (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Unlock in Pro</span>
                </button>
              ) : (
                <span className="text-xs font-mono font-bold text-orange-700 dark:text-orange-300">
                  Peak: {peakPercent}%
                </span>
              )}
            </div>

            {proActive ? (
              <>
                <div className="h-16 flex items-end justify-between gap-1 pt-2">
                  {bars.map((pct, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-md bg-orange-500 dark:bg-orange-400 transition-[height] duration-75"
                      style={{ height: `${pct}%` }}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-orange-200/75">
                  Signal status:{" "}
                  <span className="font-bold">
                    {isClipping
                      ? "High / Near Clipping"
                      : isListening
                        ? "Normal Input Range"
                        : "Standby"}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500 dark:text-orange-200/70">
                Upgrade to Pro to view live frequency bars, peak level, and
                clipping status.
              </p>
            )}
          </div>

         
          <button
            type="button"
            onClick={() => void handleCopyReport()}
            className="mt-4 w-full h-10 rounded-xl text-xs font-bold border border-orange-300 dark:border-orange-700/70 bg-orange-50 dark:bg-[#140a05] text-orange-950 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-[#331b0e] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied Mic Report</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Mic Report</span>
                {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
              </>
            )}
          </button>
        </div>
      </div>

 
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#26140b] border border-orange-200 dark:border-orange-700/60 p-6 shadow-2xl text-slate-900 dark:text-orange-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-orange-200/75 mt-1.5 leading-relaxed">
              Unlock live frequency bars, peak clipping check, and one-click
              microphone report copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-orange-800 text-slate-700 dark:text-orange-200 hover:bg-slate-50 dark:hover:bg-[#331b0e] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 text-white cursor-pointer"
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