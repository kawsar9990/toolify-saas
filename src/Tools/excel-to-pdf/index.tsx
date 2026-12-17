"use client";

import  { useRef } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  FileSpreadsheet,
  Lock,
  RotateCcw,
  Upload,
} from "lucide-react";
import { PdfOrientation, useExcelToPdf } from "./ExcelToPdfLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function ExcelToPdfTool({
  backHref = "/category/pdf-document",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    result,
    selectedSheet,
    orientation,
    customTitle,
    setCustomTitle,
    parsing,
    exporting,
    errorMessage,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleFileSelect,
    handleSheetChange,
    handleOrientationChange,
    handleDownloadPdf,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useExcelToPdf({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/55 dark:bg-[#051510] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b241c] text-slate-800 dark:text-emerald-50 border border-emerald-200/80 dark:border-emerald-500/20 hover:bg-emerald-50/70 dark:hover:bg-[#113529] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b241c] text-slate-900 dark:text-emerald-50 border border-emerald-200/75 dark:border-emerald-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Excel to PDF
                </h1>
                <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
                  Convert .xlsx, .xls, and .csv sheets into PDF documents
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#061812] text-slate-700 dark:text-emerald-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
              onChange={(e) => {
                const selected = e.target.files?.[0] ?? null;
                void handleFileSelect(selected);
                e.target.value = "";
              }}
              className="hidden"
            />

            <button
              type="button"
              disabled={parsing}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/50 dark:bg-[#061812] hover:bg-emerald-50 dark:hover:bg-[#0e2e23] p-4 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <Upload className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
              <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100">
                {parsing ? "Reading Spreadsheet..." : "Select Excel / CSV File"}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-emerald-200/70">
                Processed locally in browser · Generates .pdf file
              </span>
            </button>
          </div>

          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          {result && (
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#061812] border border-slate-200/80 dark:border-emerald-900/70 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-emerald-50 truncate">
                    {result.fileName}
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                    {result.sizeLabel}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-200/70 dark:border-emerald-900/60">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-emerald-200/65 block">
                      Sheets
                    </span>
                    <span className="font-mono font-bold">
                      {result.sheetNames.length}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-emerald-200/65 block">
                      Rows
                    </span>
                    <span className="font-mono font-bold">
                      {result.rowCount}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-emerald-200/65 block">
                      Columns
                    </span>
                    <span className="font-mono font-bold">
                      {result.columnCount}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-[#061812] border border-slate-200/80 dark:border-emerald-900/70 p-3.5 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="excel-sheet-select"
                      className="font-bold text-slate-700 dark:text-emerald-200"
                    >
                      Worksheet
                    </label>
                    {!proActive && result.sheetNames.length > 1 && (
                      <button
                        type="button"
                        onClick={openUpgradePrompt}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        <Lock className="h-3 w-3" />
                        <span>All Sheets in Pro</span>
                      </button>
                    )}
                  </div>
                  <select
                    id="excel-sheet-select"
                    value={selectedSheet}
                    onChange={(e) => handleSheetChange(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white dark:bg-[#0b241c] border border-slate-200 dark:border-emerald-800/80 px-3 text-xs font-mono text-slate-900 dark:text-emerald-50"
                  >
                    {result.sheetNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-emerald-900/60">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-emerald-200">
                      Page Orientation
                    </span>
                    {!proActive && (
                      <button
                        type="button"
                        onClick={openUpgradePrompt}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        <Lock className="h-3 w-3" />
                        <span>Landscape in Pro</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "portrait", label: "Portrait" },
                        { id: "landscape", label: "Landscape" },
                      ] as { id: PdfOrientation; label: string }[]
                    ).map((opt) => {
                      const active =
                        (proActive ? orientation : "portrait") === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleOrientationChange(opt.id)}
                          className={`h-9 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            active
                              ? "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500"
                              : "bg-white dark:bg-[#0b241c] text-slate-700 dark:text-emerald-200 border-slate-200 dark:border-emerald-800/70"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-emerald-900/60">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="excel-pdf-title"
                      className="font-bold text-slate-700 dark:text-emerald-200"
                    >
                      PDF Title & File Name
                    </label>
                    {!proActive && (
                      <button
                        type="button"
                        onClick={openUpgradePrompt}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        <Lock className="h-3 w-3" />
                        <span>Pro</span>
                      </button>
                    )}
                  </div>
                  <input
                    id="excel-pdf-title"
                    type="text"
                    disabled={!proActive}
                    value={proActive ? customTitle : result.baseName}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white dark:bg-[#0b241c] border border-slate-200 dark:border-emerald-800/80 px-3 text-xs font-mono text-slate-900 dark:text-emerald-50 disabled:opacity-65"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadPdf}
                className="w-full h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {exporting ? "Generating PDF..." : "Download PDF (.pdf)"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-[#061812] text-emerald-950 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-[#0e2e23] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Sheet Summary</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Sheet Summary</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b241c] border border-emerald-200 dark:border-emerald-700/60 p-6 shadow-2xl text-slate-900 dark:text-emerald-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-emerald-200/75 mt-1.5 leading-relaxed">
              Unlock multi-sheet selection, landscape PDF layout, and custom
              document titles with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[#113529] cursor-pointer"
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