"use client";

import React, { useEffect, useRef } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  MailCheck,
} from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_FORGOT_OTP } from "@/data/auth/forgotOtp.fallback";

const NS = "forgototp";

interface ForgotOtpStepProps {
  email: string;
  otpDigits: string[];
  onOtpDigitsChange: (next: string[]) => void;
  otpTimer: number;
  onTickTimer: () => void;
  otpError: string | null;
  setOtpError: (err: string | null) => void;
  isVerifying: boolean;
  isResending: boolean;
  onVerify: (joinedOtp: string) => void | Promise<void>;
  onResend: () => void | Promise<void>;
  onBack: () => void;
}

export default function ForgotOtpStep({
  email,
  otpDigits,
  onOtpDigitsChange,
  otpTimer,
  onTickTimer,
  otpError,
  setOtpError,
  isVerifying,
  isResending,
  onVerify,
  onResend,
  onBack,
}: ForgotOtpStepProps) {
  const { text } = useAppTranslation(NS);
  const stepText = FALLBACK_FORGOT_OTP.forgotOtpStep;

  const lastAutoRef = useRef("");
  const isExpired = otpTimer <= 0;
  const joined = otpDigits.join("");
  const isComplete = joined.length === 6 && !otpDigits.includes("");

  useEffect(() => {
    if (otpTimer <= 0) return;
    const id = window.setInterval(onTickTimer, 1000);
    return () => window.clearInterval(id);
  }, [otpTimer, onTickTimer]);

  useEffect(() => {
    if (!isComplete) {
      lastAutoRef.current = "";
      return;
    }
    if (!isExpired && !isVerifying && lastAutoRef.current !== joined) {
      lastAutoRef.current = joined;
      void onVerify(joined);
    }
  }, [isComplete, isExpired, isVerifying, joined, onVerify]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const d = raw.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[idx] = d;
    onOtpDigitsChange(next);
    setOtpError(null);
    if (d && idx < 5) {
      document.getElementById(`forgot-step2-otp-${idx + 1}`)?.focus();
    }
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      document.getElementById(`forgot-step2-otp-${idx - 1}`)?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    onOtpDigitsChange(next);
    setOtpError(null);
    const focusIdx = Math.min(pasted.length, 5);
    document.getElementById(`forgot-step2-otp-${focusIdx}`)?.focus();
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
                {text("forgotOtpStep.title", stepText.title)}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                <MailCheck className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>
                  {text("forgotOtpStep.subtitlePrefix", stepText.subtitlePrefix)}
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {email}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            disabled={isVerifying || isResending}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-center"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{text("forgotOtpStep.changeEmail", stepText.changeEmail)}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="mx-auto max-w-md space-y-5">
          <div
            onPaste={handlePaste}
            className="grid grid-cols-6 gap-2.5 sm:gap-3.5"
          >
            {otpDigits.map((digit, idx) => (
              <input
                key={idx}
                id={`forgot-step2-otp-${idx}`}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={1}
                disabled={isExpired || isVerifying}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className={`h-14 w-full rounded-2xl border-2 text-center text-xl font-extrabold outline-none transition-all duration-200 sm:h-16 sm:text-2xl ${
                  isExpired
                    ? "cursor-not-allowed border-rose-500/40 bg-rose-50/40 text-rose-500 opacity-60 dark:bg-rose-950/20"
                    : otpError
                      ? "border-rose-500 bg-rose-50/30 text-slate-900 ring-4 ring-rose-500/15 dark:bg-slate-950 dark:text-white"
                      : digit
                        ? "border-blue-600 bg-blue-50/70 text-slate-900 ring-4 ring-blue-500/15 dark:border-blue-400 dark:bg-blue-950/35 dark:text-white"
                        : "border-slate-200 bg-slate-50/80 text-slate-900 hover:border-blue-400 focus:-translate-y-0.5 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-500/15 dark:border-slate-800 dark:bg-slate-950/70 dark:text-white dark:hover:border-slate-700 dark:focus:border-blue-500"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">

            <div className="ml-auto flex shrink-0 items-center gap-1.5 text-xs">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {isExpired
                  ? text("forgotOtpStep.expiredStatus", stepText.expiredStatus)
                  : text(
                      "forgotOtpStep.expiresInStatus",
                      stepText.expiresInStatus
                    )}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                  isExpired
                    ? "bg-rose-500/10 text-rose-500"
                    : otpTimer <= 30
                      ? "bg-amber-500/10 text-amber-500"
                      : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {formatTime(otpTimer)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!isComplete) {
                setOtpError(
                  text(
                    "forgotOtpStep.incompleteOtpError",
                    stepText.incompleteOtpError
                  )
                );
                return;
              }
              lastAutoRef.current = joined;
              void onVerify(joined);
            }}
            disabled={isExpired || isVerifying}
            className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-all ${
              isExpired
                ? "cursor-not-allowed bg-slate-400 text-slate-200 opacity-70 dark:bg-slate-800 dark:text-slate-500"
                : isVerifying
                  ? "cursor-wait bg-blue-600/90 shadow-xs"
                  : "cursor-pointer bg-blue-600 shadow-sm hover:bg-blue-700"
            }`}
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {text(
                    "forgotOtpStep.verifyingButton",
                    stepText.verifyingButton
                  )}
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {text("forgotOtpStep.verifyButton", stepText.verifyButton)}
                </span>
              </>
            )}
          </button>

          <p className="border-t border-slate-200/80 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {text(
              "forgotOtpStep.didNotReceivePrefix",
              stepText.didNotReceivePrefix
            )}{" "}
            {isExpired ? (
              <button
                type="button"
                onClick={() => void onResend()}
                disabled={isResending || isVerifying}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-blue-600 hover:underline disabled:opacity-50 dark:text-blue-400"
              >
                {isResending && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>
                  {isResending
                    ? text(
                        "forgotOtpStep.resendingButton",
                        stepText.resendingButton
                      )
                    : text("forgotOtpStep.resendButton", stepText.resendButton)}
                </span>
              </button>
            ) : (
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {text("forgotOtpStep.resendInPrefix", stepText.resendInPrefix)}{" "}
                {formatTime(otpTimer)}
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}