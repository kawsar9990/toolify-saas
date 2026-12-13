"use client";

import { useEffect } from "react";


export const PWA_INSTALLED_STORAGE_KEY = "toolify_pwa_installed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent;
  }
}

export function markPwaAsInstalled() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PWA_INSTALLED_STORAGE_KEY, "true");
  } catch {
  }
  window.__deferredPwaPrompt = undefined;
  window.dispatchEvent(new Event("toolify-pwa-installed"));
}

export function PwaRegister() {
  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      window.__deferredPwaPrompt = event as BeforeInstallPromptEvent;
      window.dispatchEvent(new Event("toolify-pwa-prompt-ready"));
    };

    const handleAppInstalled = () => {
      markPwaAsInstalled();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  return null;
}