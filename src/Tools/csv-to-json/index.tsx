"use client";

import {
  ArrowLeft,
  Braces,
  Check,
  Copy,
  Crown,
  FileSpreadsheet,
  Lock,
  Trash2,
  X,
} from "lucide-react";
import { useCsvToJson } from "./CsvToJsonLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function CsvToJsonTool({
  backHref = "/categories/daily-tools",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    csvText,
    jsonOutput,
    rowCount,
    error,
    parseNumbers,
    minifyOutput,
    copied,
    isPro,
    paidModalOpen,
    handleBackClick,
    handleCsvChange,
    handleLoadSample,
    handleClearCsv,
    handleToggleParseNumbers,
    handleToggleMinify,
    handleCopyJson,
    goToMembership,
    closePaidModal,
  } = useCsvToJson({ backHref, isPro: propIsPro });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-violet-50/60 dark:bg-zinc-950 flex flex-col sm:items-center sm:justify-center sm:py-8 sm:px-6">
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:max-w-[920px]">
   
        <div className="flex w-full px-5 pt-4 sm:px-0 sm:pt-0 mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-violet-200/80 dark:border-zinc-800 hover:bg-violet-50/60 dark:hover:bg-zinc-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-800 dark:text-violet-300 bg-violet-500/15 px-3 py-1.5 rounded-xl border border-violet-500/25">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            {isPro ? "Pro Active" : "Pro Tools"}
          </span>
        </div>

    
        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-7 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border-t sm:border border-violet-200/70 dark:border-zinc-800 sm:shadow-xl"
        >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-white dark:bg-violet-500 shrink-0">
                <Braces className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                  CSV to JSON Converter
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Turn comma-separated rows into clean JSON objects instantly
                </p>
              </div>
            </div>

        
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleToggleParseNumbers}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  parseNumbers
                    ? "border-violet-600 bg-violet-600 text-white dark:bg-violet-500 dark:border-violet-500"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-violet-400"
                }`}
              >
                <span>Typed Values</span>
                {!isPro && <Lock className="h-3 w-3 text-amber-400" />}
              </button>

              <button
                type="button"
                onClick={handleToggleMinify}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  minifyOutput
                    ? "border-violet-600 bg-violet-600 text-white dark:bg-violet-500 dark:border-violet-500"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-violet-400"
                }`}
              >
                <span>Compact JSON</span>
                {!isPro && <Lock className="h-3 w-3 text-amber-400" />}
              </button>
            </div>
          </div>

    
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="csv-input-box"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  <span>CSV Input</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline cursor-pointer"
                  >
                    Sample
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCsv}
                    aria-label="Clear CSV"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              <textarea
                id="csv-input-box"
                rows={10}
                value={csvText}
                onChange={handleCsvChange}
                spellCheck={false}
                placeholder={"name,age\nAlice,30\nBob,25"}
                className="w-full rounded-2xl p-4 font-mono text-xs sm:text-sm leading-relaxed bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

           
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  JSON Output ({rowCount} {rowCount === 1 ? "item" : "items"})
                </span>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="w-full min-h-[248px] max-h-[296px] overflow-auto rounded-2xl p-4 font-mono text-xs sm:text-sm leading-relaxed bg-zinc-950 dark:bg-black/60 border border-zinc-800 text-violet-200">
                {error ? (
                  <span className="text-amber-400 font-sans text-xs">{error}</span>
                ) : (
                  jsonOutput
                )}
              </pre>
            </div>
          </div>
        </div>
      </div>

      
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Crown className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={closePaidModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-lg font-bold mt-4">Pro JSON Formatting</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
              Free mode converts CSV rows to formatted JSON strings. Upgrade to
              Pro to auto-parse numbers/booleans and export compact JSON.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep Free
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-violet-600 text-white dark:bg-violet-500 hover:opacity-95 transition cursor-pointer"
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