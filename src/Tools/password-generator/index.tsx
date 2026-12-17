"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  Crown,
  KeyRound,
  Layers,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { usePasswordGenerator } from "./PasswordGeneratorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function PasswordGeneratorTool({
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
    mode,
    length,
    maxAllowedLength,
    includeUpper,
    includeLower,
    includeDigits,
    includeSymbols,
    excludeAmbiguous,
    passwords,
    strength,
    copiedIndex,
    error,
    isPro: proActive,
    paidModalOpen,
    handleModeSelect,
    handleLengthChange,
    setIncludeUpper,
    setIncludeLower,
    setIncludeDigits,
    setIncludeSymbols,
    handleToggleAmbiguous,
    handleGenerate,
    handleCopy,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = usePasswordGenerator({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-blue-50/55 dark:bg-[#070e1a] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
       
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0d192d] text-slate-800 dark:text-blue-50 border border-blue-200/80 dark:border-blue-500/20 hover:bg-blue-50/70 dark:hover:bg-[#132440] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0d192d] text-slate-900 dark:text-blue-50 border border-blue-200/75 dark:border-blue-500/20 shadow-xl"
        >
         
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-blue-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white dark:bg-blue-500 shrink-0">
                <KeyRound className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Strong Password Generator
                </h1>
                <p className="text-xs text-slate-500 dark:text-blue-200/70 truncate">
                  Cryptographic high-entropy passwords in browser
                </p>
              </div>
            </div>

            {passwords.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-blue-800/70 bg-slate-50 dark:bg-[#060c16] text-slate-700 dark:text-blue-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleModeSelect("random")}
              className={`rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer ${
                mode === "random"
                  ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500"
                  : "bg-slate-50 dark:bg-[#060c16] text-slate-700 dark:text-blue-200 border-slate-200 dark:border-blue-900/70"
              }`}
            >
              Cryptographic Mix
            </button>

            <button
              type="button"
              onClick={() => handleModeSelect("ai-hardened")}
              className={`rounded-xl px-3 py-2 text-xs font-bold border flex items-center justify-center gap-1.5 transition cursor-pointer ${
                mode === "ai-hardened" && proActive
                  ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500"
                  : "bg-slate-50 dark:bg-[#060c16] text-slate-700 dark:text-blue-200 border-slate-200 dark:border-blue-900/70"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>AI Hardened</span>
              {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
            </button>
          </div>

         
          <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#060c16] border border-slate-200/80 dark:border-blue-900/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span>
                Length: {length} chars{" "}
                {!proActive && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-blue-300/60">
                    (Free max 20 • Pro 64)
                  </span>
                )}
              </span>
              <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{strength.label}</span>
              </span>
            </div>

            <input
              type="range"
              min={8}
              max={proActive ? 64 : 28}
              value={length}
              onChange={(e) => handleLengthChange(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />

            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-blue-950 overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-400 transition-all duration-150"
                style={{ width: `${strength.score}%` }}
              />
            </div>

            {passwords.length > 0 && (
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-blue-300/65">
                Estimated entropy: ~{strength.entropyBits} bits (max cap {maxAllowedLength} chars)
              </p>
            )}
          </div>

         
          {mode === "random" && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold">
              <label className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-[#060c16] border border-slate-200/80 dark:border-blue-900/70 px-3 py-2 cursor-pointer">
                <span>Uppercase (A-Z)</span>
                <input
                  type="checkbox"
                  checked={includeUpper}
                  onChange={(e) => setIncludeUpper(e.target.checked)}
                  className="accent-blue-600"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-[#060c16] border border-slate-200/80 dark:border-blue-900/70 px-3 py-2 cursor-pointer">
                <span>Lowercase (a-z)</span>
                <input
                  type="checkbox"
                  checked={includeLower}
                  onChange={(e) => setIncludeLower(e.target.checked)}
                  className="accent-blue-600"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-[#060c16] border border-slate-200/80 dark:border-blue-900/70 px-3 py-2 cursor-pointer">
                <span>Numbers (0-9)</span>
                <input
                  type="checkbox"
                  checked={includeDigits}
                  onChange={(e) => setIncludeDigits(e.target.checked)}
                  className="accent-blue-600"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-[#060c16] border border-slate-200/80 dark:border-blue-900/70 px-3 py-2 cursor-pointer">
                <span>Symbols (!@#$)</span>
                <input
                  type="checkbox"
                  checked={includeSymbols}
                  onChange={(e) => setIncludeSymbols(e.target.checked)}
                  className="accent-blue-600"
                />
              </label>
            </div>
          )}

         
          <button
            type="button"
            onClick={handleToggleAmbiguous}
            className="mt-2.5 w-full rounded-xl bg-slate-50 dark:bg-[#060c16] border border-slate-200/80 dark:border-blue-900/70 px-3 py-2 text-xs font-semibold flex items-center justify-between hover:border-blue-400/60 transition cursor-pointer"
          >
            <span>Exclude ambiguous chars (0, O, 1, l, I)</span>
            {proActive ? (
              <span className="text-blue-700 dark:text-blue-300 font-bold">
                {excludeAmbiguous ? "ON" : "OFF"}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                <Lock className="h-3 w-3" /> Pro
              </span>
            )}
          </button>

          {error && (
            <div className="mt-3 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

          
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleGenerate(false)}
              className="sm:col-span-2 h-11 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              <span>Generate Strong Password</span>
            </button>

            <button
              type="button"
              onClick={() => handleGenerate(true)}
              className="h-11 rounded-xl text-xs font-bold border border-blue-300 dark:border-blue-700/70 bg-blue-50 dark:bg-[#060c16] text-blue-900 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-[#132440] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Bulk x5</span>
              {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
            </button>
          </div>

          
          {passwords.length > 0 && (
            <div className="mt-4 space-y-2 max-h-[210px] overflow-y-auto pr-1">
              {passwords.map((pwd, idx) => (
                <div
                  key={`${idx}-${pwd.slice(0, 6)}`}
                  className="rounded-xl bg-blue-50/70 dark:bg-[#060c16] border border-blue-200/80 dark:border-blue-900/70 px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <code className="text-xs sm:text-sm font-mono font-bold break-all text-slate-900 dark:text-blue-100 select-all">
                    {pwd}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopy(pwd, idx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-[#0d192d] border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 hover:bg-blue-100/60 shrink-0 transition cursor-pointer"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
 
 
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0d192d] border border-blue-200 dark:border-blue-700/60 p-6 shadow-2xl text-slate-900 dark:text-blue-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-blue-200/75 mt-1.5 leading-relaxed">
              Unlock up to 64-character passwords, AI Hardened mode, ambiguous
              character filtering, and bulk x5 generation with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-blue-800 text-slate-700 dark:text-blue-200 hover:bg-slate-50 dark:hover:bg-[#132440] cursor-pointer"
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