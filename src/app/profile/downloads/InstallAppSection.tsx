"use client";

import { useEffect, useState } from "react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_DOWNLOADS } from "@/data/profile/downloads.fallback";
import {
  markPwaAsInstalled,
  PWA_INSTALLED_STORAGE_KEY,
} from "@/components/PWA/PwaRegister";

const NS = "downloads";
const F = FALLBACK_DOWNLOADS.install;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export interface InstallAppSectionProps {
  onDownloadAction?: () => void | Promise<void>;
  downloadLabel?: string;
  downloadHref?: string;
  isBusy?: boolean;
}

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as NavigatorWithStandalone;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function InstallAppSection({
  onDownloadAction,
  downloadLabel,
  downloadHref,
  isBusy = false,
}: InstallAppSectionProps) {
  const { text } = useAppTranslation(NS);
  const resolvedDownloadLabel =
    downloadLabel ?? text("install.downloadLabel", F.downloadLabel);

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window === "undefined" ? null : window.__deferredPwaPrompt ?? null
    );
  const [isInstalled, setIsInstalled] = useState(() => isRunningStandalone());
  const [isIos, setIsIos] = useState(() => {
    if (typeof window === "undefined") return false;

    const nav = window.navigator as NavigatorWithStandalone;
    const ua = nav.userAgent.toLowerCase();
    return (
      /iphone|ipad|ipod/.test(ua) &&
      !("MSStream" in (window as unknown as Record<string, unknown>))
    );
  });
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [showManualInstallTip, setShowManualInstallTip] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const syncInstalledStateWithEnvironment = () => {
    const standalone = isRunningStandalone();

    if (standalone) {
      markPwaAsInstalled();
      setIsInstalled(true);
      return;
    }


    try {
      window.localStorage.removeItem(PWA_INSTALLED_STORAGE_KEY);
    } catch {
    }
    setIsInstalled(false);
  };

  useEffect(() => {
    const syncTimer = window.setTimeout(syncInstalledStateWithEnvironment, 0);

    const syncPrompt = () => {
      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt);
        setShowManualInstallTip(false);
      }
    };

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__deferredPwaPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      setIsInstalled(false);
      setShowManualInstallTip(false);
    };

    const handleAppInstalled = () => {
      markPwaAsInstalled();
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIosGuide(false);
      setShowManualInstallTip(false);
      setIsInstalling(false);
      setActionError(null);
    };

    const handleFocusOrVisibility = () => {
      if (document.visibilityState === "visible") {
        syncInstalledStateWithEnvironment();
      }
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === PWA_INSTALLED_STORAGE_KEY) {
        setIsInstalled(event.newValue === "true");
      }
    };

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        markPwaAsInstalled();
        setIsInstalled(true);
      } else {
        syncInstalledStateWithEnvironment();
      }
    };

    window.addEventListener("toolify-pwa-prompt-ready", syncPrompt);
    window.addEventListener("toolify-pwa-installed", handleAppInstalled);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("focus", handleFocusOrVisibility);
    document.addEventListener("visibilitychange", handleFocusOrVisibility);
    window.addEventListener("storage", handleStorageChange);
    mediaQuery.addEventListener("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener("toolify-pwa-prompt-ready", syncPrompt);
      window.removeEventListener("toolify-pwa-installed", handleAppInstalled);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("focus", handleFocusOrVisibility);
      document.removeEventListener("visibilitychange", handleFocusOrVisibility);
      window.removeEventListener("storage", handleStorageChange);
      mediaQuery.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  const handleInstallClick = async () => {
    setActionError(null);

    const activePrompt = deferredPrompt ?? window.__deferredPwaPrompt;

    if (activePrompt) {
      try {
        setIsInstalling(true);
        await activePrompt.prompt();
        const choice = await activePrompt.userChoice;
        if (choice.outcome === "accepted") {
          markPwaAsInstalled();
          setDeferredPrompt(null);
          setIsInstalled(true);
          setShowManualInstallTip(false);
        }
      } catch {
        setActionError(
          text("install.errors.installPrompt", F.errors.installPrompt)
        );
      } finally {
        setIsInstalling(false);
      }
      return;
    }

    if (isIos) {
      setShowIosGuide((prev) => !prev);
      return;
    }

    setShowManualInstallTip((prev) => !prev);
  };

  const handleDownloadClick = async () => {
    if (!onDownloadAction) return;
    setActionError(null);
    try {
      await onDownloadAction();
    } catch {
      setActionError(text("install.errors.download", F.errors.download));
    }
  };

  return (
    <section
      aria-label={text("install.ariaLabel", F.ariaLabel)}
      className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            {text("install.badge", F.badge)}
          </span>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-xl">
            {text("install.title", F.title)}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {text("install.description", F.description)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isInstalled ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {text("install.installed", F.installed)}
            </span>
          ) : deferredPrompt ? (
            <button
              type="button"
              onClick={handleInstallClick}
              disabled={isInstalling}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {isInstalling
                ? text("install.installing", F.installing)
                : text("install.installBtn", F.installBtn)}
            </button>
          ) : isIos ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {showIosGuide
                ? text("install.iosHide", F.iosHide)
                : text("install.iosBtn", F.iosBtn)}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {text("install.installNow", F.installNow)}
            </button>
          )}

          {onDownloadAction ? (
            <button
              type="button"
              onClick={handleDownloadClick}
              disabled={isBusy}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {isBusy
                ? text("install.preparing", F.preparing)
                : resolvedDownloadLabel}
            </button>
          ) : downloadHref ? (
            <a
              href={downloadHref}
              download
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {resolvedDownloadLabel}
            </a>
          ) : null}
        </div>
      </div>

      {isIos && showIosGuide && !isInstalled && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {text("install.iosGuide.before", F.iosGuide.before)}
          <strong>{text("install.iosGuide.share", F.iosGuide.share)}</strong>
          {text("install.iosGuide.middle", F.iosGuide.middle)}
          <strong>
            {text("install.iosGuide.addToHome", F.iosGuide.addToHome)}
          </strong>
          {text("install.iosGuide.afterMiddle", F.iosGuide.afterMiddle)}
          <strong>{text("install.iosGuide.add", F.iosGuide.add)}</strong>
          {text("install.iosGuide.end", F.iosGuide.end)}
        </div>
      )}

      {!isIos && showManualInstallTip && !isInstalled && (
      <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3.5 text-xs leading-relaxed text-slate-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-slate-200">
        Open your browser menu (<strong>⋮</strong>) and choose{" "}
        <strong>Install Toolify</strong> or <strong>Add to Home screen</strong>{" "}
        if the popup does not appear automatically.
      </div>
    )}
      {actionError && (
        <p
          role="alert"
          className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {actionError}
        </p>
      )}
    </section>
  );
}