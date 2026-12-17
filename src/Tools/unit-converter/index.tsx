"use client";


import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
  Ruler,
} from "lucide-react";
import {
  useUnitConverter,
  type UnitCategory,
} from "./UnitConverterLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function UnitConverterTool({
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
    category,
    unitOptions,
    inputValue,
    setInputValue,
    fromUnit,
    setFromUnit,
    toUnit,
    setToUnit,
    convertedValue,
    copied,
    isPro: proActive,
    paidModalOpen,
    handleCategoryChange,
    handleSwapUnits,
    handleCopy,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useUnitConverter({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const categories: { key: UnitCategory; label: string; proOnly: boolean }[] =
    [
      { key: "length", label: "Length", proOnly: false },
      { key: "storage", label: "Storage", proOnly: false },
      { key: "weight", label: "Weight", proOnly: true },
      { key: "temperature", label: "Temp", proOnly: true },
    ];

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-cyan-50/55 dark:bg-[#06151a] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">

        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b2027] text-slate-800 dark:text-cyan-50 border border-cyan-200/80 dark:border-cyan-500/20 hover:bg-cyan-50/70 dark:hover:bg-[#102e38] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b2027] text-slate-900 dark:text-cyan-50 border border-cyan-200/75 dark:border-cyan-500/20 shadow-xl"
        >
        
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-cyan-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white dark:bg-cyan-500 shrink-0">
                <Ruler className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Unit Converter
                </h1>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 truncate">
                  Convert length, storage, weight, and temperature units
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#051014] text-slate-700 dark:text-cyan-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

       
          <div className="mt-4 grid grid-cols-4 gap-1.5 bg-slate-100 dark:bg-[#051014] p-1 rounded-xl border border-slate-200/80 dark:border-cyan-900/70">
            {categories.map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                    active
                      ? "bg-cyan-600 text-white dark:bg-cyan-500"
                      : "text-slate-700 dark:text-cyan-200/80 hover:text-slate-900"
                  }`}
                >
                  <span className="truncate">{cat.label}</span>
                  {cat.proOnly && !proActive && (
                    <Lock className="h-3 w-3 text-amber-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

      
          <div className="mt-4">
            <label
              htmlFor="unit-value-input"
              className="text-xs font-bold text-slate-700 dark:text-cyan-200 block mb-1.5"
            >
              Value
            </label>
            <input
              id="unit-value-input"
              type="number"
              step="any"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter number"
              className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#051014] border border-slate-200 dark:border-cyan-800/80 px-3.5 text-sm font-bold text-slate-900 dark:text-cyan-50 focus:outline-none focus:border-cyan-500"
            />
          </div>

       
          <div className="mt-3.5 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-cyan-200 block mb-1.5">
                From
              </label>
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#051014] border border-slate-200 dark:border-cyan-800/80 px-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-cyan-50 focus:outline-none focus:border-cyan-500"
              >
                {unitOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwapUnits}
              aria-label="Swap units"
              title={proActive ? "Swap units" : "Swap units (Pro)"}
              className="h-11 px-3 rounded-xl border border-cyan-200 dark:border-cyan-800/80 bg-cyan-50 dark:bg-[#051014] text-cyan-800 dark:text-cyan-200 hover:bg-cyan-100 dark:hover:bg-[#102e38] inline-flex items-center gap-1 transition cursor-pointer"
            >
              <ArrowLeftRight className="h-4 w-4" />
              {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
            </button>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-cyan-200 block mb-1.5">
                To
              </label>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#051014] border border-slate-200 dark:border-cyan-800/80 px-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-cyan-50 focus:outline-none focus:border-cyan-500"
              >
                {unitOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          
          <div className="mt-4 rounded-2xl bg-cyan-50/75 dark:bg-[#051014] border border-cyan-200/80 dark:border-cyan-900/70 p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 block">
                Converted Result
              </span>
              <div className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                {convertedValue ?? "—"}
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-cyan-200/75 truncate">
                {convertedValue
                  ? `${inputValue} ${fromUnit} → ${convertedValue} ${toUnit}`
                  : "Enter a valid number to convert"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!convertedValue}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 text-white disabled:opacity-50 transition cursor-pointer shrink-0"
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
        </div>
      </div>

   
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b2027] border border-cyan-200 dark:border-cyan-700/60 p-6 shadow-2xl text-slate-900 dark:text-cyan-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-cyan-200/75 mt-1.5 leading-relaxed">
              Unlock Weight & Temperature conversions plus quick unit swap with
              Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-cyan-800 text-slate-700 dark:text-cyan-200 hover:bg-slate-50 dark:hover:bg-[#102e38] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 text-white cursor-pointer"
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