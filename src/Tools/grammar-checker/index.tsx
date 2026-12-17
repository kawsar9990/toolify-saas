"use client";

import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Lock,
  RotateCcw,
  SpellCheck,
  Wrench,
} from "lucide-react";
import { useGrammarChecker } from "./GrammarCheckerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function GrammarCheckerTool({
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
    inputText,
    setInputText,
    checkResult,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleApplyFixes,
    handleCopyText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useGrammarChecker({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/55 dark:bg-[#04140e] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0a2219] text-slate-800 dark:text-emerald-50 border border-emerald-200/80 dark:border-emerald-500/20 hover:bg-emerald-50/70 dark:hover:bg-[#103326] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0a2219] text-slate-900 dark:text-emerald-50 border border-emerald-200/75 dark:border-emerald-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <SpellCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Grammar Checker
                </h1>
                <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
                  Check grammar, punctuation, spacing & common mistakes
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#061710] text-slate-700 dark:text-emerald-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label
                htmlFor="grammar-checker-input"
                className="font-bold text-slate-700 dark:text-emerald-200"
              >
                Your Text
              </label>
              <span className="font-mono text-[11px] text-slate-500 dark:text-emerald-200/65">
                {checkResult.wordCount} words · {checkResult.sentenceCount} sentences
              </span>
            </div>
            <textarea
              id="grammar-checker-input"
              rows={5}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type or paste a paragraph to check grammar, capitalization, spacing, and punctuation..."
              className="w-full rounded-2xl bg-slate-50 dark:bg-[#061710] border border-slate-200 dark:border-emerald-800/80 p-3.5 text-xs text-slate-900 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-y"
            />
          </div>

          {checkResult.wordCount > 0 && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-[#061710] border border-slate-200/80 dark:border-emerald-900/70 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-slate-700 dark:text-emerald-200">
                  Detected Issues
                </span>
                <span
                  className={`font-mono font-bold px-2.5 py-0.5 rounded-lg ${
                    checkResult.issues.length === 0
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  }`}
                >
                  {checkResult.issues.length}
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-[#061710] border border-slate-200/80 dark:border-emerald-900/70 p-3 max-h-52 overflow-y-auto space-y-2">
                {checkResult.issues.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>No grammar or punctuation issues found.</span>
                  </div>
                ) : (
                  checkResult.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="rounded-xl bg-white dark:bg-[#0a2219] border border-slate-200/70 dark:border-emerald-900/60 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-emerald-50">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>{issue.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-emerald-200/75">
                        {issue.message}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Tip: {issue.suggestion}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {checkResult.issues.length > 0 && (
                <button
                  type="button"
                  onClick={handleApplyFixes}
                  className="w-full h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Wrench className="h-4 w-4" />
                  <span>Apply Suggested Fixes</span>
                  {!proActive && <Lock className="h-3.5 w-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-[#061710] text-emerald-950 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-[#103326] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>

              {!proActive && checkResult.issues.length === 0 && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="sr-only"
                >
                  Upgrade
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0a2219] border border-emerald-200 dark:border-emerald-700/60 p-6 shadow-2xl text-slate-900 dark:text-emerald-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-emerald-200/75 mt-1.5 leading-relaxed">
              Apply suggested grammar, spacing, and punctuation fixes in one
              click with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[#103326] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white cursor-pointer"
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