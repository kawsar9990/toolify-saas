"use client";

import {
  ArrowLeft,
  BatteryCharging,
  Check,
  Copy,
  Crown,
  Lock,
  RefreshCw,
} from "lucide-react";
import { useBatteryStatus } from "./BatteryStatusLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function BatteryStatusTool({
  backHref = "/categories/device-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    battery,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    refreshBattery,
    handleCopySummary,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useBatteryStatus({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-lime-50/55 dark:bg-[#0d1606] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
    
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#16240b] text-slate-800 dark:text-lime-50 border border-lime-200/80 dark:border-lime-500/20 hover:bg-lime-50/70 dark:hover:bg-[#1f3310] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#16240b] text-slate-900 dark:text-lime-50 border border-lime-200/75 dark:border-lime-500/20 shadow-xl"
        >
        
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-lime-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lime-600 text-white dark:bg-lime-500 shrink-0">
                <BatteryCharging className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Battery Status Checker
                </h1>
                <p className="text-xs text-slate-500 dark:text-lime-200/70 truncate">
                  Check live battery level and charging state in browser
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void refreshBattery()}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-lime-800/70 bg-slate-50 dark:bg-[#0b1305] text-slate-700 dark:text-lime-200 hover:bg-lime-50/70 transition cursor-pointer shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>

       
          <div className="mt-4 rounded-2xl bg-lime-50/75 dark:bg-[#0b1305] border border-lime-200/80 dark:border-lime-900/70 p-4">
            {battery.supported && battery.levelPercent !== null ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-lime-800 dark:text-lime-300 block">
                      Battery Level
                    </span>
                    <div className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {battery.levelPercent}%
                    </div>
                  </div>

                  <span className="rounded-xl px-3 py-1.5 text-xs font-bold bg-lime-600/15 dark:bg-lime-500/20 text-lime-900 dark:text-lime-200 border border-lime-500/25">
                    {battery.charging ? "Charging" : "Discharging"}
                  </span>
                </div>

                <div className="mt-3 h-2.5 w-full rounded-full bg-slate-200 dark:bg-lime-950 overflow-hidden">
                  <div
                    className="h-full bg-lime-600 dark:bg-lime-400 transition-all duration-300"
                    style={{ width: `${battery.levelPercent}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-600 dark:text-lime-200/75">
                  {battery.statusNote}
                </p>
              </>
            ) : (
              <div className="text-xs text-slate-700 dark:text-lime-200/80 leading-relaxed">
                {battery.statusNote}
              </div>
            )}
          </div>

            <div className="mt-3.5 rounded-2xl bg-slate-50 dark:bg-[#0b1305] border border-slate-200/80 dark:border-lime-900/70 divide-y divide-slate-200/70 dark:divide-lime-900/60 text-xs">
            <div className="px-3.5 py-2.5 flex items-center justify-between">
              <span className="font-semibold text-slate-600 dark:text-lime-200/80">
                Est. Charge Time
              </span>
              {proActive ? (
                <span className="font-mono font-bold text-slate-900 dark:text-lime-100">
                  {battery.chargingTimeText}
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
              <span className="font-semibold text-slate-600 dark:text-lime-200/80">
                Est. Remaining Time
              </span>
              {proActive ? (
                <span className="font-mono font-bold text-slate-900 dark:text-lime-100">
                  {battery.dischargingTimeText}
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
            disabled={!battery.supported || battery.levelPercent === null}
            className="mt-3.5 w-full h-10 rounded-xl text-xs font-bold border border-lime-300 dark:border-lime-700/70 bg-lime-50 dark:bg-[#0b1305] text-lime-950 dark:text-lime-200 hover:bg-lime-100 dark:hover:bg-[#1f3310] disabled:opacity-50 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied Status</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Battery Summary</span>
                {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
              </>
            )}
          </button>
        </div>
      </div>


      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#16240b] border border-lime-200 dark:border-lime-700/60 p-6 shadow-2xl text-slate-900 dark:text-lime-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-lime-200/75 mt-1.5 leading-relaxed">
              Unlock estimated charge/remaining time readouts and one-click
              battery summary copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-lime-800 text-slate-700 dark:text-lime-200 hover:bg-slate-50 dark:hover:bg-[#1f3310] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-lime-600 hover:bg-lime-700 dark:bg-lime-500 text-white cursor-pointer"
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