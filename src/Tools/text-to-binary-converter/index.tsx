"use client";

import {
  ArrowLeft,
  Binary,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  BinaryMode,
  BinarySeparator,
  BitWidthOption,
  useTextToBinaryConverter,
} from "./TextToBinaryConverterLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const SEPARATOR_OPTIONS: Array<{ id: BinarySeparator; label: string }> = [
  { id: "space", label: "Space" },
  { id: "newline", label: "Newline" },
  { id: "none", label: "None" },
];

const BIT_WIDTH_OPTIONS: BitWidthOption[] = [8, 16];

export default function TextToBinaryConverterTool({
  backHref = "/category/device-tools",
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
    sourceText,
    setSourceText,
    output,
    error,
    bitCount,
    separator,
    bitWidth,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleModeChange,
    handleSeparatorChange,
    handleBitWidthChange,
    handleCopyOutput,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useTextToBinaryConverter({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-sky-50/75 dark:bg-[#05121d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0b2133] text-slate-800 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 hover:bg-sky-50 dark:hover:bg-[#11314d] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/25">
              <Crown className="h-3.5 w-3.5 text-sky-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300 bg-sky-500/15 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/30 hover:bg-sky-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-sky-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0b2133] text-slate-900 dark:text-sky-50 border border-sky-200/80 dark:border-sky-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-sky-100 dark:border-sky-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950 shrink-0">
                <Binary className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Text to Binary Converter
                </h1>
                <p className="text-xs text-slate-500 dark:text-sky-200/70 truncate">
                  Convert text to binary bits and decode binary back to text
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-sky-200/80 dark:border-sky-800/70 bg-sky-50/60 dark:bg-[#071724] text-slate-700 dark:text-sky-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-sky-50/70 dark:bg-[#071724] p-1 border border-sky-200/80 dark:border-sky-800/70">
            {(["encode", "decode"] as BinaryMode[]).map((m) => {
              const active = mode === m;
              const locked = !proActive && m === "decode";
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleModeChange(m)}
                  className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    active
                      ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950 shadow-xs"
                      : "text-slate-700 dark:text-sky-200 hover:bg-sky-100/70 dark:hover:bg-[#11314d]"
                  }`}
                >
                  <span>
                    {m === "encode" ? "Text to Binary" : "Binary to Text"}
                  </span>
                  {locked && <Lock className="h-3 w-3 text-sky-500" />}
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-2xl bg-sky-50/65 dark:bg-[#071724] border border-sky-200/75 dark:border-sky-800/70 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-sky-200">
                Separator & Bit Width
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Options (Pro)</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-white dark:bg-[#0b2133] p-0.5 border border-sky-200/80 dark:border-sky-800/70">
                {SEPARATOR_OPTIONS.map((sep) => {
                  const active = separator === sep.id;
                  const locked = !proActive && sep.id !== "space";
                  return (
                    <button
                      key={sep.id}
                      type="button"
                      onClick={() => handleSeparatorChange(sep.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                        active
                          ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950"
                          : "text-slate-700 dark:text-sky-200"
                      }`}
                    >
                      <span>{sep.label}</span>
                      {locked && (
                        <Lock className="h-2.5 w-2.5 text-sky-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex rounded-xl bg-white dark:bg-[#0b2133] p-0.5 border border-sky-200/80 dark:border-sky-800/70">
                {BIT_WIDTH_OPTIONS.map((bw) => {
                  const active = bitWidth === bw;
                  const locked = !proActive && bw !== 8;
                  return (
                    <button
                      key={bw}
                      type="button"
                      onClick={() => handleBitWidthChange(bw)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                        active
                          ? "bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950"
                          : "text-slate-700 dark:text-sky-200"
                      }`}
                    >
                      <span>{bw}-bit</span>
                      {locked && (
                        <Lock className="h-2.5 w-2.5 text-sky-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-200/80 mb-1.5">
              {mode === "encode" ? "Text Input" : "Binary Input"}
            </label>
            <textarea
              rows={4}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder={
                mode === "encode"
                  ? "Type or paste text..."
                  : "Paste binary bits (e.g. 01001000 01101001)..."
              }
              aria-label="Source input"
              className="w-full rounded-2xl bg-sky-50/60 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-3 text-xs font-mono leading-relaxed text-slate-900 dark:text-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500/40 resize-none"
            />
          </div>

          <div className="mt-3 rounded-2xl bg-sky-50/80 dark:bg-[#071724] border border-sky-200/80 dark:border-sky-800/70 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-sky-900 dark:text-sky-200">
                {mode === "encode" ? "Binary Output" : "Decoded Text"}
              </span>
              <span className="text-[11px] font-mono font-bold text-sky-700 dark:text-sky-300">
                {bitCount} bits
              </span>
            </div>

            {error ? (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            ) : (
              <div className="max-h-36 overflow-y-auto rounded-xl bg-white dark:bg-[#0b2133] border border-sky-200/80 dark:border-sky-800/70 p-3 font-mono text-xs leading-relaxed text-sky-800 dark:text-sky-200 break-all whitespace-pre-wrap">
                {output || "Output will appear here..."}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!output || Boolean(error)}
            onClick={() => void handleCopyOutput()}
            className="mt-4 h-10 w-full rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-950" />
                <span>Copied Output</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy {mode === "encode" ? "Binary" : "Text"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0b2133] border border-sky-200 dark:border-sky-700/60 p-6 shadow-2xl text-slate-900 dark:text-sky-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-sky-200/75 mt-1.5 leading-relaxed">
              Unlock Binary-to-Text decoding, custom separators, and 16-bit
              width with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-sky-200 dark:border-sky-800 text-slate-700 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-[#11314d] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 cursor-pointer"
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