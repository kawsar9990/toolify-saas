"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import TextCaptcha from "@/components/auth/TextCaptcha";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_FORGOT_CAPTCHA } from "@/data/auth/forgotCaptcha.fallback";

const NS = "forgotcaptcha";

interface ForgotEmailStepProps {
  email: string;
  onEmailChange: (val: string) => void;
  onCaptchaValidChange: (valid: boolean) => void;
  captchaError?: string | null;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  backHref?: string;
  backLabel?: string;
}

export default function ForgotEmailStep({
  email,
  onEmailChange,
  onCaptchaValidChange,
  captchaError,
  loading,
  onSubmit,
  backHref = "/profile/security",
  backLabel = "Back to Security",
}: ForgotEmailStepProps) {
  const { text } = useAppTranslation(NS);
  const stepText = FALLBACK_FORGOT_CAPTCHA.forgotEmailStep;


return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="forgot-step1-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {text("forgotEmailStep.emailLabel", stepText.emailLabel)}
            </label>

            <div className="relative">
              <input
                id="forgot-step1-email"
                type="email"
                required
                disabled={loading}
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder={text(
                  "forgotEmailStep.emailPlaceholder",
                  stepText.emailPlaceholder
                )}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-11 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-blue-500"
              />
              <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="pt-0.5">
            <TextCaptcha
              onValidChange={onCaptchaValidChange}
              error={captchaError}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={backHref}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white sm:justify-start sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{backLabel}</span>
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-sm"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {loading
                  ? text("forgotEmailStep.loadingText", stepText.loadingText)
                  : text("forgotEmailStep.submitText", stepText.submitText)}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}