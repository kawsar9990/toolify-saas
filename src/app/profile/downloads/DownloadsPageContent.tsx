"use client";

import { InstallAppSection } from "./InstallAppSection";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_DOWNLOADS } from "@/data/profile/downloads.fallback";

const NS = "downloads";

interface DownloadsPageContentProps {
  onDownloadAction?: () => void | Promise<void>;
  downloadLabel?: string;
  downloadHref?: string;
  isBusy?: boolean;
}

export function DownloadsPageContent({
  onDownloadAction,
  downloadLabel,
  downloadHref,
  isBusy = false,
}: DownloadsPageContentProps) {
  const { text } = useAppTranslation(NS);

  const resolvedDownloadLabel =
    downloadLabel ??
    text("page.downloadLabel", FALLBACK_DOWNLOADS.page.downloadLabel);

  return (
    <main className="w-full space-y-5">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
          {text("page.title", FALLBACK_DOWNLOADS.page.title)}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          {text("page.subtitle", FALLBACK_DOWNLOADS.page.subtitle)}
        </p>
      </div>

      <div className="space-y-6">
        <InstallAppSection
          onDownloadAction={onDownloadAction}
          downloadLabel={resolvedDownloadLabel}
          downloadHref={downloadHref}
          isBusy={isBusy}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {text(
                "features.instant.title",
                FALLBACK_DOWNLOADS.features.instant.title
              )}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {text(
                "features.instant.description",
                FALLBACK_DOWNLOADS.features.instant.description
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {text(
                "features.organized.title",
                FALLBACK_DOWNLOADS.features.organized.title
              )}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {text(
                "features.organized.description",
                FALLBACK_DOWNLOADS.features.organized.description
              )}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}