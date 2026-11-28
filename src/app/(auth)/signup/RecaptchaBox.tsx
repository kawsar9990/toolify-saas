"use client";

import { useEffect, useRef } from "react";
import type { SignupState } from "./useSignup";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_STEP_TWO } from "@/data/auth/signup-step-two.fallback";

const NS = "signuptwo";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => number;
    };
  }
}

const RECAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

type RecaptchaBoxProps = Pick<
  SignupState,
  | "setRecaptchaChecked"
  | "setRecaptchaToken"
  | "setFieldErrors"
>;

export default function RecaptchaBox({
  setRecaptchaChecked,
  setRecaptchaToken,
  setFieldErrors,
}: RecaptchaBoxProps) {
  const { text } = useAppTranslation(NS);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY || !containerRef.current) return;

    let cancelled = false;

    const renderWidget = () => {
      if (
        cancelled ||
        !window.grecaptcha ||
        !containerRef.current ||
        widgetIdRef.current !== null
      ) {
        return;
      }

      window.grecaptcha.ready(() => {
        if (
          cancelled ||
          !window.grecaptcha ||
          !containerRef.current ||
          widgetIdRef.current !== null
        ) {
          return;
        }

        widgetIdRef.current = window.grecaptcha.render(
          containerRef.current,
          {
            sitekey: RECAPTCHA_SITE_KEY,

            callback: (token: string) => {
              setRecaptchaToken(token);
              setRecaptchaChecked(Boolean(token));

              setFieldErrors((prev) => ({
                ...prev,
                recaptcha: "",
              }));
            },

            "expired-callback": () => {
              setRecaptchaToken("");
              setRecaptchaChecked(false);

              setFieldErrors((prev) => ({
                ...prev,
                recaptcha: text(
                  "errors.recaptchaExpired",
                  FALLBACK_STEP_TWO.errors.recaptchaExpired
                ),
              }));
            },

            "error-callback": () => {
              setRecaptchaToken("");
              setRecaptchaChecked(false);

              setFieldErrors((prev) => ({
                ...prev,
                recaptcha: text(
                  "errors.recaptchaError",
                  FALLBACK_STEP_TWO.errors.recaptchaError
                ),
              }));
            },
          }
        );
      });
    };

    const existingScript = document.querySelector(
      'script[src^="https://www.google.com/recaptcha/api.js"]'
    ) as HTMLScriptElement | null;

    if (window.grecaptcha?.render) {
      renderWidget();
      return () => {
        cancelled = true;
      };
    }

    if (existingScript) {
      existingScript.addEventListener("load", renderWidget);
      return () => {
        cancelled = true;
        existingScript.removeEventListener("load", renderWidget);
      };
    }

    const script = document.createElement("script");

    script.src =
      "https://www.google.com/recaptcha/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;

    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.onload = null;
    };
  }, [
    setFieldErrors,
    setRecaptchaChecked,
    setRecaptchaToken,
    text,
  ]);

  if (!RECAPTCHA_SITE_KEY) {
    return (
      <p className="py-2 text-xs text-rose-500">
        {text(
          "errors.missingRecaptchaSiteKey",
          FALLBACK_STEP_TWO.errors.missingRecaptchaSiteKey
        )}
      </p>
    );
  }

  return (
    <div
      id="signup-recaptcha-box"
      className="w-full flex justify-start items-center"
    >
      <div className="w-[322px] h-[78px] max-w-full overflow-visible">
        <div
          ref={containerRef}
          className="origin-left"
          style={{
            transform: "scaleX(1.06)",
            transformOrigin: "left center",
          }}
        />
      </div>
    </div>
  );
}