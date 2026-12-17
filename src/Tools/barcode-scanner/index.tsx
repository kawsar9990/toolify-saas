"use client";

import {
  ArrowLeft,
  Barcode,
  Check,
  Copy,
  Crown,
  History,
  ImageUp,
  Lock,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useBarcodeScanner } from "./BarcodeScannerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function BarcodeScannerTool({
  backHref = "/categories/qr-scanner",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    fileInputRef,
    isDecoding,
    error,
    latestResult,
    history,
    copiedId,
    isPro: proActive,
    paidModalOpen,
    handleFileSelect,
    handleDropFiles,
    triggerFilePicker,
    handleCopyValue,
    handleClearLatest,
    handleClearHistory,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useBarcodeScanner({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-amber-50/55 dark:bg-[#120e07] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">

        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#1c160c] text-slate-800 dark:text-amber-50 border border-amber-200/80 dark:border-amber-500/20 hover:bg-amber-50/70 dark:hover:bg-[#261e11] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#1c160c] text-slate-900 dark:text-amber-50 border border-amber-200/75 dark:border-amber-500/20 shadow-xl"
        >
       
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-amber-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-600 text-white dark:bg-amber-500 shrink-0">
                <Barcode className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Barcode Scanner
                </h1>
                <p className="text-xs text-slate-500 dark:text-amber-200/70 truncate">
                  Upload PNG, JPG, or WEBP barcode image to decode
                </p>
              </div>
            </div>

            {latestResult && (
              <button
                type="button"
                onClick={handleClearLatest}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-amber-800/70 bg-slate-50 dark:bg-[#110d07] text-slate-700 dark:text-amber-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

     
          <div className="mt-4 flex flex-col gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              multiple={proActive}
              onChange={handleFileSelect}
              className="hidden"
            />

            <div
              onClick={triggerFilePicker}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropFiles}
              className="rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-700/70 bg-amber-50/50 dark:bg-[#110d07] hover:bg-amber-50 dark:hover:bg-[#17120a] py-9 px-4 text-center flex flex-col items-center justify-center transition cursor-pointer"
            >
              <div className="h-12 w-12 rounded-2xl bg-amber-600/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-2.5">
                <ImageUp className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold">
                {isDecoding
                  ? "Decoding barcode image..."
                  : "Click or drop barcode image here"}
              </p>
              <p className="text-xs text-slate-500 dark:text-amber-200/70 mt-1">
                {proActive
                  ? "Supports PNG (including transparent), JPG, WEBP • Batch enabled"
                  : "Supports PNG (including transparent), JPG, WEBP • 1 image in Free"}
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
                {error}
              </div>
            )}
          </div>

        
          {latestResult && (
            <div className="mt-4 rounded-2xl bg-amber-50/75 dark:bg-[#110d07] border border-amber-200 dark:border-amber-800/80 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  {latestResult.format} • {latestResult.engine}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-amber-300/60 truncate max-w-[160px]">
                  {latestResult.fileName}
                </span>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#1c160c] border border-slate-200/80 dark:border-amber-900/70 p-3 text-xs sm:text-sm font-mono break-all text-slate-900 dark:text-amber-50 select-all">
                {latestResult.value}
              </div>

              <button
                type="button"
                onClick={() =>
                  void handleCopyValue(latestResult.id, latestResult.value)
                }
                className="mt-3 w-full h-10 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copiedId === latestResult.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied Value</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Barcode Value</span>
                  </>
                )}
              </button>
            </div>
          )}

        
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-amber-900/60">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-amber-200">
                <History className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Session Scan History</span>
                {!proActive && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <Lock className="h-2.5 w-2.5" />
                    Pro
                  </span>
                )}
              </div>

              {proActive && history.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {!proActive ? (
              <button
                type="button"
                onClick={goToMembership}
                className="mt-2 w-full rounded-xl bg-slate-50 dark:bg-[#110d07] border border-slate-200/80 dark:border-amber-900/70 px-3.5 py-2.5 text-left flex items-center justify-between hover:border-amber-400/60 transition cursor-pointer"
              >
                <span className="text-xs text-slate-600 dark:text-amber-200/75">
                  Unlock batch multi-image barcode scanning & scan history
                </span>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0 ml-2">
                  Upgrade →
                </span>
              </button>
            ) : history.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-amber-300/60">
                Scanned barcodes in this session will appear here.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#110d07] border border-slate-200/80 dark:border-amber-900/70 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono truncate block text-slate-800 dark:text-amber-100">
                        {item.value}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-amber-300/60">
                        {item.format}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyValue(item.id, item.value)}
                      className="shrink-0 text-amber-700 dark:text-amber-300 hover:underline font-semibold cursor-pointer"
                    >
                      {copiedId === item.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#1c160c] border border-amber-200 dark:border-amber-700/60 p-6 shadow-2xl text-slate-900 dark:text-amber-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-amber-200/75 mt-1.5 leading-relaxed">
              Unlock batch barcode image decoding and session scan history with
              Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-amber-800 text-slate-700 dark:text-amber-200 hover:bg-slate-50 dark:hover:bg-[#261e11] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 text-white cursor-pointer"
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