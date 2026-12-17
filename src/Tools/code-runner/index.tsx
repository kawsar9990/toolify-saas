"use client";

import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Crown,
  Download,
  Lock,
  Play,
  RotateCcw,
} from "lucide-react";
import { useCodePlayground, type CodeTab } from "./CodePlaygroundLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function CodePlaygroundTool({
  backHref = "/categories/ai-coding",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    activeTab,
    setActiveTab,
    htmlCode,
    cssCode,
    jsCode,
    handleHtmlChange,
    handleCssChange,
    handleJsChange,
    autoRun,
    setAutoRun,
    previewSrcDoc,
    copied,
    isPro: proActive,
    paidModalOpen,
    handleRunNow,
    handleReset,
    handleCopyActive,
    handleExportHtml,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useCodePlayground({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const tabs: { key: CodeTab; label: string }[] = [
    { key: "html", label: "HTML" },
    { key: "css", label: "CSS" },
    { key: "js", label: "JS" },
  ];

  const currentCode =
    activeTab === "html" ? htmlCode : activeTab === "css" ? cssCode : jsCode;

  const onCurrentCodeChange =
    activeTab === "html"
      ? handleHtmlChange
      : activeTab === "css"
      ? handleCssChange
      : handleJsChange;

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/55 dark:bg-[#06140f] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0c1f18] text-slate-800 dark:text-emerald-50 border border-emerald-200/80 dark:border-emerald-500/20 hover:bg-emerald-50/70 dark:hover:bg-[#122e24] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0c1f18] text-slate-900 dark:text-emerald-50 border border-emerald-200/75 dark:border-emerald-500/20 shadow-xl"
        >
        
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <Code2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  HTML CSS JS Live Preview
                </h1>
                <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
                  Write code and see live browser preview instantly
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#06110d] text-slate-700 dark:text-emerald-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-[#06110d] p-1 rounded-xl border border-slate-200/80 dark:border-emerald-900/70">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    activeTab === t.key
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "text-slate-700 dark:text-emerald-200/80 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyActive}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#06110d] hover:border-emerald-400/60 transition cursor-pointer"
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
                    {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRunNow}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white transition cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Run</span>
              </button>
            </div>
          </div>

       
          <div className="mt-3">
            <textarea
              value={currentCode}
              onChange={(e) => onCurrentCodeChange(e.target.value)}
              spellCheck={false}
              rows={7}
              aria-label={`${activeTab.toUpperCase()} code editor`}
              className="w-full rounded-2xl bg-slate-900 dark:bg-[#050d0a] text-emerald-50 border border-slate-800 dark:border-emerald-900/80 p-3.5 text-xs font-mono leading-relaxed focus:outline-none focus:border-emerald-500 resize-y"
            />

            <div className="mt-2 flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-600 dark:text-emerald-200/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRun}
                  onChange={(e) => setAutoRun(e.target.checked)}
                  className="accent-emerald-600"
                />
                <span>Auto-update live preview</span>
              </label>

              <button
                type="button"
                onClick={handleExportHtml}
                className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export .html</span>
                {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
              </button>
            </div>
          </div>

     
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Live Preview
              </span>
              <span className="text-[11px] text-slate-500 dark:text-emerald-300/60">
                Sandboxed Frame
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden border border-emerald-200/90 dark:border-emerald-800/70 bg-white">
              <iframe
                title="Live Code Preview"
                srcDoc={previewSrcDoc}
                sandbox="allow-scripts"
                className="w-full h-[210px] block border-0 bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0c1f18] border border-emerald-200 dark:border-emerald-700/60 p-6 shadow-2xl text-slate-900 dark:text-emerald-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-emerald-200/75 mt-1.5 leading-relaxed">
              Unlock one-click code copy and single-file .html export with
              Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[#122e24] cursor-pointer"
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