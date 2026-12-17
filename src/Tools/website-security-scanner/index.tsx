"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Info,
  Lock,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";
import {
  useWebsiteSecurityScanner,
  type SecurityCheckStatus,
} from "./WebsiteSecurityScannerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

function StatusBadge({ status }: { status: SecurityCheckStatus }) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
        <CheckCircle2 className="h-3 w-3" />
        <span>Pass</span>
      </span>
    );
  }
  if (status === "warn") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0">
        <AlertTriangle className="h-3 w-3" />
        <span>Check</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold bg-slate-200/80 dark:bg-emerald-950/70 text-slate-700 dark:text-emerald-200 shrink-0">
      <Info className="h-3 w-3" />
      <span>Note</span>
    </span>
  );
}

export default function WebsiteSecurityScannerTool({
  backHref = "/categories/security-utilities",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    urlInput,
    setUrlInput,
    errorMessage,
    report,
    scanning,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    runSecurityScan,
    handleReset,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useWebsiteSecurityScanner({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-emerald-50/55 dark:bg-[#05140e] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">

        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b2219] text-slate-800 dark:text-emerald-50 border border-emerald-200/80 dark:border-emerald-500/20 hover:bg-emerald-50/70 dark:hover:bg-[#103225] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b2219] text-slate-900 dark:text-emerald-50 border border-emerald-200/75 dark:border-emerald-500/20 shadow-xl"
        >
       
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-emerald-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-emerald-500 shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Website Security Scanner
                </h1>
                <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
                  Inspect HTTPS, reachability, URL safety & security notes
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#06150f] text-slate-700 dark:text-emerald-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

      
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSecurityScan();
            }}
            className="mt-4 space-y-2.5"
          >
            <label
              htmlFor="security-scanner-url"
              className="block text-xs font-bold text-slate-700 dark:text-emerald-200"
            >
              Target Website URL or Domain
            </label>
            <div className="flex gap-2">
              <input
                id="security-scanner-url"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com or example.com"
                className="flex-1 h-11 rounded-xl bg-slate-50 dark:bg-[#06150f] border border-slate-200 dark:border-emerald-800/80 px-3.5 text-sm font-mono text-slate-900 dark:text-emerald-50 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={scanning}
                className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 disabled:opacity-60"
              >
                <ScanSearch className="h-4 w-4" />
                <span>{scanning ? "Scanning..." : "Scan"}</span>
              </button>
            </div>
          </form>

          
          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

       
          {report && (
            <div className="mt-4 space-y-3">
              
              <div className="rounded-2xl bg-slate-50 dark:bg-[#06150f] border border-slate-200/80 dark:border-emerald-900/70 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500 dark:text-emerald-200/70">
                    Target Host
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-emerald-50 break-all">
                    {report.hostname}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500 dark:text-emerald-200/70">
                    Protocol
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {report.protocol}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500 dark:text-emerald-200/70">
                    Reachability
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-emerald-50">
                    {report.reachabilityText}
                    {report.latencyMs !== null ? ` (${report.latencyMs} ms)` : ""}
                  </span>
                </div>
              </div>

             
              <div className="space-y-2">
                {report.checks.map((item) => {
                  const locked = Boolean(item.proOnly && !proActive);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-slate-50 dark:bg-[#06150f] border border-slate-200/80 dark:border-emerald-900/70 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-emerald-50">
                          {item.title}
                        </span>
                        {locked ? (
                          <button
                            type="button"
                            onClick={openUpgradePrompt}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                          >
                            <Lock className="h-3 w-3" />
                            <span>Unlock in Pro</span>
                          </button>
                        ) : (
                          <StatusBadge status={item.status} />
                        )}
                      </div>

                      {!locked && (
                        <p className="text-xs text-slate-600 dark:text-emerald-200/80 leading-relaxed [overflow-wrap:anywhere]">
                          {item.detail}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

        
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-emerald-200/65 px-1">
                <span>Scanned: {report.scannedAt}</span>
                <span>Browser-side check only</span>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyReport()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-[#06150f] text-emerald-950 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-[#103225] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Security Report</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Security Report</span>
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
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b2219] border border-emerald-200 dark:border-emerald-700/60 p-6 shadow-2xl text-slate-900 dark:text-emerald-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-emerald-200/75 mt-1.5 leading-relaxed">
              Unlock extended URL/host checks, port & header notes, and
              one-click security report copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[#103225] cursor-pointer"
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