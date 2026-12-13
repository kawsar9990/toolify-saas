"use client";

import  { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Cookie, X } from "lucide-react";
import type {
  CookieConsentProps,
  CookieConsentState,
  CookieDecisionType,
} from "@/types/Popup/cookie";

const STORAGE_KEY = "toolify_cookie_consent_v1";
const TWO_MINUTES_MS = 120_000;


declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function applyCookiePreferences(state: CookieConsentState): void {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer ?? [];

  if (state.analytics) {
    window.dataLayer.push({
      event: "toolify_cookie_consent_granted",
      analytics_storage: "granted",
    });
  } else {
    window.dataLayer.push({
      event: "toolify_cookie_consent_denied",
      analytics_storage: "denied",
    });

    const cookies = document.cookie.split(";");
    for (const rawCookie of cookies) {
      const eqPos = rawCookie.indexOf("=");
      const name = (eqPos > -1 ? rawCookie.slice(0, eqPos) : rawCookie).trim();
      if (!name || name === STORAGE_KEY) continue;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    }
  }
}

export default function CookieConsent({
  delayMs = TWO_MINUTES_MS,
  privacyUrl = "/privacy-policy",
  onConsentChange,
}: CookieConsentProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedRaw = window.localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as CookieConsentState;
        if (typeof parsed.analytics === "boolean") {
          applyCookiePreferences(parsed);
          return;
        }
      }
    } catch {
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs]);

  const handleDecision = useCallback(
    (decision: CookieDecisionType) => {
      const nextState: CookieConsentState = {
        essential: true,
        analytics: decision === "all",
        timestamp: Date.now(),
      };

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
      }

      applyCookiePreferences(nextState);
      onConsentChange?.(nextState, decision);
      setIsOpen(false);
    },
    [onConsentChange]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          key="toolify-cookie-banner"
          aria-label="Cookie consent"
          initial={{ opacity: 0, x: 110, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 110, scale: 0.96 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 26,
            mass: 0.9,
          }}
          className="fixed right-5 bottom-5 z-50 w-[92vw] max-w-[380px] rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-[#141416] dark:shadow-2xl dark:shadow-black/60"
        >
    
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400">
                <Cookie className="h-5 w-5" />
              </div>
              <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                We love cookies
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleDecision("reject")}
              aria-label="Close cookie notice"
              className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

   
          <p className="mt-3 text-[13px] leading-[1.6] text-zinc-600 dark:text-zinc-400">
            We use cookies to improve your experience, analyze site traffic, and
            keep Toolify running smoothly. See our{" "}
            <a
              href={privacyUrl}
              className="cursor-pointer font-medium text-amber-600 underline decoration-amber-500/40 underline-offset-2 transition-colors hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300"
            >
              Privacy Policy
            </a>
            .
          </p>

     
          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDecision("reject")}
              className="flex-1 cursor-pointer rounded-xl border border-zinc-300 bg-transparent px-4 py-2.5 text-[13px] font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Reject
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleDecision("all")}
              className="flex-1 cursor-pointer rounded-xl bg-[#e8a32a] px-4 py-2.5 text-[13px] font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-[#d9941e] dark:bg-[#e8a32a] dark:text-zinc-950 dark:hover:bg-[#f0ae38]"
            >
              Accept cookies
            </motion.button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}