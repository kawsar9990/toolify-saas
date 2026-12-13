"use client";

import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  Barcode,
  Check,
  ChevronDown,
  Download,
  Lock,
  Crown,
  X,
} from "lucide-react";
import { useBarcodeGenerator } from "./BarcodeLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import ToolAdModal from "@/components/Ads/ToolAdModal";
import { useDownloadWithAd } from "@/hook/useDownloadWithAd";


export default function BarcodeTool({
  backHref = "/categories/device-tools",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    inputText,
    activeValue,
    freeBarcodeUrl,
    isDownloadMenuOpen,
    isDownloading,
    isImageLoading,
    isPro,
    errorMessage,
    handleBackClick,
    handleInputChange,
    handleKeyDown,
    handleClear,
    generateBarcode,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    setIsImageLoading,
    downloadFreeBarcode,
    downloadProBarcode,
  } = useBarcodeGenerator({ backHref, isPro: propIsPro });

  const {
  isAdOpen,
  triggerDownloadWithAd,
  handleAdComplete,
  handleAdClose,
} = useDownloadWithAd(isPro);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDownloadMenuOpen(false);
      }
    };
    if (isDownloadMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isDownloadMenuOpen, setIsDownloadMenuOpen]);

  const neumorphicBtn =
    "cursor-pointer rounded-2xl font-medium transition-all duration-150 select-none active:scale-[0.98] " +
    "bg-[#eef2f6] text-slate-800 " +
    "shadow-[4px_4px_10px_rgba(15,23,42,0.08),-4px_-4px_10px_rgba(255,255,255,0.9)] " +
    "hover:bg-[#e5ebf2] " +
    "dark:bg-[#2b343e] dark:text-slate-100 " +
    "dark:shadow-[4px_4px_10px_rgba(0,0,0,0.35),-3px_-3px_8px_rgba(255,255,255,0.04)] " +
    "dark:hover:bg-[#313b47]";

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-gradient-to-br from-sky-100 via-slate-100 to-indigo-100 dark:from-[#0f172a] dark:via-[#111827] dark:to-[#1e293b] flex flex-col sm:items-center sm:justify-center sm:py-6 sm:px-6">
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:w-full sm:max-w-[420px]">
        <div className="flex w-full px-5 pt-4 sm:px-0 sm:pt-0 mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium bg-white/85 text-slate-800 hover:bg-white shadow-sm border border-slate-200/80 dark:bg-slate-800/85 dark:text-slate-100 dark:hover:bg-slate-800 dark:border-slate-700/80 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-6 bg-[#f4f7fa] text-slate-900 sm:shadow-2xl dark:bg-[#27303a] dark:text-white dark:sm:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/15 text-[#0d9488] dark:text-[#2dd4bf]">
                <Barcode className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Barcode Generator
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Type text or SKU &amp; press Enter
                </p>
              </div>
            </div>

            <div className="relative mb-2">
              <input
                type="text"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Enter text, code, or number..."
                aria-label="Barcode text input"
                className="w-full h-14 pl-4 pr-24 rounded-2xl text-base font-medium outline-none transition-all
                  bg-[#eef2f6] text-slate-900 placeholder:text-slate-400
                  shadow-[inset_3px_3px_7px_rgba(15,23,42,0.08),inset_-3px_-3px_7px_rgba(255,255,255,0.9)]
                  focus:ring-2 focus:ring-teal-500/50
                  dark:bg-[#1f2730] dark:text-slate-100 dark:placeholder:text-slate-500
                  dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.45),inset_-2px_-2px_6px_rgba(255,255,255,0.03)]"
              />

              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {inputText && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear input"
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => generateBarcode(inputText)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#0d9488] text-white hover:bg-[#0f766e] dark:bg-[#14b8a6] dark:text-slate-950 dark:hover:bg-[#2dd4bf] transition cursor-pointer"
                >
                  Enter
                </button>
              </div>
            </div>

            {errorMessage && (
              <p className="text-xs font-medium text-rose-500 dark:text-rose-400 mt-1.5 px-1">
                {errorMessage}
              </p>
            )}

            <div
              onContextMenu={(e) => e.preventDefault()}
              className="mt-5 mb-6 flex flex-col items-center justify-center min-h-[210px] rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700/60 bg-white dark:bg-[#1f2730] shadow-inner relative overflow-hidden select-none"
            >
              {activeValue && freeBarcodeUrl ? (
                <div className="flex flex-col items-center justify-center w-full animate-in fade-in duration-200">
                  <div className="relative bg-white p-4 rounded-xl shadow-sm border border-slate-100 max-w-full flex items-center justify-center">
                    <img
                      src={freeBarcodeUrl}
                      alt={`Barcode for ${activeValue}`}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      onLoad={() => setIsImageLoading(false)}
                      onError={() => {
                        setIsImageLoading(false);
                      }}
                      className={`max-h-[135px] w-auto object-contain select-none pointer-events-none transition-opacity duration-200 ${
                        isImageLoading ? "opacity-40" : "opacity-100"
                      }`}
                    />
                  </div>
                  <span className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                    {isImageLoading ? "Generating barcode..." : "Ready to download"}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center text-slate-400 dark:text-slate-500 py-6">
                  <Barcode className="h-12 w-12 mb-2.5 opacity-40" />
                  <p className="text-sm font-medium">No barcode generated yet</p>
                  <p className="text-xs mt-1 opacity-80">
                    Type anything above and press <kbd className="font-semibold">Enter</kbd>
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              disabled={!activeValue}
              onClick={toggleDownloadMenu}
              className={`w-full h-14 px-5 flex items-center justify-center gap-2.5 text-base font-semibold ${neumorphicBtn} ${
                activeValue
                  ? "text-[#0d9488] dark:text-[#2dd4bf]"
                  : "opacity-50 cursor-not-allowed"
              }`}
            >
              <Download className="h-5 w-5" />
              <span>{isDownloading ? "Downloading..." : "Download Barcode"}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isDownloadMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDownloadMenuOpen && activeValue && (
              <div className="mt-3 rounded-2xl p-2 bg-white dark:bg-[#1f2730] border border-slate-200/90 dark:border-slate-700/80 shadow-xl space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
         
                <button
                  type="button"
                  onClick={() => triggerDownloadWithAd(downloadFreeBarcode)}
                  disabled={isDownloading}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left bg-teal-50/80 hover:bg-teal-100/80 dark:bg-teal-500/10 dark:hover:bg-teal-500/20 text-slate-800 dark:text-slate-100 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0d9488] text-white dark:bg-[#2dd4bf] dark:text-slate-950">
                      <Check className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        Standard PNG
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Web &amp; screen ready
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-teal-600/15 text-teal-700 dark:text-teal-300">
                    Free
                  </span>
                </button>

       
                <button
                  type="button"
                  onClick={downloadProBarcode}
                  disabled={isDownloading}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition cursor-pointer ${
                    isPro
                      ? "bg-indigo-50/90 hover:bg-indigo-100/90 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 text-slate-800 dark:text-slate-100"
                      : "bg-slate-100/80 hover:bg-slate-200/70 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        isPro
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <Crown className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold flex items-center gap-1.5">
                        <span>Ultra HD Print</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isPro
                          ? "10x High-DPI print ready"
                          : "Upgrade to Pro to unlock HD print"}
                      </div>
                    </div>
                  </div>

                  {isPro ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-indigo-600/15 text-indigo-700 dark:text-indigo-300">
                      Pro HD
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Lock className="h-3 w-3" />
                      Pro
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
            <ToolAdModal
              open={isAdOpen}
              isPro={isPro}
              title="Preparing Free Download"
              subtitle="Skip ads anytime with Pro."
              actionLabel="Download Now"
              countdownSeconds={5}
              onClose={handleAdClose}
              onComplete={handleAdComplete}
            />
    </div>
  );
}