"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Loader2,
  Lock,
  MoonStar,
  RotateCcw,
} from "lucide-react";
import {
  AsrSchoolMode,
  usePrayerTimeFinder,
} from "./PrayerTimeFinderLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PrayerTimeFinderTool({
  backHref = "/category/religious",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    country,
    setCountry,
    city,
    setCity,
    dateIso,
    setDateIso,
    readableDate,
    school,
    use24Hour,
    slots,
    loading,
    error,
    copied,
    isPro: proActive,
    paidModalOpen,
    handleSchoolChange,
    handleToggle24Hour,
    handleCopySchedule,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = usePrayerTimeFinder({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const hasValidTimings = slots.every((s) => s.time24 !== "--:--");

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
                <MoonStar className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Prayer Time Finder
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Fajr, Dhuhr, Asr, Maghrib & Isha by country, city & date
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

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Bangladesh"
                aria-label="Country"
                className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-3 text-xs font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Tangail"
                aria-label="City"
                className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-3 text-xs font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1">
                Date
              </label>
              <input
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                aria-label="Date"
                className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-2.5 text-xs font-mono font-bold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex rounded-xl bg-sky-50/75 dark:bg-[#071724] p-0.5 border border-sky-200/80 dark:border-sky-800/70">
              {(["hanafi", "shafi"] as AsrSchoolMode[]).map((modeKey) => {
                const active = school === modeKey;
                const locked = !proActive && modeKey === "shafi";
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => handleSchoolChange(modeKey)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                      active
                        ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950"
                        : "text-slate-700 dark:text-sky-200"
                    }`}
                  >
                    <span>
                      Asr: {modeKey === "hanafi" ? "Hanafi" : "Shafi"}
                    </span>
                    {locked && <Lock className="h-2.5 w-2.5 text-sky-500" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleToggle24Hour}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition cursor-pointer ${
                use24Hour
                  ? "bg-sky-500 text-white border-sky-500 dark:bg-sky-400 dark:text-slate-950"
                  : "bg-sky-50 dark:bg-[#071724] text-sky-900 dark:text-sky-200 border-sky-200/80 dark:border-sky-800/70"
              }`}
            >
              <span>{use24Hour ? "24H" : "12H"}</span>
              {!proActive && <Lock className="h-2.5 w-2.5 text-sky-500" />}
            </button>
          </div>

          {readableDate && !error && (
            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-sky-800 dark:text-sky-300 px-1">
              <span className="truncate">
                {city.trim() || "City"}, {country.trim() || "Country"}
              </span>
              <span className="font-mono shrink-0">{readableDate}</span>
            </div>
          )}

          {error ? (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          ) : loading && !hasValidTimings ? (
            <div className="mt-3 rounded-2xl bg-sky-50/75 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-6 flex items-center justify-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Fetching prayer times...</span>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {slots.map((slot) => (
                <div
                  key={slot.key}
                  className="rounded-2xl bg-sky-50/75 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-sky-100">
                    {slot.label}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-sky-700 dark:text-sky-300 tabular-nums">
                    {loading ? "..." : slot.timeFormatted}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={!hasValidTimings || Boolean(error)}
            onClick={() => void handleCopySchedule()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-950" />
                <span>Copied Prayer Times</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Prayer Times</span>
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
              Unlock Asr Shafi calculation and 24-hour time display with Toolify
              Pro.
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