"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Copy,
  Crown,
  Languages,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  SOURCE_LANGUAGES,
  TARGET_LANGUAGES,
  useLanguageTranslator,
} from "./LanguageTranslatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function LanguageTranslatorTool({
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
    sourceText,
    handleTextChange,
    translatedText,
    sourceLang,
    setSourceLang,
    targetLang,
    setTargetLang,
    handleSwapLanguages,
    handleTranslate,
    loading,
    errorMessage,
    copied,
    maxChars,
    isPro: proActive,
    isSourceRtl,
    isTargetRtl,
    paidModalOpen,
    openUpgradePrompt,
    handleCopyOutput,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useLanguageTranslator({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-teal-50/55 dark:bg-[#041413] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0a2220] text-slate-800 dark:text-teal-50 border border-teal-200/80 dark:border-teal-500/20 hover:bg-teal-50/70 dark:hover:bg-[#103330] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0a2220] text-slate-900 dark:text-teal-50 border border-teal-200/75 dark:border-teal-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-teal-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white dark:bg-teal-500 shrink-0">
                <Languages className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Language Translator
                </h1>
                <p className="text-xs text-slate-500 dark:text-teal-200/70 truncate">
                  English, Bangla, Arabic, Hindi & Tamil translation
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-teal-800/70 bg-slate-50 dark:bg-[#061716] text-slate-700 dark:text-teal-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <select
              aria-label="Source Language"
              value={sourceLang}
              onChange={(e) =>
                setSourceLang(e.target.value as typeof sourceLang)
              }
              className="h-10 rounded-xl cursor-pointer bg-slate-50 dark:bg-[#061716] border border-slate-200 dark:border-teal-800/80 px-2.5 text-xs font-semibold text-slate-900 dark:text-teal-50"
            >
              {SOURCE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label} ({lang.nativeLabel})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwapLanguages}
              aria-label="Swap Languages"
              className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-[#061716] border border-teal-200 dark:border-teal-800/80 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-[#103330] inline-flex items-center justify-center transition cursor-pointer"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <select
              aria-label="Target Language"
              value={targetLang}
              onChange={(e) =>
                setTargetLang(e.target.value as typeof targetLang)
              }
              className="h-10 rounded-xl cursor-pointer bg-slate-50 dark:bg-[#061716] border border-slate-200 dark:border-teal-800/80 px-2.5 text-xs font-semibold text-slate-900 dark:text-teal-50"
            >
              {TARGET_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label} ({lang.nativeLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <label
                htmlFor="translator-source-input"
                className="font-bold text-slate-700 dark:text-teal-200"
              >
                Input Text
              </label>
              <button
                type="button"
                onClick={openUpgradePrompt}
                className="font-mono text-[11px] text-slate-500 dark:text-teal-200/70 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>
                  {sourceText.length}/{maxChars}
                </span>
                {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
              </button>
            </div>

            <textarea
              id="translator-source-input"
              rows={4}
              dir={isSourceRtl ? "rtl" : "ltr"}
              value={sourceText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Type or paste text in English, Bangla, Arabic, Hindi, or Tamil..."
              className="w-full rounded-2xl bg-slate-50 dark:bg-[#061716] border border-slate-200 dark:border-teal-800/80 p-3 text-xs text-slate-900 dark:text-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-500/50 resize-y"
            />
          </div>

          {errorMessage && (
            <div className="mt-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleTranslate()}
            className="mt-3 w-full h-11 rounded-2xl bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <Languages className="h-4 w-4" />
            <span>{loading ? "Translating..." : "Translate Text"}</span>
          </button>

          {translatedText && (
            <div className="mt-4 space-y-2.5">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#061716] border border-slate-200/80 dark:border-teal-900/70 p-3.5">
                <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300 block mb-1">
                  Translated Output
                </span>
                <p
                  dir={isTargetRtl ? "rtl" : "ltr"}
                  className="text-xs leading-relaxed text-slate-900 dark:text-teal-50 whitespace-pre-wrap"
                >
                  {translatedText}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyOutput()}
                className="w-full h-10 rounded-xl text-xs font-bold border border-teal-300 dark:border-teal-700/70 bg-teal-50 dark:bg-[#061716] text-teal-950 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-[#103330] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Translation</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Translation</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0a2220] border border-teal-200 dark:border-teal-700/60 p-6 shadow-2xl text-slate-900 dark:text-teal-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-teal-200/75 mt-1.5 leading-relaxed">
              Translate longer passages up to 3,000 characters across English,
              Bangla, Arabic, Hindi, and Tamil with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-teal-800 text-slate-700 dark:text-teal-200 hover:bg-slate-50 dark:hover:bg-[#103330] cursor-pointer"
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