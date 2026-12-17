"use client";


import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
  Search,
  TreePalm,
} from "lucide-react";
import { useNamesOfAllah } from "./NamesOfAllahLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function NamesOfAllahTool({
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
    names,
    totalAvailableCount,
    lockedCount,
    searchQuery,
    setSearchQuery,
    copiedKey,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleCopyName,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useNamesOfAllah({ backHref, isPro, onUpgradeClick });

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
                <TreePalm className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  99 Names of Allah
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Asma ul Husna with Arabic, transliteration & meaning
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

          <div className="mt-4 relative">
            <Search className="h-4 w-4 text-sky-600 dark:text-sky-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or meaning (e.g. Rahman, Merciful)..."
              aria-label="Search names"
              className="w-full h-10 rounded-xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 pl-9 pr-3 text-xs font-semibold text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-sky-200/75 px-0.5">
            <span>
              Showing {names.length} of {totalAvailableCount} unlocked names
            </span>
            {!proActive && lockedCount > 0 && (
              <button
                type="button"
                onClick={openUpgradePrompt}
                className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-bold hover:underline cursor-pointer"
              >
                <Lock className="h-3 w-3 text-sky-500" />
                <span>+{lockedCount} more (Pro)</span>
              </button>
            )}
          </div>

          <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-0.5">
            {names.length === 0 ? (
              <div className="rounded-2xl bg-sky-50/70 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-4 text-center text-xs font-semibold text-slate-600 dark:text-sky-200/75">
                No matching name found.
              </div>
            ) : (
              names.map((item) => {
                const isCopied = copiedKey === String(item.number);
                return (
                  <div
                    key={item.number}
                    className="rounded-2xl bg-sky-50/75 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-800 dark:text-sky-200 shrink-0">
                          #{item.number}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-sky-50 truncate">
                          {item.transliteration}
                        </span>
                        <span className="text-sm font-bold text-sky-700 dark:text-sky-300 shrink-0">
                          {item.arabic}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-sky-200/75 mt-1 truncate">
                        {item.meaning}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyName(item)}
                      aria-label={`Copy ${item.transliteration}`}
                      className="h-8 px-2.5 rounded-xl bg-white dark:bg-[#0b2133] border border-sky-200/80 dark:border-sky-800/70 text-[11px] font-bold text-sky-800 dark:text-sky-200 hover:bg-sky-100/80 dark:hover:bg-[#11314d] inline-flex items-center gap-1 transition cursor-pointer shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {!proActive && lockedCount > 0 && (
            <button
              type="button"
              onClick={openUpgradePrompt}
              className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Unlock All 99 Names (Pro)</span>
            </button>
          )}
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
              Unlock all 99 Names of Allah with Arabic, transliteration, and
              meaning in Toolify Pro.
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