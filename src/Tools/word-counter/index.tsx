"use client";

import {
  AlignLeft,
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Lock,
  Trash2,
  X,
} from "lucide-react";
import { useWordCounter } from "./WordCounterLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function WordCounterTool({
  backHref = "/categories/student-academic",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    text,
    metrics,
    showInsights,
    copied,
    isPro,
    paidModalOpen,
    handleBackClick,
    handleTextChange,
    handleLoadSample,
    handleClearText,
    handleToggleInsights,
    handleCopyText,
    goToMembership,
    closePaidModal,
  } = useWordCounter({ backHref, isPro: propIsPro });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-fuchsia-50/55 dark:bg-stone-950 flex flex-col sm:items-center sm:justify-center sm:py-8 sm:px-6">
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:max-w-[820px]">
    
        <div className="flex w-full px-5 pt-4 sm:px-0 sm:pt-0 mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 border border-fuchsia-200/80 dark:border-stone-800 hover:bg-fuchsia-50/60 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-fuchsia-800 dark:text-fuchsia-300 bg-fuchsia-500/15 px-3 py-1.5 rounded-xl border border-fuchsia-500/25">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            {isPro ? "Pro Active" : "Pro Tools"}
          </span>
        </div>

      
        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-7 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-t sm:border border-fuchsia-200/70 dark:border-stone-800 sm:shadow-xl"
        >
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-fuchsia-600 text-white dark:bg-fuchsia-500 shrink-0">
                <AlignLeft className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                  Word Counter
                </h1>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Live word, character, sentence, and reading time breakdown
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleInsights}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold border transition cursor-pointer self-start sm:self-auto ${
                showInsights
                  ? "border-fuchsia-600 bg-fuchsia-600 text-white dark:bg-fuchsia-500 dark:border-fuchsia-500"
                  : "border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:border-fuchsia-400"
              }`}
            >
              <span>Speech & Top Words</span>
              {!isPro && <Lock className="h-3.5 w-3.5 text-amber-500" />}
            </button>
          </div>

          
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="rounded-2xl bg-fuchsia-50/80 dark:bg-fuchsia-950/35 border border-fuchsia-200/80 dark:border-fuchsia-800/60 p-3">
              <p className="text-[11px] font-semibold uppercase text-fuchsia-700 dark:text-fuchsia-300">
                Words
              </p>
              <p className="text-xl font-bold text-fuchsia-950 dark:text-fuchsia-100 mt-0.5">
                {metrics.words}
              </p>
            </div>

            <div className="rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 p-3">
              <p className="text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400">
                Characters
              </p>
              <p className="text-xl font-bold mt-0.5">
                {metrics.charsWithSpaces}
              </p>
            </div>

            <div className="rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 p-3">
              <p className="text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400">
                No Spaces
              </p>
              <p className="text-xl font-bold mt-0.5">
                {metrics.charsNoSpaces}
              </p>
            </div>

            <div className="rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 p-3">
              <p className="text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400">
                Sentences
              </p>
              <p className="text-xl font-bold mt-0.5">{metrics.sentences}</p>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 p-3">
              <p className="text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400">
                Read Time
              </p>
              <p className="text-xl font-bold mt-0.5">
                {metrics.readingMinutes}m
              </p>
            </div>
          </div>

          
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="word-counter-textarea"
                className="text-xs font-semibold text-stone-700 dark:text-stone-300 cursor-pointer"
              >
                Write or paste your text ({metrics.paragraphs}{" "}
                {metrics.paragraphs === 1 ? "paragraph" : "paragraphs"})
              </label>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300 hover:underline cursor-pointer"
                >
                  Sample
                </button>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:text-fuchsia-700 dark:hover:text-fuchsia-300 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClearText}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-rose-600 dark:text-stone-400 dark:hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <textarea
              id="word-counter-textarea"
              rows={7}
              value={text}
              onChange={handleTextChange}
              placeholder="Type or paste text here to count words and characters..."
              className="w-full rounded-2xl p-4 text-sm sm:text-base leading-relaxed bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-fuchsia-500 resize-none"
            />
          </div>

            {showInsights && (
            <div className="mt-4 rounded-2xl bg-fuchsia-50/70 dark:bg-fuchsia-950/25 border border-fuchsia-200/80 dark:border-fuchsia-800/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-fuchsia-800 dark:text-fuchsia-300">
                  Estimated Speaking Time
                </p>
                <p className="text-sm font-semibold mt-0.5">
                  About {metrics.speakingMinutes} min at natural speaking pace
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {metrics.topWords.length > 0 ? (
                  metrics.topWords.map((item) => (
                    <span
                      key={item.word}
                      className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-stone-900 border border-fuchsia-200 dark:border-fuchsia-800 px-2.5 py-1 text-xs font-semibold"
                    >
                      <span>{item.word}</span>
                      <span className="text-fuchsia-700 dark:text-fuchsia-300">
                        ×{item.count}
                      </span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    Add more text to see frequent words
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

    
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xl border border-stone-200 dark:border-stone-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Crown className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={closePaidModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-lg font-bold mt-4">Pro Writing Insights</h2>
            <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">
              Free mode includes live word, character, sentence, paragraph, and
              reading time counts. Upgrade to Pro for speaking time and top
              recurring words.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep Free
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-fuchsia-600 text-white dark:bg-fuchsia-500 hover:opacity-95 transition cursor-pointer"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}