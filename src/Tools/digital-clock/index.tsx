"use client";

import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Crown,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  TIMEZONE_PRESETS,
  useDigitalClock,
} from "./DigitalClockLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function DigitalClockTool({
  backHref = "/category/device-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    timeString,
    period,
    dateString,
    zoneLabel,
    zoneId,
    use24Hour,
    showSeconds,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleToggle24Hour,
    handleToggleSeconds,
    handleSelectZone,
    handleCopyTime,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useDigitalClock({ backHref, isPro, onUpgradeClick });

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
                <Clock className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Digital Clock
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Clean live time & date display in your browser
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

          <div className="mt-4 rounded-2xl bg-sky-50/80 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-5 text-center">
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-tight text-sky-700 dark:text-sky-300 tabular-nums">
                {timeString}
              </span>
              {period && (
                <span className="font-mono text-sm font-bold uppercase px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-800 dark:text-sky-200 border border-sky-500/25">
                  {period}
                </span>
              )}
            </div>
            <div className="mt-2 text-xs font-semibold text-slate-700 dark:text-sky-200">
              {dateString}
            </div>
            <div className="mt-1 text-[11px] font-mono text-slate-500 dark:text-sky-200/65">
              {zoneLabel}
            </div>
          </div>

          <div className="mt-3 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 p-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-700 dark:text-sky-200">
                Format Options
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>24H, Seconds & Zones (Pro)</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleToggle24Hour}
                className={`h-8 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 border transition cursor-pointer ${
                  use24Hour
                    ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                    : "bg-white dark:bg-[#0b2133] text-slate-700 dark:text-sky-200 border-sky-200/80 dark:border-sky-800/70"
                }`}
              >
                <span>{use24Hour ? "24-Hour Format" : "12-Hour Format"}</span>
                {!proActive && <Lock className="h-2.5 w-2.5 text-sky-500" />}
              </button>

              <button
                type="button"
                onClick={handleToggleSeconds}
                className={`h-8 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 border transition cursor-pointer ${
                  showSeconds
                    ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                    : "bg-white dark:bg-[#0b2133] text-slate-700 dark:text-sky-200 border-sky-200/80 dark:border-sky-800/70"
                }`}
              >
                <span>{showSeconds ? "Seconds: On" : "Seconds: Off"}</span>
                {!proActive && <Lock className="h-2.5 w-2.5 text-sky-500" />}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-sky-100 dark:border-sky-900/60">
              {TIMEZONE_PRESETS.map((preset) => {
                const active = zoneId === preset.id;
                const locked = !proActive && Boolean(preset.proOnly);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectZone(preset.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition cursor-pointer ${
                      active
                        ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                        : "bg-white dark:bg-[#0b2133] text-slate-700 dark:text-sky-200 border-sky-200/80 dark:border-sky-800/70"
                    }`}
                  >
                    <span>{preset.label}</span>
                    {locked && (
                      <Lock className="h-2.5 w-2.5 text-sky-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyTime()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-950" />
                <span>Copied Current Time</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Time & Date</span>
              </>
            )}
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
              Unlock 24-hour format, seconds toggle, and world timezones with
              Toolify Pro.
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