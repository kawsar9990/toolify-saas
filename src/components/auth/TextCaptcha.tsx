"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  loadCaptchaEnginge,
  LoadCanvasTemplateNoReload,
  validateCaptcha,
} from "react-simple-captcha";
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_FORGOT_CAPTCHA } from "@/data/auth/forgotCaptcha.fallback";
import type { TextCaptchaProps } from "@/types/auth/text-captcha.types";

const NS = "forgotcaptcha";

export default function TextCaptcha({
  onValidChange,
  length = 6,
  error,
}: TextCaptchaProps) {
  const { text } = useAppTranslation(NS);

  const label = text(
    "textCaptcha.label",
    FALLBACK_FORGOT_CAPTCHA.textCaptcha.label
  );
  const placeholder = text(
    "textCaptcha.placeholder",
    FALLBACK_FORGOT_CAPTCHA.textCaptcha.placeholder
  );
  const matchedLabel = text(
    "textCaptcha.matched",
    FALLBACK_FORGOT_CAPTCHA.textCaptcha.matched
  );
  const reloadTitle = text(
    "textCaptcha.reloadTitle",
    FALLBACK_FORGOT_CAPTCHA.textCaptcha.reloadTitle
  );

  const [typedValue, setTypedValue] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const initCaptcha = useCallback(() => {
    setTypedValue("");
    setIsVerified(false);
    onValidChange(false);
    loadCaptchaEnginge(length, "#131926", "#F8FAFC", "upper");
  }, [length, onValidChange]);

  useEffect(() => {
    loadCaptchaEnginge(length, "#131926", "#F8FAFC", "upper");
  }, [length]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(0, length);
    setTypedValue(val);

    const matched = validateCaptcha(val, false);
    setIsVerified(matched);
    onValidChange(matched);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="simple-captcha-input"
          className="block text-xs font-semibold capitalize tracking-wider text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        {isVerified && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {matchedLabel}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-11 min-w-[165px] px-2 rounded-xl border border-violet-500/30 bg-[#131926] flex items-center justify-center overflow-hidden select-none">
            <LoadCanvasTemplateNoReload />
          </div>

          <button
            type="button"
            onClick={initCaptcha}
            title={reloadTitle}
            aria-label={reloadTitle}
            className="h-11 w-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] hover:bg-slate-100 dark:hover:bg-[#1A2234] flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        <input
          id="simple-captcha-input"
          type="text"
          value={typedValue}
          onChange={handleChange}
          maxLength={length}
          autoComplete="off"
          placeholder={placeholder}
          className={`w-full h-11 px-3.5 rounded-xl text-sm font-mono tracking-widest bg-white dark:bg-[#131926] border text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
            error
              ? "border-rose-500 focus:ring-rose-500/30 focus:border-rose-500"
              : isVerified
              ? "border-emerald-500 focus:ring-emerald-500/30 focus:border-emerald-500"
              : "border-slate-200 dark:border-slate-800 focus:ring-violet-500/40 focus:border-violet-500"
          }`}
        />
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-500 pt-0.5">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}