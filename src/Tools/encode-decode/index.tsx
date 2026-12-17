"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  Binary,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
} from "lucide-react";
import { FORMAT_OPTIONS, useEncodeDecode } from "./EncodeDecodeLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function EncodeDecodeTool({
  backHref = "/category/daily-tools",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    inputText,
    setInputText,
    selectedFormat,
    handleSelectFormat,
    mode,
    setMode,
    handleSwapWithOutput,
    outputText,
    errorMessage,
    copied,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handleCopyOutput,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useEncodeDecode({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-amber-50/55 dark:bg-[#140e05] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#241908] text-slate-800 dark:text-amber-50 border border-amber-200/80 dark:border-amber-500/20 hover:bg-amber-50/70 dark:hover:bg-[#33240c] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#241908] text-slate-900 dark:text-amber-50 border border-amber-200/75 dark:border-amber-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-amber-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-600 text-white dark:bg-amber-500 shrink-0">
                <Binary className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Encode & Decode
                </h1>
                <p className="text-xs text-slate-500 dark:text-amber-200/70 truncate">
                  Encode and decode Base64, URL, Hex, and HTML text
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-amber-800/70 bg-slate-50 dark:bg-[#171005] text-slate-700 dark:text-amber-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("encode")}
              className={`h-9 rounded-xl text-xs font-bold border transition cursor-pointer ${
                mode === "encode"
                  ? "bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:border-amber-500"
                  : "bg-slate-50 dark:bg-[#171005] text-slate-700 dark:text-amber-200 border-slate-200 dark:border-amber-800/70"
              }`}
            >
              Encode
            </button>
            <button
              type="button"
              onClick={() => setMode("decode")}
              className={`h-9 rounded-xl text-xs font-bold border transition cursor-pointer ${
                mode === "decode"
                  ? "bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:border-amber-500"
                  : "bg-slate-50 dark:bg-[#171005] text-slate-700 dark:text-amber-200 border-slate-200 dark:border-amber-800/70"
              }`}
            >
              Decode
            </button>
          </div>

          <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#171005] border border-slate-200/80 dark:border-amber-900/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-amber-200">
                Format
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Hex & HTML in Pro</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {FORMAT_OPTIONS.map((option) => {
                const locked = Boolean(option.isProOnly && !proActive);
                const active = selectedFormat === option.id && !locked;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectFormat(option)}
                    className={`h-9 rounded-xl px-3 text-xs font-bold border inline-flex items-center justify-between gap-2 transition cursor-pointer ${
                      active
                        ? "bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:border-amber-500"
                        : "bg-white dark:bg-[#241908] text-slate-700 dark:text-amber-200 border-slate-200 dark:border-amber-800/70 hover:bg-amber-50/70 dark:hover:bg-[#33240c]"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {locked && (
                      <Lock className="h-3 w-3 opacity-80 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3">
            <label
              htmlFor="encode-decode-input"
              className="block text-xs font-bold text-slate-700 dark:text-amber-200 mb-1.5"
            >
              {mode === "encode" ? "Plain Text to Encode" : "Encoded Text to Decode"}
            </label>
            <textarea
              id="encode-decode-input"
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                mode === "encode"
                  ? "Type or paste text to encode..."
                  : "Paste encoded string to decode..."
              }
              className="w-full rounded-2xl bg-slate-50 dark:bg-[#171005] border border-slate-200 dark:border-amber-800/80 p-3.5 text-xs font-mono text-slate-900 dark:text-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-y"
            />
          </div>

          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          {outputText && (
            <div className="mt-4 space-y-2.5">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#171005] border border-slate-200/80 dark:border-amber-900/70 p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    {mode === "encode" ? "Encoded Output" : "Decoded Output"}
                  </span>
                  <button
                    type="button"
                    onClick={handleSwapWithOutput}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-amber-200/80 hover:text-amber-700 dark:hover:text-amber-300 cursor-pointer"
                  >
                    <ArrowLeftRight className="h-3 w-3" />
                    <span>Use as Input</span>
                  </button>
                </div>
                <p className="text-xs font-mono leading-relaxed text-slate-900 dark:text-amber-50 whitespace-pre-wrap break-all">
                  {outputText}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyOutput()}
                className="w-full h-11 rounded-2xl bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied Output</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Output</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#241908] border border-amber-200 dark:border-amber-700/60 p-6 shadow-2xl text-slate-900 dark:text-amber-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-amber-200/75 mt-1.5 leading-relaxed">
              Unlock Hex and HTML Entities encoding and decoding with Toolify
              Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-amber-800 text-slate-700 dark:text-amber-200 hover:bg-slate-50 dark:hover:bg-[#33240c] cursor-pointer"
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