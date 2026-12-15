"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  FileJson,
  Lock,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import { useJsonToCsv } from "./JsonToCsvLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function JsonToCsvTool({
  backHref = "/categories/daily-tools",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    jsonText,
    csvOutput,
    rowCount,
    error,
    flattenNested,
    semicolonDelimiter,
    copied,
    isPro,
    paidModalOpen,
    handleBackClick,
    handleJsonChange,
    handleLoadSample,
    handleClearJson,
    handleToggleFlatten,
    handleToggleDelimiter,
    handleCopyCsv,
    goToMembership,
    closePaidModal,
  } = useJsonToCsv({ backHref, isPro: propIsPro });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-amber-50/60 dark:bg-neutral-950 flex flex-col sm:items-center sm:justify-center sm:py-8 sm:px-6">
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:max-w-[920px]">
  
        <div className="flex w-full px-5 pt-4 sm:px-0 sm:pt-0 mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 border border-amber-200/80 dark:border-neutral-800 hover:bg-amber-50/60 dark:hover:bg-neutral-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-500/15 px-3 py-1.5 rounded-xl border border-amber-500/25">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            {isPro ? "Pro Active" : "Pro Tools"}
          </span>
        </div>


        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-7 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-t sm:border border-amber-200/70 dark:border-neutral-800 sm:shadow-xl"
        >
      
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-600 text-white dark:bg-amber-500 shrink-0">
                <Table2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                  JSON to CSV Converter
                </h1>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Convert JSON arrays and records into structured CSV rows
                </p>
              </div>
            </div>

        
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleToggleFlatten}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  flattenNested
                    ? "border-amber-600 bg-amber-600 text-white dark:bg-amber-500 dark:border-amber-500"
                    : "border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 hover:border-amber-400"
                }`}
              >
                <span>Flatten Keys</span>
                {!isPro && <Lock className="h-3 w-3 text-amber-500" />}
              </button>

              <button
                type="button"
                onClick={handleToggleDelimiter}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  semicolonDelimiter
                    ? "border-amber-600 bg-amber-600 text-white dark:bg-amber-500 dark:border-amber-500"
                    : "border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 hover:border-amber-400"
                }`}
              >
                <span>Semicolon (;)</span>
                {!isPro && <Lock className="h-3 w-3 text-amber-500" />}
              </button>
            </div>
          </div>

         
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
           
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="json-input-box"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer"
                >
                  <FileJson className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>JSON Input</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                  >
                    Sample
                  </button>
                  <button
                    type="button"
                    onClick={handleClearJson}
                    aria-label="Clear JSON"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              <textarea
                id="json-input-box"
                rows={10}
                value={jsonText}
                onChange={handleJsonChange}
                spellCheck={false}
                placeholder={'[\n  { "name": "Alice", "age": 30 }\n]'}
                className="w-full rounded-2xl p-4 font-mono text-xs sm:text-sm leading-relaxed bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

           
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  CSV Output ({rowCount} {rowCount === 1 ? "row" : "rows"})
                </span>

                <button
                  type="button"
                  onClick={handleCopyCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy CSV</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="w-full min-h-[248px] max-h-[296px] overflow-auto rounded-2xl p-4 font-mono text-xs sm:text-sm leading-relaxed bg-neutral-950 dark:bg-black/60 border border-neutral-800 text-amber-200">
                {error ? (
                  <span className="text-rose-400 font-sans text-xs">{error}</span>
                ) : (
                  csvOutput
                )}
              </pre>
            </div>
          </div>
        </div>
      </div>

     
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-2xl border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Crown className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={closePaidModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-lg font-bold mt-4">Pro CSV Formatting</h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1.5 leading-relaxed">
              Free mode exports standard comma-separated CSV rows. Upgrade to Pro
              to flatten nested JSON keys and use semicolon delimiters.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-neutral-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep Free
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-amber-600 text-white dark:bg-amber-500 hover:opacity-95 transition cursor-pointer"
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