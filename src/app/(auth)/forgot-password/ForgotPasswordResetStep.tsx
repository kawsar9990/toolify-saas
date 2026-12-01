"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import RecaptchaBox from "../signup/RecaptchaBox";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_FORGOT_RESET } from "@/data/auth/forgotReset.fallback";
import type { ForgotResetValidationMessages } from "@/types/auth/forgot-reset.types";

const NS = "forgotreset";

const BN_VALIDATION_DEFAULTS: ForgotResetValidationMessages = {
  required: "পাসওয়ার্ড আবশ্যক।",
  minLength: "কমপক্ষে ৮টি অক্ষর দিতে হবে।",
  uppercase: "অন্তত একটি বড় হাতের অক্ষর (A-Z) দিন।",
  lowercase: "অন্তত একটি ছোট হাতের অক্ষর (a-z) দিন।",
  number: "অন্তত একটি সংখ্যা (0-9) দিন।",
};

export function validateNewPassword(
  password: string,
  messages: ForgotResetValidationMessages = BN_VALIDATION_DEFAULTS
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
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">
          {text("forgotResetStep.title", fallbackStep.title)}
        </h2>
        {email ? (
          <p className="text-sm text-slate-500 mt-1">
            {text("forgotResetStep.subtitlePrefix", fallbackStep.subtitlePrefix)}{" "}
            <span className="font-medium">{email}</span>
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="forgot-new-password"
          className="block text-sm font-medium mb-1"
        >
          {text("forgotResetStep.newPasswordLabel", fallbackStep.newPasswordLabel)}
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
            className="w-full rounded-lg border px-3 py-2 pr-10 text-sm outline-none focus:ring-2"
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
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer disabled:opacity-50"
          >
            {showNewPassword ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="forgot-confirm-password"
          className="block text-sm font-medium mb-1"
        >
          {text(
            "forgotResetStep.confirmPasswordLabel",
            fallbackStep.confirmPasswordLabel
          )}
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
            className="w-full rounded-lg border px-3 py-2 pr-10 text-sm outline-none focus:ring-2"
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
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer disabled:opacity-50"
          >
            {showConfirmPassword ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {onRecaptchaChange ? (
        <div className="pt-1 space-y-1">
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

      <div className="flex items-center gap-3 pt-1">
        {onBack ? (
          <button
            type="button"
            disabled={loading}
            onClick={onBack}
            className="rounded-lg border px-4 py-2.5 text-sm font-medium disabled:opacity-50 cursor-pointer"
          >
            {text("forgotResetStep.backButton", fallbackStep.backButton)}
          </button>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium disabled:opacity-50 dark:bg-white dark:text-slate-900 cursor-pointer"
        >
          {loading
            ? text("forgotResetStep.submitLoading", fallbackStep.submitLoading)
            : text("forgotResetStep.submitIdle", fallbackStep.submitIdle)}
        </button>
      </div>
    </form>
  );
}