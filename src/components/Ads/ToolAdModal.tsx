"use client";

import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import AdBanner from "./AdBanner";
import type { ToolAdModalProps } from "@/types/Popup/tool-ads";

const BANNER_300X250_KEY = "91f3dfa047239a4e5bef69c79d8e3c32";
const SCRIPT_HOST = "www.highperformanceformat.com";

export default function ToolAdModal({
  open,
  isPro,
  title = "Quick Sponsor Break",
  subtitle = "Go Pro anytime for instant access without interruptions.",
  actionLabel = "Continue",
  countdownSeconds = 5,
  onClose,
  onComplete,
}: ToolAdModalProps) {
  const [countdown, setCountdown] = useState(() => ({
    open,
    countdownSeconds,
    secondsLeft: countdownSeconds,
  }));

  if (
    countdown.open !== open ||
    countdown.countdownSeconds !== countdownSeconds
  ) {
    setCountdown({ open, countdownSeconds, secondsLeft: countdownSeconds });
  }

  const secondsLeft = countdown.secondsLeft;

  useEffect(() => {
    if (!open || isPro) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [open, isPro]);

  useEffect(() => {
    if (!open || isPro) return;

    const timer = window.setInterval(() => {
      setCountdown((prev) => ({
        ...prev,
        secondsLeft:
          prev.secondsLeft > 1 ? prev.secondsLeft - 1 : 0,
      }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, isPro, countdownSeconds]);

  if (isPro || !open) {
    return null;
  }

  const isWaiting = secondsLeft > 0;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((countdownSeconds - secondsLeft) / countdownSeconds) * 100)
  );

   return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-[340px] rounded-2xl bg-white p-4 text-slate-900 shadow-xl dark:bg-[#1e2630] dark:text-white">
     
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">{title}</h3>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Ad
            </span>
          </div>

          <button
            type="button"
            disabled={isWaiting}
            onClick={onClose}
            aria-label="Close ad"
            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
              isWaiting
                ? "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                : "cursor-pointer text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {isWaiting ? (
              <span className="text-xs font-medium tabular-nums">
                {secondsLeft}
              </span>
            ) : (
              <X className="h-4 w-4" />
            )}
          </button>
        </div>

      
        <div className="my-3 flex items-center justify-center overflow-hidden rounded-xl">
          <AdBanner
            adKey={BANNER_300X250_KEY}
            width={300}
            height={250}
            scriptHost={SCRIPT_HOST}
            className="!my-0"
          />
        </div>

       
        <button
          type="button"
          disabled={isWaiting}
          onClick={onComplete}
          className={`relative inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-4 text-sm font-semibold transition ${
            isWaiting
              ? "cursor-not-allowed bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              : "cursor-pointer bg-[#0d9488] text-white hover:opacity-95 dark:bg-[#2dd4bf] dark:text-slate-950"
          }`}
        >
          {isWaiting && (
            <span
              className="absolute inset-y-0 left-0 bg-[#0d9488]/20 transition-all duration-700 ease-linear dark:bg-[#2dd4bf]/20"
              style={{ width: `${progressPercent}%` }}
            />
          )}
          <span className="relative">
            {isWaiting ? `Please wait ${secondsLeft}s...` : actionLabel}
          </span>
          {!isWaiting && <ArrowRight className="relative h-4 w-4" />}
        </button>

        <p className="mt-2.5 text-center text-[11px] text-slate-400 dark:text-slate-500">
          {subtitle}
        </p>
      </div>
    </div>
  );
}