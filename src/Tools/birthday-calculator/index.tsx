"use client";

import {
  ArrowLeft,
  Cake,
  Calculator,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
} from "lucide-react";
import { useBirthdayCalculator } from "./BirthdayCalculatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function BirthdayCalculatorTool({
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
    birthDate,
    setBirthDate,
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
  } = useBirthdayCalculator({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-sky-50/55 dark:bg-[#07121c] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
       
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0c1d2c] text-slate-800 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 hover:bg-sky-50/70 dark:hover:bg-[#122a40] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0c1d2c] text-slate-900 dark:text-sky-50 border border-sky-200/75 dark:border-sky-500/20 shadow-xl"
        >
        
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-sky-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-600 text-white dark:bg-sky-500 shrink-0">
                <Cake className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Birthday Calculator
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Exact age in years, months, days, weeks & hours
                </p>
              </div>
            </div>

            {result && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-sky-800/70 bg-slate-50 dark:bg-[#061019] text-slate-700 dark:text-sky-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          
          <form onSubmit={handleCalculate} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="birth-date-input"
                className="text-xs font-bold text-slate-700 dark:text-sky-200 block mb-1.5"
              >
                Select Date of Birth
              </label>
              <input
                id="birth-date-input"
                type="date"
                value={birthDate}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#061019] border border-slate-200 dark:border-sky-800/80 px-3.5 text-sm font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl text-sm font-bold bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer"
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

          
          {result && (
            <div className="mt-4 space-y-3">
              
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-sky-50/80 dark:bg-[#061019] border border-sky-200/80 dark:border-sky-900/70 p-3 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 block">
                    Years
                  </span>
                  <span className="mt-1 block text-2xl font-extrabold text-slate-900 dark:text-white">
                    {result.years.toLocaleString()}
                  </span>
                </div>

                <div className="rounded-2xl bg-sky-50/80 dark:bg-[#061019] border border-sky-200/80 dark:border-sky-900/70 p-3 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 block">
                    Months
                  </span>
                  <span className="mt-1 block text-2xl font-extrabold text-slate-900 dark:text-white">
                    {result.months.toLocaleString()}
                  </span>
                </div>

                <div className="rounded-2xl bg-sky-50/80 dark:bg-[#061019] border border-sky-200/80 dark:border-sky-900/70 p-3 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 block">
                    Days
                  </span>
                  <span className="mt-1 block text-2xl font-extrabold text-slate-900 dark:text-white">
                    {result.days.toLocaleString()}
                  </span>
                </div>
              </div>

     
              <div className="rounded-2xl bg-slate-50 dark:bg-[#061019] border border-slate-200/80 dark:border-sky-900/70 divide-y divide-slate-200/70 dark:divide-sky-900/60 text-xs">
                <div className="px-3.5 py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-600 dark:text-sky-200/80">
                    Total Days
                  </span>
                  <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-sky-100">
                    {result.totalDays.toLocaleString()}
                  </span>
                </div>

                <div className="px-3.5 py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-600 dark:text-sky-200/80">
                    Total Weeks
                  </span>
                  {proActive ? (
                    <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-sky-100">
                      {result.totalWeeks.toLocaleString()}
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

                <div className="px-3.5 py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-600 dark:text-sky-200/80">
                    Total Hours
                  </span>
                  {proActive ? (
                    <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-sky-100">
                      {result.totalHours.toLocaleString()}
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

                <div className="px-3.5 py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-600 dark:text-sky-200/80">
                    Next Birthday
                  </span>
                  {proActive ? (
                    <span className="font-bold text-sky-700 dark:text-sky-300">
                      {result.daysUntilNextBirthday === 0
                        ? "Today!"
                        : `In ${result.daysUntilNextBirthday} days`}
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
              </div>

             
              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-sky-300 dark:border-sky-700/70 bg-sky-50 dark:bg-[#061019] text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-[#122a40] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Summary</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Full Breakdown</span>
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
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0c1d2c] border border-sky-200 dark:border-sky-700/60 p-6 shadow-2xl text-slate-900 dark:text-sky-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-sky-200/75 mt-1.5 leading-relaxed">
              Unlock Total Weeks, Total Hours, next birthday countdown, and
              one-click breakdown copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-sky-800 text-slate-700 dark:text-sky-200 hover:bg-slate-50 dark:hover:bg-[#122a40] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 text-white cursor-pointer"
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