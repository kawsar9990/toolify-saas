"use client";

import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Crown,
  Download,
  Lock,
  QrCode,
  RotateCcw,
  Wifi,
  X,
} from "lucide-react";
import { useWifiQr, type WifiSecurityType } from "./WifiQrLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import ToolAdModal from "@/components/Ads/ToolAdModal";
import { useDownloadWithAd } from "@/hook/useDownloadWithAd";

export default function WifiQrTool({
  backHref = "/categories/qr-scanner",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    ssid,
    setSsid,
    password,
    setPassword,
    security,
    setSecurity,
    hidden,
    setHidden,
    themes,
    activeTheme,
    selectedThemeKey,
    isGenerating,
    isQrReady,
    qrPreviewUrl,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    paidModalOpen,
    statusMessage,
    ssidInputRef,
    handleBackClick,
    handleSelectTheme,
    handleResetForm,
    handleGenerateQr,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeQr,
    downloadProQr,
    goToMembership,
    closePaidModal,
  } = useWifiQr({ backHref, isPro: propIsPro });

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
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-950 flex flex-col sm:items-center sm:justify-center sm:py-6 sm:px-6">
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:max-w-[460px]">
        <div className="flex w-full px-5 pt-4 sm:px-0 sm:pt-0 mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            {isPro ? "Pro HD Active" : "HD Export Pro"}
          </span>
        </div>

        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-t sm:border border-slate-200 dark:border-slate-800 sm:shadow-xl"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500">
                  <Wifi className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold tracking-tight">
                    WiFi QR Generator
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Scan with phone camera to join Wi-Fi instantly
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetForm}
                aria-label="Reset form"
                className="p-2.5 rounded-xl text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 bg-slate-100 dark:bg-slate-800 transition cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {statusMessage && (
              <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 px-3.5 py-2 text-xs font-medium text-indigo-800 dark:text-indigo-200">
                {statusMessage}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="wifi-ssid-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 cursor-pointer"
                >
                  Network Name (SSID)
                </label>
                <input
                  id="wifi-ssid-input"
                  ref={ssidInputRef}
                  type="text"
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  placeholder="e.g. Home_Fiber_5G"
                  className="w-full h-11 rounded-xl px-3.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="wifi-security-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 cursor-pointer"
                  >
                    Security Type
                  </label>
                  <select
                    id="wifi-security-select"
                    value={security}
                    onChange={(e) =>
                      setSecurity(e.target.value as WifiSecurityType)
                    }
                    className="w-full h-11 rounded-xl px-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None (Open)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="wifi-password-input"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 cursor-pointer"
                  >
                    Password
                  </label>
                  <input
                    id="wifi-password-input"
                    type="text"
                    disabled={security === "nopass"}
                    value={security === "nopass" ? "" : password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      security === "nopass" ? "No password" : "Enter password"
                    }
                    className="w-full h-11 rounded-xl px-3.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 disabled:opacity-50 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={hidden}
                  onChange={(e) => setHidden(e.target.checked)}
                  className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
                />
                <span>Hidden Wi-Fi network</span>
              </label>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                QR Color Theme
              </p>
              <div className="grid grid-cols-3 gap-2">
                {themes.map((theme) => {
                  const selected = selectedThemeKey === theme.key;
                  const locked = Boolean(theme.isProOnly && !isPro);
                  return (
                    <button
                      key={theme.key}
                      type="button"
                      onClick={() => handleSelectTheme(theme)}
                      className={`rounded-xl px-2.5 py-2 text-left border transition cursor-pointer ${
                        selected
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:border-indigo-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold truncate">
                          {theme.label}
                        </span>
                        {locked && (
                          <Lock className="h-3 w-3 shrink-0 text-amber-500" />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {locked ? "Pro theme" : "Included"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex flex-col items-center justify-center min-h-[190px]">
              {isQrReady && qrPreviewUrl ? (
                <div className="flex flex-col items-center gap-2.5 w-full">
                  <img
                    src={qrPreviewUrl}
                    alt="Generated Wi-Fi QR code"
                    draggable={false}
                    className="h-36 w-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white p-1.5 object-contain"
                  />
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {ssid} ({security === "nopass" ? "Open" : security})
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center py-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-2">
                    <QrCode className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Enter Wi-Fi details and click Generate QR
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Preset: {activeTheme.label}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 space-y-2.5" ref={dropdownRef}>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateQr}
                className="h-12 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <QrCode className="h-4 w-4" />
                <span>{isGenerating ? "Generating..." : "Generate QR"}</span>
              </button>

              <button
                type="button"
                disabled={!isQrReady || isDownloading}
                onClick={toggleDownloadMenu}
                className="h-12 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="h-4 w-4" />
                <span>{isDownloading ? "Saving..." : "Download"}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isDownloadMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {isDownloadMenuOpen && isQrReady && (
              <div className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 shadow-lg">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => triggerDownloadWithAd(downloadFreeQr)}
                  className="flex items-center justify-between gap-3 rounded-xl bg-indigo-50/80 hover:bg-indigo-100/80 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/70 px-4 py-3 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white dark:bg-indigo-500">
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        Free Download
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Standard PNG QR code
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-indigo-600/15 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    Free
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={downloadProQr}
                  className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition cursor-pointer ${
                    isPro
                      ? "bg-amber-50 hover:bg-amber-100/80 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 text-slate-900 dark:text-slate-100"
                      : "bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                      <Crown className="h-4 w-4 stroke-[2.3]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        Pro Download
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {isPro
                          ? "High-res HD PNG + color theme"
                          : "Upgrade to Pro for HD QR & themes"}
                      </div>
                    </div>
                  </div>

                  {isPro ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Crown className="h-3.5 w-3.5" />
                      Pro HD
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Lock className="h-3.5 w-3.5" />
                      Pro
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Crown className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={closePaidModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-lg font-bold mt-4">Pro HD QR Export</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              Free download generates a standard classic QR image. Upgrade to Pro for high-resolution HD QR codes and custom color themes.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-indigo-600 text-white dark:bg-indigo-500 hover:opacity-95 transition cursor-pointer"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}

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