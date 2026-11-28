"use client";

import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { SignupState } from "./useSignup";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_STEP_OTP } from "@/data/auth/signup-otp.fallback";

const NS = "signupOtp";

export default function StepOtp({ s }: { s: SignupState }) {
  const { text } = useAppTranslation(NS);
  const lastAutoAttemptedRef = useRef<string>("");

  const {
    email,
    otpCode,
    otpTimer,
    otpError,
    setOtpError,
    isResending,
    isVerifying,
    formattedOtpTime,
    handleOtpChange,
    handleOtpKeyDown,
    handleOtpPaste,
    handleResendOtp,
    handleBack,
    submitOtpVerification,
  } = s;

  const isExpired = otpTimer <= 0;
  const joinedOtp = otpCode.join("");
  const isOtpComplete = joinedOtp.length === 6 && !otpCode.includes("");

  useEffect(() => {
    if (!isOtpComplete) {
      lastAutoAttemptedRef.current = "";
      return;
    }

    if (
      !isExpired &&
      !isVerifying &&
      lastAutoAttemptedRef.current !== joinedOtp
    ) {
      lastAutoAttemptedRef.current = joinedOtp;
      void submitOtpVerification(joinedOtp);
    }
  }, [joinedOtp, isOtpComplete, isExpired, isVerifying, submitOtpVerification]);

  const handleManualVerifyClick = () => {
    if (isExpired) {
      setOtpError(
        text("errors.otpExpiredManual", FALLBACK_STEP_OTP.errors.otpExpiredManual)
      );
      return;
    }
    if (!isOtpComplete) {
      setOtpError(
        text(
          "errors.otpIncompleteManual",
          FALLBACK_STEP_OTP.errors.otpIncompleteManual
        )
      );
      return;
    }
    lastAutoAttemptedRef.current = joinedOtp;
    void submitOtpVerification(joinedOtp);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
      <button
        type="button"
        onClick={handleBack}
        disabled={isVerifying}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>
          {text("actions.backToStepTwo", FALLBACK_STEP_OTP.actions.backToStepTwo)}
        </span>
      </button>

      <div className="space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {text("title", FALLBACK_STEP_OTP.title)}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {text("labels.emailSentPrefix", FALLBACK_STEP_OTP.labels.emailSentPrefix)}{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {email ||
              text("labels.emailFallback", FALLBACK_STEP_OTP.labels.emailFallback)}
          </span>
          {text("labels.emailSentSuffix", FALLBACK_STEP_OTP.labels.emailSentSuffix)}
        </p>
      </div>

      <div className="space-y-2.5">
        <div
          onPaste={handleOtpPaste}
          className="grid grid-cols-6 gap-2.5 sm:gap-3"
        >
          {otpCode.map((digit, idx) => (
            <input
              key={idx}
              id={`signup-otp-${idx}`}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              disabled={isExpired || isVerifying}
              value={digit}
              onChange={(e) => handleOtpChange(idx, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
              placeholder=""
              className={`w-full h-14 sm:h-16 text-center text-xl sm:text-2xl font-extrabold rounded-2xl border-2 shadow-sm bg-white dark:bg-[#131926] text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 focus:outline-none transition-all duration-200 ${
                isExpired
                  ? "border-rose-500/50 opacity-50 cursor-not-allowed"
                  : otpError
                  ? "border-rose-500 ring-4 ring-rose-500/15"
                  : digit
                  ? "border-violet-600 dark:border-violet-500 bg-violet-50/40 dark:bg-violet-950/20 ring-4 ring-violet-500/15 scale-[1.02]"
                  : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 focus:border-violet-600 focus:ring-4 focus:ring-violet-500/20 focus:scale-[1.03]"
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
                    text(
                      "errors.otpExpiredBanner",
                      FALLBACK_STEP_OTP.errors.otpExpiredBanner
                    )}
                </span>
              </p>
            )}
          </div>

          <div className="shrink-0 ml-auto flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {isExpired
                ? text("labels.expiredLabel", FALLBACK_STEP_OTP.labels.expiredLabel)
                : text(
                    "labels.expiresInLabel",
                    FALLBACK_STEP_OTP.labels.expiresInLabel
                  )}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-md ${
                isExpired
                  ? "bg-rose-500/10 text-rose-500"
                  : otpTimer <= 30
                  ? "bg-amber-500/10 text-amber-500"
                  : "bg-emerald-500/10 text-emerald-500"
              }`}
            >
              <Clock className="w-3 h-3" />
              {formattedOtpTime}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleManualVerifyClick}
        disabled={isExpired || isVerifying}
        className={`w-full h-12 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all ${
          isExpired
            ? "bg-slate-400 dark:bg-slate-800 text-slate-200 dark:text-slate-500 cursor-not-allowed opacity-70"
            : isVerifying
            ? "bg-violet-600/90 cursor-wait shadow-lg shadow-violet-600/20"
            : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-600/20 cursor-pointer"
        }`}
      >
        {isVerifying ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>
              {text(
                "actions.verifyingButton",
                FALLBACK_STEP_OTP.actions.verifyingButton
              )}
            </span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {text("actions.verifyButton", FALLBACK_STEP_OTP.actions.verifyButton)}
            </span>
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        {text(
          "labels.didNotReceivePrefix",
          FALLBACK_STEP_OTP.labels.didNotReceivePrefix
        )}{" "}
        {isExpired ? (
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={isResending || isVerifying}
            className="font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            {isResending && <Loader2 className="w-3 h-3 animate-spin" />}
          <span>
              {isResending
                ? text("actions.resendingOtp", "Resending...")
                : text("actions.resendOtp", FALLBACK_STEP_OTP.actions.resendOtp)}
            </span>
          </button>
        ) : (
          <span className="font-medium text-slate-400 dark:text-slate-500">
            {text(
              "labels.resendAvailableInPrefix",
              FALLBACK_STEP_OTP.labels.resendAvailableInPrefix
            )}{" "}
            {formattedOtpTime}
          </span>
        )}
      </p>
    </div>
  );
}