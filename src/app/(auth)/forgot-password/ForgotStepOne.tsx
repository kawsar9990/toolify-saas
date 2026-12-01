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
}

export default function ForgotEmailStep({
  email,
  onEmailChange,
  onCaptchaValidChange,
  captchaError,
  loading,
  onSubmit,
}: ForgotEmailStepProps) {
  const { text } = useAppTranslation(NS);

  const stepText = FALLBACK_FORGOT_CAPTCHA.forgotEmailStep;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {text("forgotEmailStep.title", stepText.title)}
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">
          {text("forgotEmailStep.subtitle", stepText.subtitle)}
        </p>
      </div>


      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="forgot-step1-email"
            className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
          >
            {text("forgotEmailStep.emailLabel", stepText.emailLabel)}
          </label>
          <div className="relative">
            <input
              id="forgot-step1-email"
              type="email"
              required
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder={text(
                "forgotEmailStep.emailPlaceholder",
                stepText.emailPlaceholder
              )}
              className="w-full h-11 px-3.5 pr-11 rounded-xl text-sm bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
            />
            <Mail className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>


        <TextCaptcha onValidChange={onCaptchaValidChange} error={captchaError} />


        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-teal-600/20 transition-all cursor-pointer"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>
            {loading
              ? text("forgotEmailStep.loadingText", stepText.loadingText)
              : text("forgotEmailStep.submitText", stepText.submitText)}
          </span>
        </button>
      </form>


      <div className="pt-1 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{text("forgotEmailStep.backToLogin", stepText.backToLogin)}</span>
        </Link>
      </div>
    </div>
  );
}