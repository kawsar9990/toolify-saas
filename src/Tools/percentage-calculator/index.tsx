"use client";


import {
  ArrowLeft,
  Calculator,
  Check,
  Copy,
  Percent,
  RotateCcw,
} from "lucide-react";
import { usePercentageCalculator } from "./PercentageCalculatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PercentageCalculatorTool({
  backHref = "/categories/calculation-converter",
}: {
  backHref?: string;
}) {
  const {
    mounted,
    valueInput,
    setValueInput,
    percentInput,
    setPercentInput,
    result,
    summaryText,
    error,
    copied,
    handleCalculate,
    handleCopy,
    handleReset,
    handleBackClick,
  } = usePercentageCalculator(backHref);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-violet-50/55 dark:bg-[#10091c] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
   
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#190f2b] text-slate-800 dark:text-violet-50 border border-violet-200/80 dark:border-violet-500/20 hover:bg-violet-50/70 dark:hover:bg-[#23153c] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

      
        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#190f2b] text-slate-900 dark:text-violet-50 border border-violet-200/75 dark:border-violet-500/20 shadow-xl"
        >
        
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-violet-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white dark:bg-violet-500 shrink-0">
                <Percent className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Percentage Calculator
                </h1>
                <p className="text-xs text-slate-500 dark:text-violet-200/70 truncate">
                  Enter value and percentage, then click Calculate
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-violet-800/70 bg-slate-50 dark:bg-[#0d0718] text-slate-700 dark:text-violet-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

       
          <form onSubmit={handleCalculate} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">
                  Value
                </label>
                <input
                  type="number"
                  step="any"
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  placeholder="100"
                  className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#0d0718] border border-slate-200 dark:border-violet-800/80 px-3.5 text-sm font-bold text-slate-900 dark:text-violet-50 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">
                  Percentage % 
                </label>
                <input
                  type="number"
                  step="any"
                  value={percentInput}
                  onChange={(e) => setPercentInput(e.target.value)}
                  placeholder="10"
                  className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#0d0718] border border-slate-200 dark:border-violet-800/80 px-3.5 text-sm font-bold text-slate-900 dark:text-violet-50 focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Calculator className="h-4 w-4" />
              <span>Calculate</span>
            </button>
          </form>

          {error && (
            <div className="mt-3 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

     
          {result !== null && (
            <div className="mt-4 rounded-2xl bg-violet-50/75 dark:bg-[#0d0718] border border-violet-200/80 dark:border-violet-900/70 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300 block">
                  Output
                </span>
                <div className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                  {result}
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-violet-200/75 truncate">
                  {summaryText}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 text-white transition cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}