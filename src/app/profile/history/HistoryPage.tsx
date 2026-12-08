"use client";

import  { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Ban,
  Download,
  MailCheck,
  Trash2,
  Clock,
  HardDrive,
  ChevronDown,
  Loader2,
  History as HistoryIcon,
  Info,
} from "lucide-react";
import {
  fetchUserHistoryAction,
  deleteSingleHistoryAction,
  clearAllUserHistoryAction,
  type UserHistoryItem,
} from "@/app/actions/history";
import { useSwal } from "@/context/SwalContext";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_HISTORY } from "@/data/profile/history.fallback";
import type { HistoryRelativeTimeContent } from "@/types/profile/history.types";

const NS = "history";
const PAGE_SIZE = 8;

function formatRelativeTime(
  isoDate: string,
  t: (key: string, fallback: string) => string,
  relFallback: HistoryRelativeTimeContent
): string {
  const date = new Date(isoDate);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSec < 60) {
    return t("historyPage.relativeTime.justNow", relFallback.justNow);
  }
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) {
    return t("historyPage.relativeTime.minutesAgo", relFallback.minutesAgo).replace(
      "{{count}}",
      String(mins)
    );
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return t("historyPage.relativeTime.hoursAgo", relFallback.hoursAgo).replace(
      "{{count}}",
      String(hours)
    );
  }
  const days = Math.floor(hours / 24);
  if (days < 30) {
    return t("historyPage.relativeTime.daysAgo", relFallback.daysAgo).replace(
      "{{count}}",
      String(days)
    );
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getHistoryVisuals(
  item: UserHistoryItem,
  t: (key: string, fallback: string) => string,
  badgeFallback: typeof FALLBACK_HISTORY.historyPage.badges
) {
  if (item.category === "downloads") {
    return {
      icon: Download,
      badgeLabel: t("historyPage.badges.download", badgeFallback.download),
      iconWrap:
        "bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400 border-sky-500/20",
      badgeStyle:
        "bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 border-sky-500/20",
    };
  }

  if (item.category === "newsletter" || item.category === "tool_usage") {
    return {
      icon: MailCheck,
      badgeLabel: t("historyPage.badges.newsletter", badgeFallback.newsletter),
      iconWrap:
        "bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400 border-violet-500/20",
      badgeStyle:
        "bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 border-violet-500/20",
    };
  }

  if (item.status === "blocked") {
    return {
      icon: Ban,
      badgeLabel: t("historyPage.badges.blocked", badgeFallback.blocked),
      iconWrap:
        "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 border-rose-500/20",
      badgeStyle:
        "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 border-rose-500/20",
    };
  }

  if (item.status === "failed") {
    return {
      icon: ShieldAlert,
      badgeLabel: t(
        "historyPage.badges.securityAlert",
        badgeFallback.securityAlert
      ),
      iconWrap:
        "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 border-amber-500/20",
      badgeStyle:
        "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border-amber-500/20",
    };
  }

  return {
    icon: ShieldCheck,
    badgeLabel: t("historyPage.badges.security", badgeFallback.security),
    iconWrap:
      "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 border-emerald-500/20",
    badgeStyle:
      "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-500/20",
  };
}

export default function HistoryPage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_HISTORY.historyPage;
  const { showConfirmation, showSuccess, showError } = useSwal();
  const [items, setItems] = useState<UserHistoryItem[]>([]);
  const [, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [clearingAll, setClearingAll] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchUserHistoryAction({ offset: 0, limit: PAGE_SIZE })
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setItems(res.items);
          setTotal(res.total);
          setHasMore(res.hasMore);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setInitialLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    const res = await fetchUserHistoryAction({
      offset: items.length,
      limit: PAGE_SIZE,
    });

    if (res.ok) {
      setItems((prev) => {
        const existingIds = new Set(prev.map((i) => i.id));
        const nextUnique = res.items.filter((i) => !existingIds.has(i.id));
        return [...prev, ...nextUnique];
      });
      setTotal(res.total);
      setHasMore(res.hasMore);
    }
    setLoadingMore(false);
  };

  const handleDeleteSingle = async (item: UserHistoryItem) => {
    const confirmText = text(
      "historyPage.alerts.deleteSingleText",
      pageText.alerts.deleteSingleText
    ).replace("{{title}}", item.title);

    const confirmed = await showConfirmation({
      title: text(
        "historyPage.alerts.deleteSingleTitle",
        pageText.alerts.deleteSingleTitle
      ),
      text: confirmText,
      confirmButtonText: text(
        "historyPage.alerts.deleteSingleConfirm",
        pageText.alerts.deleteSingleConfirm
      ),
    });

    if (!confirmed) return;
    setDeletingId(item.id);
    const res = await deleteSingleHistoryAction(item.id);

    if (res.ok) {
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      setTotal((prev) => Math.max(0, prev - 1));
      showSuccess(
        text(
          "historyPage.alerts.deleteSingleSuccessTitle",
          pageText.alerts.deleteSingleSuccessTitle
        ),
        text(
          "historyPage.alerts.deleteSingleSuccessText",
          pageText.alerts.deleteSingleSuccessText
        )
      );
    } else {
      showError(
        text("historyPage.alerts.errorTitle", pageText.alerts.errorTitle),
        res.error ||
          text(
            "historyPage.alerts.deleteSingleErrorText",
            pageText.alerts.deleteSingleErrorText
          )
      );
    }
    setDeletingId(null);
  };

  const handleClearAll = async () => {
    if (items.length === 0 || clearingAll) return;

    const confirmed = await showConfirmation({
      title: text(
        "historyPage.alerts.clearAllTitle",
        pageText.alerts.clearAllTitle
      ),
      text: text(
        "historyPage.alerts.clearAllText",
        pageText.alerts.clearAllText
      ),
      confirmButtonText: text(
        "historyPage.alerts.clearAllConfirm",
        pageText.alerts.clearAllConfirm
      ),
    });

    if (!confirmed) return;
    setClearingAll(true);
    const res = await clearAllUserHistoryAction();
    if (res.ok) {
      setItems([]);
      setTotal(0);
      setHasMore(false);
      showSuccess(
        text(
          "historyPage.alerts.clearAllSuccessTitle",
          pageText.alerts.clearAllSuccessTitle
        ),
        text(
          "historyPage.alerts.clearAllSuccessText",
          pageText.alerts.clearAllSuccessText
        )
      );
    } else {
      showError(
        text("historyPage.alerts.errorTitle", pageText.alerts.errorTitle),
        res.error ||
          text(
            "historyPage.alerts.clearAllErrorText",
            pageText.alerts.clearAllErrorText
          )
      );
    }

    setClearingAll(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5">
  
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 border border-blue-500/20">
            <HistoryIcon className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>

          <div>
            <h1 className="text-sm sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {text("historyPage.title", pageText.title)}
            </h1>

            <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {text("historyPage.subtitle", pageText.subtitle)}
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            disabled={clearingAll}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition disabled:opacity-50 cursor-pointer"
          >
            {clearingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}

            <span>
              {text("historyPage.clearAllButton", pageText.clearAllButton)}
            </span>
          </button>
        )}
      </div>

      
      <div className="flex items-center gap-2.5 rounded-xl border border-amber-200/80 dark:border-amber-500/20 bg-amber-50/70 dark:bg-amber-500/10 px-3.5 py-2.5 text-[10px] sm:text-xs text-amber-800 dark:text-amber-300">
        <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>
          {text("historyPage.retentionBefore", pageText.retentionBefore)}{" "}
          <strong className="font-semibold">
            {text("historyPage.retentionHighlight", pageText.retentionHighlight)}
          </strong>
          {text("historyPage.retentionAfter", pageText.retentionAfter)}
        </span>
      </div>

    
      {initialLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="h-10 w-10 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                </div>
                <div className="h-4 w-14 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 px-4 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 mb-3">
            <HistoryIcon className="h-6 w-6" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {text("historyPage.emptyTitle", pageText.emptyTitle)}
          </h3>
          <p className="mt-1 max-w-sm text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            {text("historyPage.emptySubtitle", pageText.emptySubtitle)}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const visuals = getHistoryVisuals(item, text, pageText.badges);
            const IconComponent = visuals.icon;
            const isDeleting = deletingId === item.id;
            const deleteAriaLabel = text(
              "historyPage.deleteLogAriaLabel",
              pageText.deleteLogAriaLabel
            );

            return (
              <div
                key={item.id}
                className="group relative rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-3 sm:p-4 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
                 
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <div
                      className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border ${visuals.iconWrap}`}
                    >
                      <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <h3 className="text-[13px] sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-words">
                          {item.title}
                        </h3>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] sm:text-[11px] font-medium shrink-0 ${visuals.badgeStyle}`}
                        >
                          {visuals.badgeLabel}
                        </span>
                      </div>

                      <p className="mt-1 text-[10px] sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed break-words">
                        {item.summary}
                      </p>

                      {item.file_size && (
                        <div className="mt-2 flex items-center text-[11px] text-zinc-500 dark:text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <HardDrive className="h-3 w-3" />
                            {item.file_size}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  
                  <div className="flex items-center justify-between sm:justify-end gap-2 pl-[46px] sm:pl-0 pt-1 sm:pt-0 border-t border-zinc-100 dark:border-zinc-800/70 sm:border-0 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                      <Clock className="h-3 w-3 shrink-0" />
                      {formatRelativeTime(
                        item.created_at,
                        text,
                        pageText.relativeTime
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteSingle(item)}
                      disabled={isDeleting}
                      aria-label={deleteAriaLabel}
                      title={deleteAriaLabel}
                      className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 transition disabled:opacity-50 cursor-pointer"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin text-rose-500" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

    
          {hasMore && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 shadow-sm transition disabled:opacity-60 cursor-pointer"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {text(
                        "historyPage.loadingMoreText",
                        pageText.loadingMoreText
                      )}
                    </span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    <span>
                      {text("historyPage.loadMoreText", pageText.loadMoreText)}
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}