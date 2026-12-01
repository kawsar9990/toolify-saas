"use client";

import React, { useEffect, useRef } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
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
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
      <button
        type="button"
        onClick={onBack}
        disabled={isVerifying}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{text("forgotOtpStep.changeEmail", stepText.changeEmail)}</span>
      </button>

      <div className="space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {text("forgotOtpStep.title", stepText.title)}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {text("forgotOtpStep.subtitlePrefix", stepText.subtitlePrefix)}{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {email}
          </span>
          .
        </p>
      </div>

      <div className="space-y-2.5">
        <div
          onPaste={handlePaste}
          className="grid grid-cols-6 gap-2.5 sm:gap-3"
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
              className={`w-full h-14 sm:h-16 text-center text-xl sm:text-2xl font-extrabold rounded-xl border-2 shadow-sm bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-white focus:outline-none transition-all duration-200 ${
                isExpired
                  ? "border-rose-500/50 opacity-50 cursor-not-allowed"
                  : otpError
                  ? "border-rose-500 ring-4 ring-rose-500/15"
                  : digit
                  ? "border-teal-600 dark:border-teal-400 bg-teal-50/50 dark:bg-teal-950/30 ring-4 ring-teal-500/15 scale-[1.02]"
                  : "border-slate-300 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-700 focus:border-teal-600 focus:ring-4 focus:ring-teal-500/20 focus:scale-[1.03]"
              }`}
            />
          ))}
        </div>

        <div className="flex items-start justify-between gap-2 pt-0.5">
          <div className="flex-1">
            {(otpError || isExpired) && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-rose-500">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {otpError ||
                    text("forgotOtpStep.expiredMessage", stepText.expiredMessage)}
                </span>
              </p>
            )}
          </div>

          <div className="shrink-0 ml-auto flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {isExpired
                ? text("forgotOtpStep.expiredStatus", stepText.expiredStatus)
                : text(
                    "forgotOtpStep.expiresInStatus",
                    stepText.expiresInStatus
                  )}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-md ${
                isExpired
                  ? "bg-rose-500/10 text-rose-500"
                  : otpTimer <= 30
                  ? "bg-amber-500/10 text-amber-500"
                  : "bg-teal-500/10 text-teal-500"
              }`}
            >
              <Clock className="w-3 h-3" />
              {formatTime(otpTimer)}
            </span>
          </div>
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
        className={`w-full h-12 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all ${
          isExpired
            ? "bg-slate-400 dark:bg-slate-800 text-slate-200 dark:text-slate-500 cursor-not-allowed opacity-70"
            : isVerifying
            ? "bg-teal-600/90 cursor-wait shadow-lg shadow-teal-600/20"
            : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-teal-600/20 cursor-pointer"
        }`}
      >
        {isVerifying ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>
              {text("forgotOtpStep.verifyingButton", stepText.verifyingButton)}
            </span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {text("forgotOtpStep.verifyButton", stepText.verifyButton)}
            </span>
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        {text(
          "forgotOtpStep.didNotReceivePrefix",
          stepText.didNotReceivePrefix
        )}{" "}
        {isExpired ? (
          <button
            type="button"
            onClick={() => void onResend()}
            disabled={isResending || isVerifying}
            className="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
          >
            {isResending && <Loader2 className="w-3 h-3 animate-spin" />}
            <span>
              {isResending
                ? text("forgotOtpStep.resendingButton", stepText.resendingButton)
                : text("forgotOtpStep.resendButton", stepText.resendButton)}
            </span>
          </button>
        ) : (
          <span className="font-medium text-slate-400 dark:text-slate-500">
            {text("forgotOtpStep.resendInPrefix", stepText.resendInPrefix)}{" "}
            {formatTime(otpTimer)}
          </span>
        )}
      </p>
    </div>
  );
}