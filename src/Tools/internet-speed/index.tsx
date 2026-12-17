"use client";

import {
  Activity,
  ArrowLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  Crown,
  Gauge,
  History,
  Lock,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useInternetSpeed } from "./InternetSpeedLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function InternetSpeedTool({
  backHref = "/categories/productivity",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    phase,
    isRunning,
    progress,
    pingMs,
    downloadMbps,
    uploadMbps,
    history,
    error,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleRunTest,
    handleReset,
    handleClearHistory,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useInternetSpeed({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const phaseLabel =
    phase === "ping"
      ? "Checking latency (Ping)..."
      : phase === "download"
      ? "Testing download speed..."
      : phase === "upload"
      ? "Testing upload speed..."
      : phase === "done"
      ? "Test completed"
      : "Ready to measure connection speed";

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-indigo-50/55 dark:bg-[#0c0d1d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
     
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#14162e] text-slate-800 dark:text-indigo-50 border border-indigo-200/80 dark:border-indigo-500/20 hover:bg-indigo-50/70 dark:hover:bg-[#1c1f3f] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#14162e] text-slate-900 dark:text-indigo-50 border border-indigo-200/75 dark:border-indigo-500/20 shadow-xl"
        >
       
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-indigo-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500 shrink-0">
                <Gauge className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Internet Speed Test
                </h1>
                <p className="text-xs text-slate-500 dark:text-indigo-200/70 truncate">
                  {phaseLabel}
                </p>
              </div>
            </div>

            {(pingMs !== null || downloadMbps !== null || uploadMbps !== null) && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isRunning}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-[#0b0c1a] text-slate-700 dark:text-indigo-200 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-50 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>


          <div className="mt-4 rounded-2xl bg-indigo-50/75 dark:bg-[#0b0c1a] border border-indigo-200/80 dark:border-indigo-900/70 p-5 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 block">
              Download Speed
            </span>
            <div className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {downloadMbps !== null ? downloadMbps.toFixed(1) : "—"}
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 ml-1.5">
                Mbps
              </span>
            </div>
          </div>

         
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#0b0c1a] border border-slate-200/80 dark:border-indigo-900/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-indigo-300/70">
                <Activity className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Ping</span>
              </div>
              <div className="mt-1 text-lg font-extrabold">
                {pingMs !== null ? `${pingMs} ms` : "—"}
              </div>
            </div>

            {proActive ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0b0c1a] border border-slate-200/80 dark:border-indigo-900/70 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-indigo-300/70">
                  <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Upload</span>
                </div>
                <div className="mt-1 text-lg font-extrabold">
                  {uploadMbps !== null ? `${uploadMbps.toFixed(1)} Mbps` : "—"}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={openUpgradePrompt}
                className="rounded-2xl bg-slate-50 dark:bg-[#0b0c1a] border border-slate-200/80 dark:border-indigo-900/70 p-3.5 text-left hover:border-indigo-400/60 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-indigo-300/70">
                  <span className="inline-flex items-center gap-1">
                    <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Upload</span>
                  </span>
                  <Lock className="h-3 w-3 text-amber-500" />
                </div>
                <div className="mt-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  Unlock in Pro →
                </div>
              </button>
            )}
          </div>

          {error && (
            <div className="mt-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

         
          <button
            type="button"
            onClick={() => void handleRunTest()}
            disabled={isRunning}
            className="mt-4 w-full h-11 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white disabled:opacity-50 inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <ArrowDownToLine className="h-4 w-4" />
            <span>
              {isRunning
                ? `Testing (${progress}%)...`
                : phase === "done"
                ? "Run Test Again"
                : "Start Speed Test"}
            </span>
          </button>

          
          {isRunning && (
            <div className="mt-3 w-full h-2 rounded-full bg-slate-200 dark:bg-indigo-950 overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-indigo-900/60">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-indigo-200">
                <History className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Session History</span>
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
                className="mt-2 w-full rounded-xl bg-slate-50 dark:bg-[#0b0c1a] border border-slate-200/80 dark:border-indigo-900/70 px-3.5 py-2.5 text-left flex items-center justify-between hover:border-indigo-400/60 transition cursor-pointer"
              >
                <span className="text-xs text-slate-600 dark:text-indigo-200/75">
                  Unlock upload speed test & session history log
                </span>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0 ml-2">
                  Upgrade →
                </span>
              </button>
            ) : history.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-indigo-300/60">
                Completed speed tests in this session will appear here.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0b0c1a] border border-slate-200/80 dark:border-indigo-900/70 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-slate-800 dark:text-indigo-100">
                      ↓ {item.downloadMbps.toFixed(1)} Mbps
                      {item.uploadMbps !== null
                        ? ` • ↑ ${item.uploadMbps.toFixed(1)} Mbps`
                        : ""}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-indigo-300/60">
                      {item.pingMs} ms • {item.testedAt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#14162e] border border-indigo-200 dark:border-indigo-700/60 p-6 shadow-2xl text-slate-900 dark:text-indigo-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-indigo-200/75 mt-1.5 leading-relaxed">
              Unlock upload speed testing and session speed history with Toolify
              Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-indigo-800 text-slate-700 dark:text-indigo-200 hover:bg-slate-50 dark:hover:bg-[#1c1f3f] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white cursor-pointer"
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