"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { TURNSTILE_SITE_KEY, useLogin } from "./useLogin";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_LOGIN } from "@/data/auth/login.fallback";

const NS = "login";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "compact" | "flexible";
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

export default function LoginPage() {
  const { text } = useAppTranslation(NS);

  const {
    email,
    setEmail,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    showEmail,
    showPassword,
    setShowPassword,
    turnstileError,
    isSubmitting,
    getMaskedEmail,
    handleTurnstileSuccess,
    handleTurnstileExpire,
    handleTurnstileError,
    handleLoginSubmit,
    handleGoogleLogin,
  } = useLogin();

  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileContainerRef.current) return;

    const mountWidget = () => {
      if (
        !window.turnstile ||
        !turnstileContainerRef.current ||
        widgetIdRef.current
      ) {
        return;
      }

      widgetIdRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "auto",
          size: "flexible",
          callback: handleTurnstileSuccess,
          "expired-callback": handleTurnstileExpire,
          "error-callback": handleTurnstileError,
        }
      );
    };

    const existingScript = document.querySelector(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    ) as HTMLScriptElement | null;

    if (window.turnstile?.render) {
      mountWidget();
    } else if (existingScript) {
      existingScript.addEventListener("load", mountWidget);
    } else {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = mountWidget;
      document.head.appendChild(script);
    }

    return () => {
      if (existingScript) {
        existingScript.removeEventListener("load", mountWidget);
      }
      if (widgetIdRef.current && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [handleTurnstileSuccess, handleTurnstileExpire, handleTurnstileError]);



return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {text("title", FALLBACK_LOGIN.title)}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {text("subtitle", FALLBACK_LOGIN.subtitle)}
        </p>
      </div>

      <form onSubmit={handleLoginSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            {text("fields.emailLabel", FALLBACK_LOGIN.fields.emailLabel)}
          </label>
          <div className="relative">
            <input
              id="email"
              type="email"
              required
              value={showEmail ? email : getMaskedEmail(email)}
              onChange={(e) => {
                if (showEmail) setEmail(e.target.value);
              }}
              readOnly={!showEmail}
              placeholder={text(
                "fields.emailPlaceholder",
                FALLBACK_LOGIN.fields.emailPlaceholder
              )}
              className="w-full h-11 px-3.5 pr-11 rounded-xl text-sm bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
            />
          </div>
        </div>


        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            {text("fields.passwordLabel", FALLBACK_LOGIN.fields.passwordLabel)}
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={text(
                "fields.passwordPlaceholder",
                FALLBACK_LOGIN.fields.passwordPlaceholder
              )}
              className="w-full h-11 px-3.5 pr-11 rounded-xl text-sm bg-white dark:bg-[#131926] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? text(
                      "actions.hidePasswordAria",
                      FALLBACK_LOGIN.actions.hidePasswordAria
                    )
                  : text(
                      "actions.showPasswordAria",
                      FALLBACK_LOGIN.actions.showPasswordAria
                    )
              }
              title={
                showPassword
                  ? text(
                      "actions.hidePasswordAria",
                      FALLBACK_LOGIN.actions.hidePasswordAria
                    )
                  : text(
                      "actions.showPasswordAria",
                      FALLBACK_LOGIN.actions.showPasswordAria
                    )
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors p-1 cursor-pointer"
            >
              {showPassword ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-violet-600 focus:ring-violet-500/40 bg-white dark:bg-[#131926] cursor-pointer accent-violet-600"
            />
            <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
              {text("fields.rememberMe", FALLBACK_LOGIN.fields.rememberMe)}
            </span>
          </label>

          <Link
            href="/forgot-password"
            className="text-xs sm:text-sm font-medium text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 underline-offset-4 hover:underline transition-colors"
          >
            {text("fields.forgotPassword", FALLBACK_LOGIN.fields.forgotPassword)}
          </Link>
        </div>



        <div className="pt-1 space-y-1.5 w-full">
          {TURNSTILE_SITE_KEY ? (
            <div
              id="cf-turnstile-container"
              ref={turnstileContainerRef}
              className="w-full min-h-[65px]"
            />
          ) : (
            <p className="text-xs text-rose-500">
              {text(
                "errors.missingTurnstileSiteKey",
                FALLBACK_LOGIN.errors.missingTurnstileSiteKey
              )}
            </p>
          )}
          {turnstileError && (
            <p className="text-xs font-medium text-rose-500">{turnstileError}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 active:scale-[0.99] shadow-lg shadow-violet-600/20 transition-all cursor-pointer"
        >
          {isSubmitting
            ? text("actions.submitLoading", FALLBACK_LOGIN.actions.submitLoading)
            : text("actions.submitIdle", FALLBACK_LOGIN.actions.submitIdle)}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        <span className="shrink mx-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {text("actions.dividerOr", FALLBACK_LOGIN.actions.dividerOr)}
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="w-full h-11 rounded-xl font-medium text-sm bg-white dark:bg-[#131926] hover:bg-slate-100 dark:hover:bg-[#1A2234] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.2 7.24 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H1.01C.37 7.45 0 8.89 0 10.42s.37 2.97 1.01 4.25l4.01-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
          />
        </svg>
        <span>
          {text("actions.googleContinue", FALLBACK_LOGIN.actions.googleContinue)}
        </span>
      </button>

      <p className="text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400 pt-1">
        {text("actions.newHerePrefix", FALLBACK_LOGIN.actions.newHerePrefix)}{" "}
        <Link
          href="/signup"
          className="font-semibold hover:underline text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
        >
          {text(
            "actions.createAccountLink",
            FALLBACK_LOGIN.actions.createAccountLink
          )}
        </Link>
      </p>
    </div>
  );
}