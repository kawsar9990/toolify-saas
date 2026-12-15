"use client";

import { useEffect } from "react";
import {
  ArrowLeft,
  MoonStar,
  RotateCcw,
  Undo2,
  Vibrate,
} from "lucide-react";
import { useTasbihCounter } from "./TasbihCounterLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const TARGET_OPTIONS = [33, 34, 100];

export default function TasbihCounterTool({
  backHref = "/categories/religious",
}: {
  backHref?: string;
}) {
  const {
    mounted,
    presets,
    activeDhikr,
    count,
    totalSessionCount,
    completedCycles,
    target,
    progressPercent,
    hapticEnabled,
    cycleNotice,
    handleIncrement,
    handleDecrement,
    handleSelectDhikr,
    handleSelectTarget,
    handleToggleHaptic,
    handleResetCurrent,
    handleResetAll,
    handleBackClick,
  } = useTasbihCounter({ backHref });

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        handleIncrement();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted, handleIncrement]);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/55 dark:bg-[#07110e] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6" style={{userSelect: "none"}}>
      <div className="flex w-full max-w-[540px] flex-col">
    
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0e1d18] text-slate-800 dark:text-emerald-50 border border-emerald-200/80 dark:border-emerald-500/20 hover:bg-emerald-50/70 dark:hover:bg-[#142922] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleToggleHaptic}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
              hapticEnabled
                ? "bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/30"
                : "bg-white dark:bg-[#0e1d18] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800"
            }`}
          >
            <Vibrate className="h-3.5 w-3.5" />
            <span>{hapticEnabled ? "Vibrate On" : "Vibrate Off"}</span>
          </button>
        </div>

    
        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0e1d18] text-slate-900 dark:text-emerald-50 border border-emerald-200/75 dark:border-emerald-500/20 shadow-xl"
        >
         
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <MoonStar className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Tasbih Counter
                </h1>
                <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
                  Auto-moves to next dhikr when target completes
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#08130f] text-slate-700 dark:text-emerald-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All</span>
            </button>
          </div>

       
          <div className="mt-4 grid grid-cols-2 gap-2">
            {presets.map((preset) => {
              const active = preset.id === activeDhikr.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectDhikr(preset)}
                  className={`rounded-2xl px-3 py-2.5 text-left border transition cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white dark:bg-emerald-500 border-emerald-600 dark:border-emerald-400 shadow-sm"
                      : "bg-emerald-50/50 dark:bg-[#08130f] text-slate-800 dark:text-emerald-100 border-emerald-200/70 dark:border-emerald-900/70 hover:bg-emerald-50 dark:hover:bg-[#12241e]"
                  }`}
                >
                  <p className="text-xs font-bold truncate">
                    {preset.transliteration}
                  </p>
                  <p
                    className={`text-[11px] truncate mt-0.5 ${
                      active
                        ? "text-emerald-50/90"
                        : "text-slate-500 dark:text-emerald-300/65"
                    }`}
                  >
                    {preset.meaning}
                  </p>
                </button>
              );
            })}
          </div>

         
          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-emerald-300/70">
              Cycle Target
            </span>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#08130f] p-1 border border-slate-200/80 dark:border-emerald-900/70">
              {TARGET_OPTIONS.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleSelectTarget(num)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    target === num
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "text-slate-600 dark:text-emerald-200/75 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          
          <div className="mt-4 rounded-3xl bg-emerald-50/65 dark:bg-[#08130f] border border-emerald-200/80 dark:border-emerald-800/70 p-5 flex flex-col items-center text-center">
            <p
              dir="rtl"
              className="text-2xl sm:text-3xl font-bold text-emerald-900 dark:text-emerald-200 leading-relaxed"
            >
              {activeDhikr.arabic}
            </p>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mt-1">
              {activeDhikr.transliteration} • {activeDhikr.meaning}
            </p>

            <div className="my-5">
              <div className="text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight text-slate-950 dark:text-white">
                {count}
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-emerald-300/70 mt-1">
                of {target} in current cycle ({progressPercent}%)
              </p>
            </div>

            
            <div className="w-full h-2 rounded-full bg-emerald-200/70 dark:bg-emerald-950 overflow-hidden mb-4">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-150"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {cycleNotice && (
              <div className="mb-3 rounded-xl bg-emerald-600/15 dark:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                {cycleNotice}
              </div>
            )}

           
            <button
              type="button"
              onClick={handleIncrement}
              className="w-full h-14 rounded-2xl text-base font-bold bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white shadow-md transition cursor-pointer"
            >
              Count Dhikr (+1)
            </button>

           
            <div className="mt-2.5 w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={count === 0 && totalSessionCount === 0}
                className="h-10 rounded-xl text-xs font-semibold bg-white dark:bg-[#0e1d18] text-slate-700 dark:text-emerald-100 border border-slate-200 dark:border-emerald-800/70 hover:bg-slate-50 dark:hover:bg-[#142922] inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo (-1)</span>
              </button>

              <button
                type="button"
                onClick={handleResetCurrent}
                className="h-10 rounded-xl text-xs font-semibold bg-white dark:bg-[#0e1d18] text-slate-700 dark:text-emerald-100 border border-slate-200 dark:border-emerald-800/70 hover:bg-slate-50 dark:hover:bg-[#142922] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Cycle</span>
              </button>
            </div>
          </div>

          
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#08130f] border border-slate-200/80 dark:border-emerald-900/70 px-3.5 py-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-emerald-300/65">
                Completed Cycles
              </p>
              <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {completedCycles}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#08130f] border border-slate-200/80 dark:border-emerald-900/70 px-3.5 py-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-emerald-300/65">
                Total Count
              </p>
              <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {totalSessionCount}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}