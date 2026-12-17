"use client";

import {
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  Copy,
  Crown,
  ExternalLink,
  History,
  ImageUp,
  Lock,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Trash2,
} from "lucide-react";
import { useQrScanner } from "./QrScannerLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function QrScannerTool({
  backHref = "/categories/qr-scanner",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    videoRef,
    fileInputRef,
    mode,
    cameraActive,
    cameraStarting,
    cameraError,
    uploadError,
    isDecodingImage,
    latestResult,
    history,
    copiedId,
    isPro: proActive,
    paidModalOpen,
    handleSwitchMode,
    startCamera,
    stopCamera,
    handleToggleFacing,
    handleFileSelect,
    handleDropFiles,
    triggerFilePicker,
    handleCopyText,
    handleClearResult,
    handleClearHistory,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useQrScanner({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-cyan-50/55 dark:bg-[#071116] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
  
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#0e1d24] text-slate-800 dark:text-cyan-50 border border-cyan-200/80 dark:border-cyan-500/20 hover:bg-cyan-50/70 dark:hover:bg-[#132832] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-800 dark:text-cyan-300 bg-cyan-500/15 dark:bg-cyan-500/20 px-3 py-1.5 rounded-xl border border-cyan-500/25">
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
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#0e1d24] text-slate-900 dark:text-cyan-50 border border-cyan-200/75 dark:border-cyan-500/20 shadow-xl"
        >
    
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-cyan-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white dark:bg-cyan-500 shrink-0">
                <ScanLine className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  QR Code Scanner
                </h1>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 truncate">
                  Scan via live camera or upload QR image
                </p>
              </div>
            </div>

            {latestResult && (
              <button
                type="button"
                onClick={handleClearResult}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-cyan-800/70 bg-slate-50 dark:bg-[#081217] text-slate-700 dark:text-cyan-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

         
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 dark:bg-[#081217] p-1 border border-slate-200/80 dark:border-cyan-900/70">
            <button
              type="button"
              onClick={() => handleSwitchMode("camera")}
              className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                mode === "camera"
                  ? "bg-cyan-600 text-white dark:bg-cyan-500 shadow-sm"
                  : "text-slate-600 dark:text-cyan-200/75 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Live Camera</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchMode("upload")}
              className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                mode === "upload"
                  ? "bg-cyan-600 text-white dark:bg-cyan-500 shadow-sm"
                  : "text-slate-600 dark:text-cyan-200/75 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <ImageUp className="h-3.5 w-3.5" />
              <span>Upload Image</span>
            </button>
          </div>


          {mode === "camera" && (
            <div className="mt-4 flex flex-col gap-3">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950 border border-cyan-200/70 dark:border-cyan-800/70 flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${
                    cameraActive ? "block" : "hidden"
                  }`}
                />

                {cameraActive && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-44 w-44 sm:h-52 sm:w-52 rounded-2xl border-2 border-cyan-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.42)]" />
                  </div>
                )}

                {!cameraActive && (
                  <div className="px-5 text-center flex flex-col items-center">
                    <div className="h-12 w-12 rounded-2xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center mb-2.5">
                      <Camera className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {cameraStarting
                        ? "Starting camera..."
                        : "Ready to scan with camera"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
                      Point your camera at any QR code. Auto-detects instantly.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    disabled={cameraStarting}
                    className="col-span-2 h-11 rounded-xl text-sm font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{cameraStarting ? "Opening..." : "Start Camera"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="col-span-2 h-11 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <CameraOff className="h-4 w-4" />
                    <span>Stop Camera</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleFacing}
                  title="Switch Front/Back Camera (Pro)"
                  className="h-11 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#081217] text-slate-800 dark:text-cyan-100 border border-slate-200 dark:border-cyan-800/70 hover:bg-cyan-50 dark:hover:bg-[#12252e] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>Flip</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </button>
              </div>

              {cameraError && (
                <div className="rounded-xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200 flex flex-col gap-2">
                  <span>{cameraError}</span>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode("upload")}
                    className="self-start text-xs font-bold underline text-cyan-700 dark:text-cyan-300 cursor-pointer"
                  >
                    Switch to Upload Image →
                  </button>
                </div>
              )}
            </div>
          )}

     
          {mode === "upload" && (
            <div className="mt-4 flex flex-col gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple={proActive}
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={triggerFilePicker}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropFiles}
                className="rounded-2xl border-2 border-dashed border-cyan-300 dark:border-cyan-700/70 bg-cyan-50/50 dark:bg-[#081217] hover:bg-cyan-50 dark:hover:bg-[#0c1b23] py-9 px-4 text-center flex flex-col items-center justify-center transition cursor-pointer"
              >
                <div className="h-12 w-12 rounded-2xl bg-cyan-600/15 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 flex items-center justify-center mb-2.5">
                  <ImageUp className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold">
                  {isDecodingImage
                    ? "Decoding QR image..."
                    : "Click or drop QR image here"}
                </p>
                <p className="text-xs text-slate-500 dark:text-cyan-200/70 mt-1">
                  {proActive
                    ? "Supports PNG, JPG, WEBP (Batch multi-image enabled)"
                    : "Supports PNG, JPG, WEBP (1 image in Free • Batch in Pro)"}
                </p>
              </div>

              {uploadError && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
                  {uploadError}
                </div>
              )}
            </div>
          )}

            {latestResult && (
            <div className="mt-4 rounded-2xl bg-cyan-50/75 dark:bg-[#081217] border border-cyan-200 dark:border-cyan-800/80 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
                  Decoded Result ({latestResult.source})
                </span>
                <span className="text-[11px] text-slate-500 dark:text-cyan-300/60">
                  {latestResult.scannedAt}
                </span>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#0e1d24] border border-slate-200/80 dark:border-cyan-900/70 p-3 text-xs sm:text-sm font-mono break-all text-slate-900 dark:text-cyan-50 select-all">
                {latestResult.text}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void handleCopyText(latestResult.id, latestResult.text)
                  }
                  className="flex-1 h-10 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {copiedId === latestResult.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>

                {latestResult.isUrl && (
                  <a
                    href={latestResult.text}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-10 rounded-xl text-xs font-bold bg-white dark:bg-[#0e1d24] text-cyan-800 dark:text-cyan-200 border border-cyan-300 dark:border-cyan-700 hover:bg-cyan-50 dark:hover:bg-[#132832] inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open Link</span>
                  </a>
                )}
              </div>
            </div>
          )}


          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-cyan-900/60">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-cyan-200">
                <History className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Session Scan History</span>
                {!proActive && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <Lock className="h-2.5 w-2.5" />
                    Pro
                  </span>
                )}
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
              <button
                type="button"
                onClick={goToMembership}
                className="mt-2 w-full rounded-xl bg-slate-50 dark:bg-[#081217] border border-slate-200/80 dark:border-cyan-900/70 px-3.5 py-2.5 text-left flex items-center justify-between hover:border-amber-400/60 transition cursor-pointer"
              >
                <span className="text-xs text-slate-600 dark:text-cyan-200/75">
                  Unlock batch QR upload, camera flip & scan history
                </span>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0 ml-2">
                  Upgrade →
                </span>
              </button>
            ) : history.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-cyan-300/60">
                Scanned QR items in this session will appear here.
              </p>
            ) : (
              <div className="mt-2 space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#081217] border border-slate-200/80 dark:border-cyan-900/70 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono truncate text-slate-800 dark:text-cyan-100">
                      {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyText(item.id, item.text)}
                      className="shrink-0 text-cyan-700 dark:text-cyan-300 hover:underline font-semibold cursor-pointer"
                    >
                      {copiedId === item.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    
      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#0e1d24] border border-cyan-200 dark:border-cyan-700/60 p-6 shadow-2xl text-slate-900 dark:text-cyan-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-cyan-200/75 mt-1.5 leading-relaxed">
              Unlock batch multi-image QR decoding, front/back camera switching,
              and session scan history with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-cyan-800 text-slate-700 dark:text-cyan-200 hover:bg-slate-50 dark:hover:bg-[#132832] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 text-white cursor-pointer"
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