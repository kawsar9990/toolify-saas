"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import RecaptchaBox from "@/app/(auth)/signup/RecaptchaBox";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_FORGOT_RESET } from "@/data/auth/forgotReset.fallback";
import type { ForgotResetValidationMessages } from "@/types/auth/forgot-reset.types";

const NS = "forgotreset";

const EN_VALIDATION_DEFAULTS: ForgotResetValidationMessages = {
  required: "Password is required.",
  minLength: "Password must be at least 8 characters long.",
  uppercase: "Password must include at least one uppercase letter (A-Z).",
  lowercase: "Password must include at least one lowercase letter (a-z).",
  number: "Password must include at least one number (0-9).",
};

export function validateNewPassword(
  password: string,
  messages: ForgotResetValidationMessages = EN_VALIDATION_DEFAULTS
): string | null {
  const value = password ?? "";

  if (!value) {
    return messages.required;
  }
  if (value.length < 8) {
    return messages.minLength;
  }
  if (!/[A-Z]/.test(value)) {
    return messages.uppercase;
  }
  if (!/[a-z]/.test(value)) {
    return messages.lowercase;
  }
  if (!/[0-9]/.test(value)) {
    return messages.number;
  }
  return null;
}

export interface ForgotPasswordResetStepProps {
  email: string;
  newPassword: string;
  confirmPassword: string;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onRecaptchaChange?: (token: string) => void;
  loading?: boolean;
  onBack?: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void> | void;
}

export default function ForgotPasswordResetStep({
  email,
  newPassword,
  confirmPassword,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onRecaptchaChange,
  loading = false,
  onBack,
  onSubmit,
}: ForgotPasswordResetStepProps) {
  const { text } = useAppTranslation(NS);
  const fallbackStep = FALLBACK_FORGOT_RESET.forgotResetStep;

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [, setRecaptchaChecked] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5 animate-in fade-in duration-300">

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
              {text("forgotResetStep.title", fallbackStep.title)}
            </h2>
            {email ? (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {text("forgotResetStep.subtitlePrefix", fallbackStep.subtitlePrefix)}{" "}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {email}
                </span>
              </p>
            ) : null}
          </div>
        </div>
      </div>


      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <form onSubmit={onSubmit} className="space-y-4">

          <div>
            <label
              htmlFor="forgot-new-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <KeyRound className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>
                {text("forgotResetStep.newPasswordLabel", fallbackStep.newPasswordLabel)}
              </span>
            </label>
            <div className="relative">
              <input
                id="forgot-new-password"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => onNewPasswordChange(e.target.value)}
                disabled={loading}
                placeholder={text(
                  "forgotResetStep.newPasswordPlaceholder",
                  fallbackStep.newPasswordPlaceholder
                )}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                disabled={loading}
                aria-label={
                  showNewPassword
                    ? text(
                        "forgotResetStep.hidePasswordAria",
                        fallbackStep.hidePasswordAria
                      )
                    : text(
                        "forgotResetStep.showPasswordAria",
                        fallbackStep.showPasswordAria
                      )
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 transition hover:text-slate-700 disabled:opacity-50 dark:hover:text-slate-200"
              >
                {showNewPassword ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>


          <div>
            <label
              htmlFor="forgot-confirm-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <Lock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>
                {text(
                  "forgotResetStep.confirmPasswordLabel",
                  fallbackStep.confirmPasswordLabel
                )}
              </span>
            </label>
            <div className="relative">
              <input
                id="forgot-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => onConfirmPasswordChange(e.target.value)}
                disabled={loading}
                placeholder={text(
                  "forgotResetStep.confirmPasswordPlaceholder",
                  fallbackStep.confirmPasswordPlaceholder
                )}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                disabled={loading}
                aria-label={
                  showConfirmPassword
                    ? text(
                        "forgotResetStep.hideConfirmPasswordAria",
                        fallbackStep.hideConfirmPasswordAria
                      )
                    : text(
                        "forgotResetStep.showConfirmPasswordAria",
                        fallbackStep.showConfirmPasswordAria
                      )
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 transition hover:text-slate-700 disabled:opacity-50 dark:hover:text-slate-200"
              >
                {showConfirmPassword ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {onRecaptchaChange ? (
            <div className="space-y-1 pt-0.5">
              <RecaptchaBox
                setRecaptchaChecked={setRecaptchaChecked}
                setRecaptchaToken={(value) => {
                  const token =
                    typeof value === "function" ? value(recaptchaToken) : value;
                  setRecaptchaToken(token);
                  onRecaptchaChange(token);
                }}
                setFieldErrors={setFieldErrors}
              />
              {fieldErrors.recaptcha ? (
                <p className="text-xs font-medium text-rose-500">
                  {fieldErrors.recaptcha}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            {onBack ? (
              <button
                type="button"
                disabled={loading}
                onClick={onBack}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>
                  {text("forgotResetStep.backButton", fallbackStep.backButton)}
                </span>
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-sm"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {loading
                  ? text("forgotResetStep.submitLoading", fallbackStep.submitLoading)
                  : text("forgotResetStep.submitIdle", fallbackStep.submitIdle)}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}