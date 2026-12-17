"use client";

import {
  ArrowLeft,
  Calculator,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
  Scale,
} from "lucide-react";
import { useBmiCalculator } from "./BmiCalculatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function BmiCalculatorTool({
  backHref = "/categories/calculation-converter",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    unit,
    setUnit,
    heightCm,
    setHeightCm,
    weightKg,
    setWeightKg,
    feet,
    setFeet,
    inches,
    setInches,
    lbs,
    setLbs,
    result,
    error,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleCalculate,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useBmiCalculator({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-amber-50/55 dark:bg-[#171005] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
     
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#231808] text-slate-800 dark:text-amber-50 border border-amber-200/80 dark:border-amber-500/20 hover:bg-amber-50/70 dark:hover:bg-[#2e200b] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/25">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/30 hover:bg-amber-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

       
        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#231808] text-slate-900 dark:text-amber-50 border border-amber-200/75 dark:border-amber-500/20 shadow-xl"
        >
          
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-amber-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-600 text-white dark:bg-amber-500 shrink-0">
                <Scale className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  BMI Calculator
                </h1>
                <p className="text-xs text-slate-500 dark:text-amber-200/70 truncate">
                  Calculate Body Mass Index and weight category
                </p>
              </div>
            </div>

            {result && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-amber-800/70 bg-slate-50 dark:bg-[#120c03] text-slate-700 dark:text-amber-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

         
          <div className="mt-4 grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-[#120c03] p-1 rounded-xl border border-slate-200/80 dark:border-amber-900/70">
            <button
              type="button"
              onClick={() => setUnit("metric")}
              className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                unit === "metric"
                  ? "bg-amber-600 text-white dark:bg-amber-500"
                  : "text-slate-700 dark:text-amber-200/80 hover:text-slate-900"
              }`}
            >
              Metric (cm / kg)
            </button>

            <button
              type="button"
              onClick={() => setUnit("imperial")}
              className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                unit === "imperial"
                  ? "bg-amber-600 text-white dark:bg-amber-500"
                  : "text-slate-700 dark:text-amber-200/80 hover:text-slate-900"
              }`}
            >
              Imperial (ft / lbs)
            </button>
          </div>

          
          <form onSubmit={handleCalculate} className="mt-4 space-y-3.5">
            {unit === "metric" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-amber-200 block mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="170"
                    className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#120c03] border border-slate-200 dark:border-amber-800/80 px-3.5 text-sm font-bold text-slate-900 dark:text-amber-50 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-amber-200 block mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="65"
                    className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#120c03] border border-slate-200 dark:border-amber-800/80 px-3.5 text-sm font-bold text-slate-900 dark:text-amber-50 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-amber-200 block mb-1.5">
                    Feet
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={feet}
                    onChange={(e) => setFeet(e.target.value)}
                    placeholder="5"
                    className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#120c03] border border-slate-200 dark:border-amber-800/80 px-3 text-sm font-bold text-slate-900 dark:text-amber-50 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-amber-200 block mb-1.5">
                    Inches
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={inches}
                    onChange={(e) => setInches(e.target.value)}
                    placeholder="7"
                    className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#120c03] border border-slate-200 dark:border-amber-800/80 px-3 text-sm font-bold text-slate-900 dark:text-amber-50 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-amber-200 block mb-1.5">
                    Weight (lbs)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={lbs}
                    onChange={(e) => setLbs(e.target.value)}
                    placeholder="143"
                    className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#120c03] border border-slate-200 dark:border-amber-800/80 px-3 text-sm font-bold text-slate-900 dark:text-amber-50 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-xl text-sm font-bold bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Calculator className="h-4 w-4" />
              <span>Calculate BMI</span>
            </button>
          </form>

          {error && (
            <div className="mt-3 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

          
          {result && (
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-amber-50/80 dark:bg-[#120c03] border border-amber-200/80 dark:border-amber-900/70 p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 block">
                    Your BMI Score
                  </span>
                  <div className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {result.bmiFormatted}
                  </div>
                </div>

                <span className="rounded-xl px-3 py-1.5 text-xs font-bold bg-amber-600/15 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/25">
                  {result.category}
                </span>
              </div>

             
              <div className="rounded-2xl bg-slate-50 dark:bg-[#120c03] border border-slate-200/80 dark:border-amber-900/70 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-amber-200/80">
                  Healthy Weight Range
                </span>
                {proActive ? (
                  <span className="font-mono font-extrabold text-slate-900 dark:text-amber-100">
                    {result.idealWeightRangeText}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={openUpgradePrompt}
                    className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Unlock in Pro</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-[#120c03] text-amber-950 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-[#2e200b] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Result</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy BMI Summary</span>
                    {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

     
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#231808] border border-amber-200 dark:border-amber-700/60 p-6 shadow-2xl text-slate-900 dark:text-amber-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-amber-200/75 mt-1.5 leading-relaxed">
              Unlock healthy weight range guidance and one-click BMI summary
              copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-amber-800 text-slate-700 dark:text-amber-200 hover:bg-slate-50 dark:hover:bg-[#2e200b] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 text-white cursor-pointer"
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