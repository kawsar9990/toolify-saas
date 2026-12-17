"use client";

import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Copy,
  Crown,
  Lock,
  Pipette,
  RotateCcw,
} from "lucide-react";
import { useColorPicker } from "./ColorPickerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function ColorPickerTool({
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
    hex,
    hexInput,
    rgbString,
    hslString,
    whiteContrast,
    presets,
    savedSwatches,
    copiedKey,
    isPro: proActive,
    paidModalOpen,
    openUpgradePrompt,
    handlePickerChange,
    handleHexTextChange,
    handleHexBlur,
    handleCopyValue,
    handleSaveSwatch,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useColorPicker({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-rose-50/55 dark:bg-[#16080d] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
       
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#220d15] text-slate-800 dark:text-rose-50 border border-rose-200/80 dark:border-rose-500/20 hover:bg-rose-50/70 dark:hover:bg-[#2d121d] transition cursor-pointer"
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#220d15] text-slate-900 dark:text-rose-50 border border-rose-200/75 dark:border-rose-500/20 shadow-xl"
        >
         
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-rose-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-600 text-white dark:bg-rose-500 shrink-0">
                <Pipette className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Color Picker
                </h1>
                <p className="text-xs text-slate-500 dark:text-rose-200/70 truncate">
                  Pick colors and copy HEX, RGB, or HSL codes
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-rose-800/70 bg-slate-50 dark:bg-[#13060b] text-slate-700 dark:text-rose-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

         
          <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#13060b] border border-slate-200/80 dark:border-rose-900/70 p-4 flex items-center gap-4">
            <label
              className="relative h-16 w-16 rounded-2xl border border-black/15 dark:border-white/15 shadow-inner shrink-0 flex items-center justify-center cursor-pointer overflow-hidden"
              style={{ backgroundColor: hex }}
              title="Click to pick a color"
            >
              <input
                type="color"
                value={hex}
                onChange={(e) => handlePickerChange(e.target.value)}
                aria-label="Choose color"
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              />
            </label>

            <div className="flex-1 min-w-0">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-rose-300/70 block mb-1">
                HEX Code
              </label>
              <input
                type="text"
                value={hexInput}
                onChange={(e) => handleHexTextChange(e.target.value)}
                onBlur={handleHexBlur}
                maxLength={7}
                className="w-full h-9 rounded-xl bg-white dark:bg-[#220d15] border border-slate-200 dark:border-rose-800/80 px-3 text-sm font-mono font-bold uppercase focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-rose-300/70">
              Presets
            </span>
            <div className="flex items-center gap-1.5">
              {presets.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => handlePickerChange(swatch)}
                  aria-label={`Select color ${swatch}`}
                  style={{ backgroundColor: swatch }}
                  className={`h-6 w-6 rounded-lg border transition cursor-pointer ${
                    hex === swatch
                      ? "ring-2 ring-rose-500 ring-offset-2 dark:ring-offset-[#220d15]"
                      : "border-black/15"
                  }`}
                />
              ))}
            </div>
          </div>

         
          <div className="mt-4 space-y-2">
          
            <div className="rounded-xl bg-rose-50/65 dark:bg-[#13060b] border border-rose-200/80 dark:border-rose-900/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 block">
                  HEX
                </span>
                <code className="text-xs sm:text-sm font-mono font-bold">
                  {hex}
                </code>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyValue(hex, "hex", false)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 text-white transition cursor-pointer shrink-0"
              >
                {copiedKey === "hex" ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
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

           
            <div className="rounded-xl bg-slate-50 dark:bg-[#13060b] border border-slate-200/80 dark:border-rose-900/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-rose-300/70 block">
                  RGB
                </span>
                <code className="text-xs sm:text-sm font-mono font-bold">
                  {rgbString}
                </code>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyValue(rgbString, "rgb", false)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-[#220d15] border border-slate-200 dark:border-rose-800 text-slate-800 dark:text-rose-100 hover:bg-rose-50/70 transition cursor-pointer shrink-0"
              >
                {copiedKey === "rgb" ? (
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

           
            <div className="rounded-xl bg-slate-50 dark:bg-[#13060b] border border-slate-200/80 dark:border-rose-900/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-rose-300/70 block">
                  HSL
                </span>
                <code className="text-xs sm:text-sm font-mono font-bold">
                  {hslString}
                </code>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyValue(hslString, "hsl", true)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-[#220d15] border border-slate-200 dark:border-rose-800 text-slate-800 dark:text-rose-100 hover:bg-rose-50/70 transition cursor-pointer shrink-0"
              >
                {copiedKey === "hsl" ? (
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
            </div>
          </div>

        
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-rose-900/60 flex items-center justify-between gap-2 text-xs">
            <div className="text-slate-600 dark:text-rose-200/75">
              <span>White text contrast: </span>
              {proActive ? (
                <strong className="text-slate-900 dark:text-rose-100">
                  {whiteContrast}
                </strong>
              ) : (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  Pro
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveSwatch}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 text-white transition cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>Save Swatch</span>
              {!proActive && <Lock className="h-3 w-3" />}
            </button>
          </div>

          {proActive && savedSwatches.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {savedSwatches.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handlePickerChange(s)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-mono bg-slate-50 dark:bg-[#13060b] border border-slate-200 dark:border-rose-900/70 cursor-pointer"
                >
                  <span
                    className="h-3 w-3 rounded-xs border border-black/20"
                    style={{ backgroundColor: s }}
                  />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

   
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#220d15] border border-rose-200 dark:border-rose-700/60 p-6 shadow-2xl text-slate-900 dark:text-rose-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-rose-200/75 mt-1.5 leading-relaxed">
              Unlock HSL copy, contrast ratio checks, and saved color swatches
              with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-rose-800 text-slate-700 dark:text-rose-200 hover:bg-slate-50 dark:hover:bg-[#2d121d] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 text-white cursor-pointer"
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