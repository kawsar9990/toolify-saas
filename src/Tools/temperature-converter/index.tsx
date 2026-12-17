"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
  Thermometer,
} from "lucide-react";
import {
  TEMP_PRESETS,
  TemperatureUnit,
  useTemperatureConverter,
} from "./TemperatureConverterLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const UNIT_TABS: Array<{ id: TemperatureUnit; label: string; symbol: string }> =
  [
    { id: "celsius", label: "Celsius", symbol: "°C" },
    { id: "fahrenheit", label: "Fahrenheit", symbol: "°F" },
    { id: "kelvin", label: "Kelvin", symbol: "K" },
  ];

export default function TemperatureConverterTool({
  backHref = "/category/student-academic",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    sourceUnit,
    rawInput,
    converted,
    conditionLabel,
    decimals,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleUnitChange,
    handleInputChange,
    handleApplyPreset,
    handleDecimalsChange,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useTemperatureConverter({ backHref, isPro, onUpgradeClick });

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
                <Thermometer className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Temperature Converter
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Convert Celsius (°C), Fahrenheit (°F), and Kelvin (K)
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

          <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-sky-50/70 dark:bg-[#071724] p-1 border border-sky-200/80 dark:border-sky-800/70">
            {UNIT_TABS.map((tab) => {
              const active = sourceUnit === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleUnitChange(tab.id)}
                  className={`h-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950 shadow-xs"
                      : "text-slate-700 dark:text-sky-200 hover:bg-sky-100/70 dark:hover:bg-[#11314d]"
                  }`}
                >
                  {tab.label} ({tab.symbol})
                </button>
              );
            })}
          </div>

          <div className="mt-3">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1.5">
              Input Value (
              {sourceUnit === "celsius"
                ? "°C"
                : sourceUnit === "fahrenheit"
                  ? "°F"
                  : "K"}
              )
            </label>
            <input
              type="number"
              step="any"
              value={rawInput}
              onChange={(e) => handleInputChange(e.target.value)}
              aria-label="Temperature input value"
              className="w-full h-11 rounded-2xl bg-sky-50/60 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-4 text-sm font-mono font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {TEMP_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.celsius)}
                className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-sky-50 dark:bg-[#071724] text-sky-900 dark:text-sky-200 border border-sky-200/80 dark:border-sky-800/70 hover:bg-sky-100 dark:hover:bg-[#11314d] transition cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-sky-50/80 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-3 text-center">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-sky-200/70">
                Celsius
              </div>
              <div className="mt-1 font-mono text-base font-bold text-sky-700 dark:text-sky-300">
                {converted.c}°C
              </div>
            </div>

            <div className="rounded-2xl bg-sky-50/80 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-3 text-center">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-sky-200/70">
                Fahrenheit
              </div>
              <div className="mt-1 font-mono text-base font-bold text-sky-700 dark:text-sky-300">
                {converted.f}°F
              </div>
            </div>

            <div className="rounded-2xl bg-sky-50/80 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-3 text-center">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-sky-200/70">
                Kelvin
              </div>
              <div className="mt-1 font-mono text-base font-bold text-sky-700 dark:text-sky-300">
                {converted.k}K
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-sky-200">
                Scale Feel
              </span>
              <span className="font-semibold text-sky-700 dark:text-sky-300">
                {conditionLabel}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-sky-100 dark:border-sky-900/60">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-sky-200">
                <span>Decimals: {decimals}</span>
                {!proActive && <Lock className="h-3 w-3 text-sky-500" />}
              </span>
              {!proActive ? (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Customize (Pro)
                </button>
              ) : (
                <div className="inline-flex gap-1">
                  {[0, 1, 2, 3, 4].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleDecimalsChange(d)}
                      className={`h-6 w-6 rounded-lg text-[11px] font-bold cursor-pointer ${
                        decimals === d
                          ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950"
                          : "bg-white dark:bg-[#0b2133] text-slate-700 dark:text-sky-200 border border-sky-200 dark:border-sky-800"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-950 dark:text-emerald-950" />
                <span>Copied Conversion</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy °C / °F / K</span>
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
              Customize decimal precision (`0` to `4` places) for temperature
              conversions with Toolify Pro.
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