"use client";

import { useRef } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  FileText,
  Lock,
  RotateCcw,
  Upload,
} from "lucide-react";
import { usePdfToWord } from "./PdfToWordLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PdfToWordTool({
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
    docTitle,
    setDocTitle,
    processing,
    exporting,
    errorMessage,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    processPdfFile,
    handleDownloadWord,
    handleCopyText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = usePdfToWord({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-blue-50/55 dark:bg-[#060f1d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
    
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0d1c33] text-slate-800 dark:text-blue-50 border border-blue-200/80 dark:border-blue-500/20 hover:bg-blue-50/70 dark:hover:bg-[#13294a] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0d1c33] text-slate-900 dark:text-blue-50 border border-blue-200/75 dark:border-blue-500/20 shadow-xl"
        >
    
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-blue-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white dark:bg-blue-500 shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  PDF to Word
                </h1>
                <p className="text-xs text-slate-500 dark:text-blue-200/70 truncate">
                  Convert PDF documents into downloadable .docx files
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-blue-800/70 bg-slate-50 dark:bg-[#071121] text-slate-700 dark:text-blue-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

  
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                const selected = e.target.files?.[0] ?? null;
                void processPdfFile(selected);
                e.target.value = "";
              }}
              className="hidden"
            />

            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-blue-300 dark:border-blue-700/70 bg-blue-50/50 dark:bg-[#071121] hover:bg-blue-50 dark:hover:bg-[#102340] p-4 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <Upload className="h-5 w-5 text-blue-700 dark:text-blue-300" />
              <span className="text-xs font-bold text-blue-950 dark:text-blue-100">
                {processing ? "Reading PDF..." : "Select PDF File"}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-blue-200/70">
                Processed in browser · Exports real .docx file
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
        
              <div className="rounded-2xl bg-slate-50 dark:bg-[#071121] border border-slate-200/80 dark:border-blue-900/70 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-blue-50 truncate">
                    {result.fileName}
                  </span>
                  <span className="font-mono font-bold text-blue-700 dark:text-blue-300 shrink-0">
                    {result.sizeLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70 dark:border-blue-900/60">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-blue-200/65 block">
                      Pages
                    </span>
                    <span className="font-mono font-bold">
                      {result.pageCount}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-blue-200/65 block">
                      Extracted Words
                    </span>
                    <span className="font-mono font-bold">
                      {result.wordCount}
                    </span>
                  </div>
                </div>
              </div>

             
              <div className="rounded-2xl bg-slate-50 dark:bg-[#071121] border border-slate-200/80 dark:border-blue-900/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="pdf-word-title"
                    className="text-xs font-bold text-slate-700 dark:text-blue-200"
                  >
                    Output Document Name
                  </label>
                  {!proActive && (
                    <button
                      type="button"
                      onClick={openUpgradePrompt}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Custom Title in Pro</span>
                    </button>
                  )}
                </div>

                <input
                  id="pdf-word-title"
                  type="text"
                  disabled={!proActive}
                  value={proActive ? docTitle : result.baseName}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full h-10 rounded-xl bg-white dark:bg-[#0d1c33] border border-slate-200 dark:border-blue-800/80 px-3 text-xs font-mono text-slate-900 dark:text-blue-50 disabled:opacity-65"
                />
              </div>

           
              <div className="rounded-2xl bg-slate-50 dark:bg-[#071121] border border-slate-200/80 dark:border-blue-900/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-blue-200">
                    Extracted Text Preview
                  </span>
                  {!proActive && (
                    <button
                      type="button"
                      onClick={openUpgradePrompt}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Unlock in Pro</span>
                    </button>
                  )}
                </div>

                {proActive ? (
                  <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-white dark:bg-[#0d1c33] border border-slate-200/80 dark:border-blue-900/60 p-2.5 text-xs font-mono text-slate-700 dark:text-blue-100">
                    {result.extractedText}
                  </pre>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-blue-200/70">
                    Upgrade to Pro to preview extracted text and copy it with one
                    click.
                  </p>
                )}
              </div>

         
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleDownloadWord()}
                className="w-full h-11 rounded-2xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {exporting ? "Building .docx..." : "Download Word (.docx)"}
                </span>
              </button>

     
              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-blue-300 dark:border-blue-700/70 bg-blue-50 dark:bg-[#071121] text-blue-950 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-[#102340] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Extracted Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Extracted Text</span>
                    {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

    
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0d1c33] border border-blue-200 dark:border-blue-700/60 p-6 shadow-2xl text-slate-900 dark:text-blue-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-blue-200/75 mt-1.5 leading-relaxed">
              Unlock custom Word output naming, extracted text preview, and
              one-click text copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-blue-800 text-slate-700 dark:text-blue-200 hover:bg-slate-50 dark:hover:bg-[#13294a] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 text-white cursor-pointer"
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