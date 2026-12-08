import type { HistoryI18nData } from "@/types/profile/history.types";

export const FALLBACK_HISTORY: HistoryI18nData = {
  historyPage: {
    title: "Activity & Security History",
    subtitle: "View your security events, downloads, and latest updates.",
    clearAllButton: "Clear All",
    retentionBefore: "Free plan stores activity notifications for up to",
    retentionHighlight: "30 days",
    retentionAfter: ". Older logs are automatically removed.",
    emptyTitle: "No activity history yet",
    emptySubtitle:
      "Your login alerts, OTP events, downloads, and newsletter updates will appear here.",
    deleteLogAriaLabel: "Delete log",
    loadingMoreText: "Loading previous notifications...",
    loadMoreText: "See previous notifications",
    relativeTime: {
      justNow: "Just now",
      minutesAgo: "{{count}}m ago",
      hoursAgo: "{{count}}h ago",
      daysAgo: "{{count}}d ago",
    },
    badges: {
      download: "Download",
      newsletter: "Newsletter",
      blocked: "Blocked",
      securityAlert: "Security Alert",
      security: "Security",
    },
    alerts: {
      deleteSingleTitle: "Delete activity log?",
      deleteSingleText: 'Remove "{{title}}" from your history permanently?',
      deleteSingleConfirm: "Delete",
      deleteSingleSuccessTitle: "Deleted",
      deleteSingleSuccessText: "Activity log has been removed.",
      deleteSingleErrorText: "Could not delete this log.",
      clearAllTitle: "Clear all history?",
      clearAllText:
        "This will permanently delete all your saved security, download, and newsletter logs.",
      clearAllConfirm: "Clear All",
      clearAllSuccessTitle: "Cleared",
      clearAllSuccessText: "All activity logs have been deleted.",
      clearAllErrorText: "Failed to clear activity history.",
      errorTitle: "Error",
    },
  },
};