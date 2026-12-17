"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  FileSearch,
  ListChecks,
  Lock,
  RotateCcw,
} from "lucide-react";
import { useDuplicateTextFinder } from "./DuplicateTextFinderLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function DuplicateTextFinderTool({
  backHref = "/category/daily-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    inputText,
    setInputText,
    ignoreCase,
    trimLines,
    analysis,
    copiedDuplicates,
    copiedClean,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleToggleIgnoreCase,
    handleToggleTrimLines,
    handleCopyDuplicates,
    handleCopyCleanText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useDuplicateTextFinder({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-cyan-50/55 dark:bg-[#051318] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b2029] text-slate-800 dark:text-cyan-50 border border-cyan-200/80 dark:border-cyan-500/20 hover:bg-cyan-50/70 dark:hover:bg-[#10303d] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b2029] text-slate-900 dark:text-cyan-50 border border-cyan-200/75 dark:border-cyan-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-cyan-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white dark:bg-cyan-500 shrink-0">
                <FileSearch className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Duplicate Text Finder
                </h1>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 truncate">
                  Find repeated lines in your text and export unique lines
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#07161d] text-slate-700 dark:text-cyan-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4">
            <label
              htmlFor="duplicate-text-input"
              className="block text-xs font-bold text-slate-700 dark:text-cyan-200 mb-1.5"
            >
              Paste Text (One Item / Line Per Row)
            </label>
            <textarea
              id="duplicate-text-input"
              rows={6}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={"apple\nbanana\napple\norange\nbanana"}
              className="w-full rounded-2xl bg-slate-50 dark:bg-[#07161d] border border-slate-200 dark:border-cyan-800/80 p-3.5 text-xs font-mono text-slate-900 dark:text-cyan-50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-y"
            />
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#07161d] border border-slate-200/80 dark:border-cyan-900/70 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-cyan-200">
                Matching Options
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Pro Controls</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleToggleIgnoreCase}
                className={`h-9 rounded-xl px-3 text-xs font-bold border inline-flex items-center justify-between transition cursor-pointer ${
                  ignoreCase
                    ? "bg-cyan-600 text-white border-cyan-600 dark:bg-cyan-500 dark:border-cyan-500"
                    : "bg-white dark:bg-[#0b2029] text-slate-700 dark:text-cyan-200 border-slate-200 dark:border-cyan-800/70"
                }`}
              >
                <span>Ignore Case</span>
                {!proActive && <Lock className="h-3 w-3 opacity-80" />}
              </button>

              <button
                type="button"
                onClick={handleToggleTrimLines}
                className={`h-9 rounded-xl px-3 text-xs font-bold border inline-flex items-center justify-between transition cursor-pointer ${
                  trimLines
                    ? "bg-cyan-600 text-white border-cyan-600 dark:bg-cyan-500 dark:border-cyan-500"
                    : "bg-white dark:bg-[#0b2029] text-slate-700 dark:text-cyan-200 border-slate-200 dark:border-cyan-800/70"
                }`}
              >
                <span>Trim Spaces</span>
                {!proActive && <Lock className="h-3 w-3 opacity-80" />}
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#07161d] border border-slate-200/80 dark:border-cyan-900/70 p-2.5">
              <span className="text-[11px] text-slate-500 dark:text-cyan-200/65 block">
                Total Lines
              </span>
              <span className="text-sm font-mono font-bold">
                {analysis.nonEmptyLines}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-[#07161d] border border-slate-200/80 dark:border-cyan-900/70 p-2.5">
              <span className="text-[11px] text-slate-500 dark:text-cyan-200/65 block">
                Unique
              </span>
              <span className="text-sm font-mono font-bold text-cyan-700 dark:text-cyan-300">
                {analysis.uniqueLines}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-[#07161d] border border-slate-200/80 dark:border-cyan-900/70 p-2.5">
              <span className="text-[11px] text-slate-500 dark:text-cyan-200/65 block">
                Duplicates
              </span>
              <span className="text-sm font-mono font-bold text-rose-600 dark:text-rose-400">
                {analysis.duplicateLineCount}
              </span>
            </div>
          </div>

          {analysis.nonEmptyLines > 0 && (
            <div className="mt-3 space-y-2.5">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#07161d] border border-slate-200/80 dark:border-cyan-900/70 p-3 max-h-48 overflow-y-auto space-y-1.5">
                {analysis.duplicates.length === 0 ? (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold py-2 text-center">
                    No duplicate lines found. All non-empty lines are unique.
                  </p>
                ) : (
                  analysis.duplicates.map((item, idx) => (
                    <div
                      key={`${item.line}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#0b2029] border border-slate-200/70 dark:border-cyan-900/60 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-semibold text-slate-900 dark:text-cyan-50 truncate">
                          {item.line}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-cyan-200/65 truncate">
                          Lines: {item.lineNumbers.join(", ")}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 shrink-0">
                        {item.count}x
                      </span>
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                disabled={analysis.duplicates.length === 0}
                onClick={() => void handleCopyDuplicates()}
                className="w-full h-11 rounded-2xl bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                {copiedDuplicates ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied Duplicate Lines</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Duplicate Lines</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleCopyCleanText()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-cyan-300 dark:border-cyan-700/70 bg-cyan-50 dark:bg-[#07161d] text-cyan-950 dark:text-cyan-200 hover:bg-cyan-100 dark:hover:bg-[#10303d] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copiedClean ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Unique Text</span>
                  </>
                ) : (
                  <>
                    <ListChecks className="h-3.5 w-3.5" />
                    <span>Copy Clean Unique Text</span>
                    {!proActive && <Lock className="h-3.5 w-3.5" />}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b2029] border border-cyan-200 dark:border-cyan-700/60 p-6 shadow-2xl text-slate-900 dark:text-cyan-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-cyan-200/75 mt-1.5 leading-relaxed">
              Unlock case-insensitive matching, whitespace trimming control, and
              one-click copy of deduplicated unique text with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-cyan-800 text-slate-700 dark:text-cyan-200 hover:bg-slate-50 dark:hover:bg-[#10303d] cursor-pointer"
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