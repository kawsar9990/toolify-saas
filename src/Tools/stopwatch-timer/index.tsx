"use client";

import { useEffect } from "react";
import {
  ArrowLeft,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";
import { formatStopwatchTime, useStopwatch } from "./StopwatchLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function StopwatchTool({
  backHref = "/categories/productivity",
}: {
  backHref?: string;
}) {
  const {
    mounted,
    elapsedMs,
    formattedTime,
    isRunning,
    laps,
    fastestLapId,
    slowestLapId,
    handleStartPause,
    handleLap,
    handleReset,
    handleBackClick,
  } = useStopwatch({ backHref });

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        handleStartPause();
      } else if (e.key.toLowerCase() === "l") {
        e.preventDefault();
        handleLap();
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        handleReset();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted, handleStartPause, handleLap, handleReset]);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-sky-50/55 dark:bg-[#070e18] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
     
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0e192b] text-slate-800 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 hover:bg-sky-50/70 dark:hover:bg-[#13233d] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/25">
            {isRunning ? "Running" : elapsedMs > 0 ? "Paused" : "Ready"}
          </span>
        </div>

     
        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0e192b] text-slate-900 dark:text-sky-50 border border-sky-200/75 dark:border-sky-500/20 shadow-xl"
        >
         
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-sky-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-600 text-white dark:bg-sky-500 shrink-0">
                <Timer className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Stopwatch
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Space: Start/Pause • L: Lap • R: Reset
                </p>
              </div>
            </div>

            {elapsedMs > 0 || laps.length > 0 ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-sky-800/70 bg-slate-50 dark:bg-[#08101c] text-slate-700 dark:text-sky-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>

         
          <div className="mt-4 rounded-3xl bg-sky-50/65 dark:bg-[#08101c] border border-sky-200/80 dark:border-sky-800/70 py-7 px-4 flex flex-col items-center justify-center text-center">
            <div className="flex items-baseline justify-center tabular-nums font-extrabold tracking-tight text-slate-950 dark:text-white">
              <span className="text-5xl sm:text-6xl">{formattedTime.main}</span>
              <span className="text-2xl sm:text-3xl font-bold text-sky-600 dark:text-sky-400">
                {formattedTime.centiseconds}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-sky-300/70 mt-2">
              {laps.length > 0
                ? `${laps.length} ${laps.length === 1 ? "lap" : "laps"} recorded`
                : "High-precision browser timer"}
            </p>
          </div>

          
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleStartPause}
              className={`h-12 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 text-white shadow-sm transition cursor-pointer ${
                isRunning
                  ? "bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600"
                  : "bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600"
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>{elapsedMs > 0 ? "Resume" : "Start"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLap}
              disabled={!isRunning && elapsedMs === 0}
              className="h-12 rounded-2xl text-sm font-bold bg-white dark:bg-[#08101c] text-slate-800 dark:text-sky-100 border border-sky-200 dark:border-sky-800/70 hover:bg-sky-50 dark:hover:bg-[#101f36] inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Flag className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>Lap</span>
            </button>
          </div>

          
          {laps.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-sky-300/65 px-2 pb-2 border-b border-slate-100 dark:border-sky-900/60">
                <span>Lap</span>
                <span>Lap Time</span>
                <span>Total</span>
              </div>

              <div className="mt-1.5 space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                {laps.map((lap) => {
                  const lapFmt = formatStopwatchTime(lap.lapTimeMs);
                  const totalFmt = formatStopwatchTime(lap.totalTimeMs);
                  const isFastest = lap.id === fastestLapId;
                  const isSlowest = lap.id === slowestLapId;

                  return (
                    <div
                      key={lap.id}
                      className="rounded-xl bg-slate-50 dark:bg-[#08101c] border border-slate-200/80 dark:border-sky-900/70 px-3 py-2 flex items-center justify-between text-xs tabular-nums"
                    >
                      <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-sky-200">
                        <span>#{String(lap.lapNumber).padStart(2, "0")}</span>
                        {isFastest && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Best
                          </span>
                        )}
                        {isSlowest && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300">
                            Slow
                          </span>
                        )}
                      </div>

                      <span className="font-bold text-slate-900 dark:text-white">
                        {lapFmt.main}
                        <span className="text-sky-600 dark:text-sky-400">
                          {lapFmt.centiseconds}
                        </span>
                      </span>

                      <span className="text-slate-500 dark:text-sky-300/70">
                        {totalFmt.main}
                        {totalFmt.centiseconds}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}