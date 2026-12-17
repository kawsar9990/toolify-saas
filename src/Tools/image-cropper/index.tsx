"use client";

import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Crop,
  Crown,
  Download,
  Lock,
  RotateCcw,
  Save,
  Upload,
  X,
} from "lucide-react";
import { useImageCropper } from "./ImageCropLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import ToolAdModal from "@/components/Ads/ToolAdModal";
import { useDownloadWithAd } from "@/hook/useDownloadWithAd";


export default function CropTool({
  backHref = "/categories/image-design",
  isPro: propIsPro = false,
}: {
  backHref?: string;
  isPro?: boolean;
}) {
  const {
    mounted,
    imageSrc,
    fileName,
    cropRect,
    isSavedPreviewOpen,
    croppedPreviewUrl,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    paidModalOpen,
    statusMessage,
    containerRef,
    imgRef,
    fileInputRef,
    handleBackClick,
    openUploadPicker,
    handleFileChange,
    handleResetImage,
    startInteraction,
    moveInteraction,
    endInteraction,
    handleSaveCrop,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeCrop,
    downloadProCrop,
    goToMembership,
    closePaidModal,
  } = useImageCropper({ backHref, isPro: propIsPro });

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
    <div
      onMouseMove={(e) => moveInteraction(e.clientX, e.clientY)}
      onMouseUp={endInteraction}
      onMouseLeave={endInteraction}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        if (touch) moveInteraction(touch.clientX, touch.clientY);
      }}
      onTouchEnd={endInteraction}
      className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-gradient-to-br from-sky-100 via-slate-100 to-indigo-100 dark:from-[#0f172a] dark:via-[#111827] dark:to-[#1e293b] flex flex-col sm:items-center sm:justify-center sm:py-6 sm:px-6"
    >
      <div className="flex min-h-dvh w-full flex-col sm:min-h-0 sm:w-full sm:max-w-[440px]">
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

          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 bg-amber-500/15 px-3 py-1.5 rounded-xl border border-amber-500/25">
            <Crown className="h-3.5 w-3.5" />
            {isPro ? "Pro HD Active" : "HD Export Pro"}
          </span>
        </div>

        <div
          suppressHydrationWarning
          className="flex flex-1 w-full flex-col justify-between sm:flex-none sm:rounded-3xl px-5 pt-5 pb-7 sm:p-6 bg-[#f4f7fa] text-slate-900 sm:shadow-2xl dark:bg-[#27303a] dark:text-white dark:sm:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/15 text-[#0d9488] dark:text-[#2dd4bf]">
                  <Crop className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    Image Crop Tool
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {imageSrc
                      ? "Drag box or corners with mouse/finger"
                      : "Upload an image first to start cropping"}
                  </p>
                </div>
              </div>

              {imageSrc && (
                <button
                  type="button"
                  onClick={handleResetImage}
                  aria-label="Reset image"
                  className="p-2.5 rounded-xl text-slate-500 hover:text-rose-500 bg-white/70 dark:bg-slate-800/70 transition cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {statusMessage && (
              <p className="text-xs font-medium text-teal-700 dark:text-teal-300 mb-3 px-1">
                {statusMessage}
              </p>
            )}

            {!imageSrc ? (
              <button
                type="button"
                onClick={openUploadPicker}
                className="w-full min-h-[260px] rounded-2xl border-2 border-dashed border-teal-500/40 hover:border-teal-500 bg-white/75 dark:bg-[#1f2730]/90 flex flex-col items-center justify-center p-6 text-center transition cursor-pointer group"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500/15 text-[#0d9488] dark:text-[#2dd4bf] mb-3 group-hover:scale-105 transition">
                  <Upload className="h-7 w-7" />
                </div>
                <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  Upload Your Image First
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[240px]">
                  Click here to choose a photo from your device and crop it immediately
                </p>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span className="truncate max-w-[220px] font-medium">
                    {fileName}
                  </span>
                  <button
                    type="button"
                    onClick={openUploadPicker}
                    className="text-[#0d9488] dark:text-[#2dd4bf] font-semibold hover:underline cursor-pointer"
                  >
                    Change photo
                  </button>
                </div>

                <div
                  ref={containerRef}
                  onContextMenu={(e) => e.preventDefault()}
                  className="relative w-full h-[270px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 select-none touch-none"
                >
                  <img
                    ref={imgRef}
                    src={imageSrc}
                    alt="Uploaded for cropping"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="h-full w-full object-fill pointer-events-none select-none"
                  />

                  <div className="absolute inset-0 bg-black/45 pointer-events-none" />

                  <div
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      startInteraction("move", e.clientX, e.clientY);
                    }}
                    onTouchStart={(e) => {
                      e.stopPropagation();
                      const touch = e.touches[0];
                      if (touch)
                        startInteraction("move", touch.clientX, touch.clientY);
                    }}
                    style={{
                      left: `${cropRect.x}px`,
                      top: `${cropRect.y}px`,
                      width: `${cropRect.width}px`,
                      height: `${cropRect.height}px`,
                    }}
                    className="absolute border-2 border-teal-400 bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] cursor-move"
                  >
                    <div className="w-full h-full grid grid-cols-3 grid-rows-3 pointer-events-none">
                      <div className="border-r border-b border-white/25" />
                      <div className="border-r border-b border-white/25" />
                      <div className="border-b border-white/25" />
                      <div className="border-r border-b border-white/25" />
                      <div className="border-r border-b border-white/25" />
                      <div className="border-b border-white/25" />
                      <div className="border-r border-white/25" />
                      <div className="border-r border-white/25" />
                      <div />
                    </div>

                    <span
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        startInteraction("resize-tl", e.clientX, e.clientY);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        const t = e.touches[0];
                        if (t)
                          startInteraction("resize-tl", t.clientX, t.clientY);
                      }}
                      className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-teal-400 border-2 border-white cursor-nwse-resize"
                    />

                    <span
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        startInteraction("resize-tr", e.clientX, e.clientY);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        const t = e.touches[0];
                        if (t)
                          startInteraction("resize-tr", t.clientX, t.clientY);
                      }}
                      className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-teal-400 border-2 border-white cursor-nesw-resize"
                    />

                    <span
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        startInteraction("resize-bl", e.clientX, e.clientY);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        const t = e.touches[0];
                        if (t)
                          startInteraction("resize-bl", t.clientX, t.clientY);
                      }}
                      className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full bg-teal-400 border-2 border-white cursor-nesw-resize"
                    />

                    <span
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        startInteraction("resize-br", e.clientX, e.clientY);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        const t = e.touches[0];
                        if (t)
                          startInteraction("resize-br", t.clientX, t.clientY);
                      }}
                      className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-teal-400 border-2 border-white cursor-nwse-resize"
                    />
                  </div>
                </div>

                {isSavedPreviewOpen && croppedPreviewUrl && (
                  <div className="p-3 rounded-2xl bg-white dark:bg-[#1f2730] border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={croppedPreviewUrl}
                        alt="Saved crop preview"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        className="h-12 w-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 pointer-events-none select-none"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          Saved Crop Ready
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          Choose Free or Pro in Download
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5" ref={dropdownRef}>
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                disabled={!imageSrc}
                onClick={handleSaveCrop}
                className={`h-13 px-4 flex items-center justify-center gap-2 text-sm font-semibold ${neumorphicBtn} ${
                  imageSrc
                    ? "text-[#0d9488] dark:text-[#2dd4bf]"
                    : "opacity-50 cursor-not-allowed"
                }`}
              >
                <Save className="h-4 w-4" />
                <span>Save Crop</span>
              </button>

              <button
                type="button"
                disabled={!imageSrc || isDownloading}
                onClick={toggleDownloadMenu}
                className={`h-13 px-4 flex items-center justify-center gap-2 text-sm font-semibold ${neumorphicBtn} ${
                  imageSrc
                    ? "text-slate-900 dark:text-slate-100"
                    : "opacity-50 cursor-not-allowed"
                }`}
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

            {isDownloadMenuOpen && imageSrc && (
              <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1f2730] p-3 shadow-xl">
                
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => triggerDownloadWithAd(downloadFreeCrop)}
                  className="flex items-center justify-between gap-3 rounded-xl bg-teal-50/75 hover:bg-teal-100/80 dark:bg-teal-500/10 dark:hover:bg-teal-500/20 px-4 py-3 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0d9488] text-white dark:bg-[#2dd4bf] dark:text-slate-950 shadow-xs">
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                        Free Download
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        Standard PNG preview quality
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-teal-600/15 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-700 dark:text-teal-300">
                    Free
                  </span>
                </button>

               
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={downloadProCrop}
                  className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition cursor-pointer ${
                    isPro
                      ? "bg-amber-50/85 hover:bg-amber-100/85 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-slate-900 dark:text-slate-100"
                      : "bg-slate-100/80 hover:bg-slate-200/70 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
                      <Crown className="h-4 w-4 stroke-[2.3]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                        Pro Download
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {isPro
                          ? "Sharp HD PNG export"
                          : "Upgrade to Pro for sharp HD PNG"}
                      </div>
                    </div>
                  </div>

                  {isPro ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-bold tracking-wide text-amber-700 dark:text-amber-300">
                      <Crown className="h-3.5 w-3.5" />
                      Pro HD
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-bold tracking-wide text-amber-700 dark:text-amber-300">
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
          <div className="w-full max-w-[360px] rounded-3xl p-6 bg-[#f4f7fa] dark:bg-[#27303a] text-slate-900 dark:text-white shadow-2xl border border-slate-200/80 dark:border-slate-700/80">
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

            <h2 className="text-lg font-bold mt-4">
              Pro HD Export
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              Free download exports a standard preview image. Upgrade to Pro to download sharp HD cropped images.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 hover:opacity-90 transition cursor-pointer"
              >
                Keep Cropping
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-11 rounded-xl text-xs font-semibold bg-[#0d9488] text-white dark:bg-[#2dd4bf] dark:text-slate-950 hover:opacity-95 transition cursor-pointer"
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