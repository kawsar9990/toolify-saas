"use client";

import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  ChevronDown,
  Download,
  Lock,
  QrCode,
  Sparkles,
  X,
} from "lucide-react";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import { useQrCodeGenerator } from "./useQrCodeGenerator";
import ToolAdModal from "@/components/Ads/ToolAdModal";
import { useDownloadWithAd } from "@/hook/useDownloadWithAd";


export default function QrCodeGeneratorTool({
  backHref = "/categories/qr-scanner",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    inputText,
    activeValue,
    freeQrUrl,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    errorMessage,
    handleBackClick,
    handleInputChange,
    handleKeyDown,
    handleClear,
    generateQr,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeQr,
    downloadProQr,
  } = useQrCodeGenerator({ backHref, isPro: propIsPro });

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

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-emerald-50 via-slate-50 to-teal-100 dark:from-[#0b1320] dark:via-[#0f172a] dark:to-[#132238] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white/85 text-slate-800 hover:bg-white shadow-sm border border-slate-200/80 dark:bg-slate-900/85 dark:text-slate-100 dark:hover:bg-slate-900 dark:border-slate-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

        <div className="w-full rounded-3xl p-5 sm:p-6 bg-white/95 text-slate-900 shadow-xl border border-slate-200/80 dark:bg-slate-900/95 dark:text-slate-100 dark:border-slate-800 dark:shadow-[0_24px_60px_rgba(0,0,0,0.5)] space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <QrCode className="h-6 w-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                QR Code Generator
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Type text or link and press Enter to generate
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="qr-text-input"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Text or URL
            </label>

            <div className="relative flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="qr-text-input"
                  type="text"
                  autoFocus
                  value={inputText}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter text or URL, then press Enter..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:bg-slate-950"
                />
                {inputText && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear input"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => generateQr(inputText)}
                className="shrink-0 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 px-4 py-3 text-sm font-semibold text-white shadow-sm transition cursor-pointer"
              >
                Generate
              </button>
            </div>

            {errorMessage && (
              <p className="text-xs font-medium text-rose-500 dark:text-rose-400">
                {errorMessage}
              </p>
            )}
          </div>

          <div
            onContextMenu={(e) => e.preventDefault()}
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 min-h-[240px] p-5 select-none"
          >
            {freeQrUrl ? (
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-2xl bg-white p-3.5 shadow-sm border border-slate-200/80">
                  <img
                    src={freeQrUrl}
                    alt={`QR Code for ${activeValue}`}
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="h-44 w-44 object-contain select-none pointer-events-none"
                  />
                </div>
                <p className="max-w-[260px] truncate text-xs text-slate-500 dark:text-slate-400">
                  {activeValue}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center gap-2 text-slate-400 dark:text-slate-500">
                <QrCode className="h-11 w-11 stroke-[1.5]" />
                <p className="text-xs sm:text-sm">
                  Your QR code will appear here after pressing Enter
                </p>
              </div>
            )}
          </div>

          <div className="relative space-y-2.5" ref={dropdownRef}>
            <button
              type="button"
              disabled={!freeQrUrl || isDownloading}
              onClick={toggleDownloadMenu}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none dark:bg-emerald-600 dark:hover:bg-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{isDownloading ? "Downloading..." : "Download"}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isDownloadMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDownloadMenuOpen && freeQrUrl && (
              <div className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 p-2.5">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => triggerDownloadWithAd(downloadFreeQr)}
                  className="flex items-center justify-between rounded-xl bg-white hover:bg-emerald-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-left transition cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Free Download
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Standard resolution (300×300 PNG)
                    </div>
                  </div>
                  <span className="rounded-lg bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Free
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={downloadProQr}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                    isPro
                      ? "bg-white hover:bg-amber-50/60 dark:bg-slate-900 dark:hover:bg-slate-800/90 border-slate-200/80 dark:border-slate-800"
                      : "bg-slate-100/80 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/70 opacity-85"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      <span>Pro Download</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isPro
                        ? "High resolution (1200×1200 HD PNG)"
                        : "High resolution (1200×1200 HD PNG)"}
                    </div>
                  </div>
                  {isPro ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      <Sparkles className="h-3 w-3" />
                      Pro HD
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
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