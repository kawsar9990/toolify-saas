"use client";

import {
  AlertTriangle,
  ArrowLeft,
  BookmarkPlus,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  History,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { usePasswordStrength } from "./PasswordStrengthLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PasswordStrengthTool({
  backHref = "/categories/device-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    password,
    setPassword,
    reveal,
    setReveal,
    report,
    history,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleSaveToHistory,
    handleClearHistory,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = usePasswordStrength({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-teal-50/55 dark:bg-[#061414] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0c1f1f] text-slate-800 dark:text-teal-50 border border-teal-200/80 dark:border-teal-500/20 hover:bg-teal-50/70 dark:hover:bg-[#122d2d] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0c1f1f] text-slate-900 dark:text-teal-50 border border-teal-200/75 dark:border-teal-500/20 shadow-xl"
        >
       
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-teal-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white dark:bg-teal-500 shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Password Strength Checker
                </h1>
                <p className="text-xs text-slate-500 dark:text-teal-200/70 truncate">
                  Local entropy & pattern audit without leaving your device
                </p>
              </div>
            </div>

            {password && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-teal-800/70 bg-slate-50 dark:bg-[#061111] text-slate-700 dark:text-teal-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

      
          <div className="mt-4">
            <label className="text-xs font-bold text-slate-700 dark:text-teal-200 block mb-1.5">
              Enter or paste a password to test
            </label>
            <div className="relative flex items-center">
              <input
                type={reveal ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Type a password..."
                autoComplete="off"
                className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#061111] border border-slate-200 dark:border-teal-800/80 pl-3.5 pr-11 text-sm font-mono text-slate-900 dark:text-teal-50 focus:outline-none focus:border-teal-500"
              />
              <button
                type="button"
                onClick={() => setReveal((v) => !v)}
                aria-label={reveal ? "Hide password" : "Show password"}
                className="absolute right-2.5 p-1.5 rounded-lg text-slate-500 dark:text-teal-300 hover:bg-slate-200/60 dark:hover:bg-teal-900/50 cursor-pointer"
              >
                {reveal ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          
          <div className="mt-4 rounded-2xl bg-teal-50/70 dark:bg-[#061111] border border-teal-200/80 dark:border-teal-900/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                Rating: {report.rating}
              </span>
              <span className="text-xs font-bold text-slate-700 dark:text-teal-200">
                {report.entropyBits} bits ({password.length} chars)
              </span>
            </div>

            <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-teal-950 overflow-hidden">
              <div
                className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-150"
                style={{ width: `${report.score}%` }}
              />
            </div>

          
            <div className="mt-3 pt-2.5 border-t border-teal-200/60 dark:border-teal-900/60 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-teal-200/75 font-medium">
                Estimated Crack Time
              </span>
              {proActive ? (
                <span className="font-bold text-teal-800 dark:text-teal-300">
                  {report.crackTimeLabel}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3 text-amber-500" />
                  <span>Unlock in Pro</span>
                </button>
              )}
            </div>
          </div>


          <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs font-medium">
            <div className="rounded-xl bg-slate-50 dark:bg-[#061111] border border-slate-200/80 dark:border-teal-900/70 px-3 py-2 flex items-center gap-2">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  report.hasUpper && report.hasLower
                    ? "text-teal-600 dark:text-teal-400"
                    : "text-slate-400"
                }`}
              />
              <span>Mixed Case (A–z)</span>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#061111] border border-slate-200/80 dark:border-teal-900/70 px-3 py-2 flex items-center gap-2">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  report.hasDigit
                    ? "text-teal-600 dark:text-teal-400"
                    : "text-slate-400"
                }`}
              />
              <span>Numbers (0–9)</span>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#061111] border border-slate-200/80 dark:border-teal-900/70 px-3 py-2 flex items-center gap-2">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  report.hasSymbol
                    ? "text-teal-600 dark:text-teal-400"
                    : "text-slate-400"
                }`}
              />
              <span>Symbols (!@#$)</span>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#061111] border border-slate-200/80 dark:border-teal-900/70 px-3 py-2 flex items-center gap-2">
              <AlertTriangle
                className={`h-4 w-4 shrink-0 ${
                  report.hasCommonWord ||
                  report.hasSequentialPattern ||
                  report.hasRepeatedChars
                    ? "text-amber-500"
                    : "text-teal-600 dark:text-teal-400"
                }`}
              />
              <span>
                {report.hasCommonWord ||
                report.hasSequentialPattern ||
                report.hasRepeatedChars
                  ? "Pattern Risk Found"
                  : "No Obvious Pattern"}
              </span>
            </div>
          </div>

   
          {password && report.suggestions.length > 0 && (
            <div className="mt-3.5 rounded-2xl bg-slate-50 dark:bg-[#061111] border border-slate-200/80 dark:border-teal-900/70 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 dark:text-teal-200">
                  Improvement Tips
                </span>
                {!proActive && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <Lock className="h-2.5 w-2.5" /> Pro Audit
                  </span>
                )}
              </div>

              {proActive ? (
                <ul className="space-y-1 text-xs text-slate-600 dark:text-teal-200/80 list-disc pl-4">
                  {report.suggestions.slice(0, 3).map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              ) : (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="w-full text-left text-xs text-slate-600 dark:text-teal-200/75 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
                >
                  {report.suggestions[0]} —{" "}
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    Unlock full Pro checklist →
                  </span>
                </button>
              )}
            </div>
          )}

       
          <button
            type="button"
            onClick={handleSaveToHistory}
            disabled={!password}
            className="mt-4 w-full h-11 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white disabled:opacity-50 inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>Save Masked Check to History</span>
            {!proActive && <Lock className="h-3.5 w-3.5" />}
          </button>

       
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-teal-900/60">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-teal-200">
                <History className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>Session Audit Log</span>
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
              <p className="mt-1.5 text-xs text-slate-500 dark:text-teal-300/65">
                Upgrade to Pro to log masked checks in this session.
              </p>
            ) : history.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-teal-300/65">
                Saved masked audits will appear here.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5 max-h-[130px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#061111] border border-slate-200/80 dark:border-teal-900/70 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <span className="font-mono font-bold">
                      {item.maskedValue} • {item.rating}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-teal-300/65">
                      {item.entropyBits}b • {item.checkedAt}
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
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0c1f1f] border border-teal-200 dark:border-teal-700/60 p-6 shadow-2xl text-slate-900 dark:text-teal-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-teal-200/75 mt-1.5 leading-relaxed">
              Unlock crack-time estimation, full hardening advice, and masked
              session audit logs with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-teal-800 text-slate-700 dark:text-teal-200 hover:bg-slate-50 dark:hover:bg-[#122d2d] cursor-pointer"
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