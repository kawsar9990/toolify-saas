"use client";

import { useRef } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  FileCheck2,
  Lock,
  RotateCcw,
  ShieldAlert,
  Upload,
} from "lucide-react";
import {
  useFileSecurityAnalyzer,
  type FileRiskLevel,
} from "./FileSecurityAnalyzerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

function RiskBadge({ level }: { level: FileRiskLevel }) {
  if (level === "low") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold bg-teal-500/15 text-teal-800 dark:text-teal-300 border border-teal-500/30">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>Low Risk</span>
      </span>
    );
  }
  if (level === "medium") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
        <AlertTriangle className="h-3.5 w-3.5" />
        <span>Medium Risk</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
      <ShieldAlert className="h-3.5 w-3.5" />
      <span>High Risk</span>
    </span>
  );
}

export default function FileSecurityAnalyzerTool({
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
    report,
    analyzing,
    errorMessage,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    analyzeFile,
    handleReset,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useFileSecurityAnalyzer({ backHref, isPro, onUpgradeClick });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-teal-50/55 dark:bg-[#051412] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
     
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b211e] text-slate-800 dark:text-teal-50 border border-teal-200/80 dark:border-teal-500/20 hover:bg-teal-50/70 dark:hover:bg-[#10302b] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b211e] text-slate-900 dark:text-teal-50 border border-teal-200/75 dark:border-teal-500/20 shadow-xl"
        >
          
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-teal-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white dark:bg-teal-500 shrink-0">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  File Security Analyzer
                </h1>
                <p className="text-xs text-slate-500 dark:text-teal-200/70 truncate">
                  Inspect file type, header bytes, risk hints & SHA-256 locally
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-teal-800/70 bg-slate-50 dark:bg-[#061513] text-slate-700 dark:text-teal-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

       
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => {
                const selected = e.target.files?.[0] ?? null;
                void analyzeFile(selected);
                e.target.value = "";
              }}
              className="hidden"
            />

            <button
              type="button"
              disabled={analyzing}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-teal-300 dark:border-teal-700/70 bg-teal-50/50 dark:bg-[#061513] hover:bg-teal-50 dark:hover:bg-[#0d2723] p-4 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <Upload className="h-5 w-5 text-teal-700 dark:text-teal-300" />
              <span className="text-xs font-bold text-teal-950 dark:text-teal-100">
                {analyzing ? "Analyzing File..." : "Choose File to Analyze"}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-teal-200/70">
                Runs locally in your browser · No file uploaded to server
              </span>
            </button>
          </div>

          
          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

       
          {report && (
            <div className="mt-4 space-y-3">
             
              <div className="rounded-2xl bg-slate-50 dark:bg-[#061513] border border-slate-200/80 dark:border-teal-900/70 p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-teal-50 truncate">
                    {report.fileName}
                  </span>
                  <RiskBadge level={report.riskLevel} />
                </div>

                <p className="text-slate-600 dark:text-teal-200/80 leading-relaxed">
                  {report.riskSummary}
                </p>

                <div className="pt-1 border-t border-slate-200/70 dark:border-teal-900/60 grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-teal-200/65 block">
                      Extension
                    </span>
                    <span className="font-mono font-bold">
                      {report.extension}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-teal-200/65 block">
                      File Size
                    </span>
                    <span className="font-mono font-bold">
                      {report.sizeLabel}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[11px] text-slate-500 dark:text-teal-200/65 block">
                      Reported MIME Type
                    </span>
                    <span className="font-mono font-bold break-all">
                      {report.mimeType}
                    </span>
                  </div>
                </div>
              </div>

             
              <div className="space-y-2">
                {report.findings.map((item) => {
                  const locked = Boolean(item.proOnly && !proActive);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-slate-50 dark:bg-[#061513] border border-slate-200/80 dark:border-teal-900/70 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-teal-50">
                          {item.label}
                        </span>
                        {locked && (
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

                      {!locked && (
                        <p className="text-xs font-mono text-slate-600 dark:text-teal-200/80 break-all leading-relaxed">
                          {item.detail}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

             
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-teal-200/65 px-1">
                <span>Analyzed: {report.analyzedAt}</span>
                <span>Local inspection only</span>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyReport()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-teal-300 dark:border-teal-700/70 bg-teal-50 dark:bg-[#061513] text-teal-950 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-[#10302b] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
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
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b211e] border border-teal-200 dark:border-teal-700/60 p-6 shadow-2xl text-slate-900 dark:text-teal-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-teal-200/75 mt-1.5 leading-relaxed">
              Unlock file header signature checks, filename warnings, SHA-256
              hash output, and one-click report copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-teal-800 text-slate-700 dark:text-teal-200 hover:bg-slate-50 dark:hover:bg-[#10302b] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 text-white cursor-pointer"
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