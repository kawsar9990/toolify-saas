export type HistoryCategory = "tool_usage" | "security" | "downloads";

export type HistoryStatus = "completed" | "failed" | "processing" | "blocked";

export interface RecordHistoryInput {
  userId?: string | null;
  email?: string | null;
  category: HistoryCategory;
  title: string;
  summary: string;
  status?: HistoryStatus;
  fileSize?: string;
}


export interface HistoryRelativeTimeContent {
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  daysAgo: string;
}

export interface HistoryBadgesContent {
  download: string;
  newsletter: string;
  blocked: string;
  securityAlert: string;
  security: string;
}

export interface HistoryAlertsContent {
  deleteSingleTitle: string;
  deleteSingleText: string;
  deleteSingleConfirm: string;
  deleteSingleSuccessTitle: string;
  deleteSingleSuccessText: string;
  deleteSingleErrorText: string;
  clearAllTitle: string;
  clearAllText: string;
  clearAllConfirm: string;
  clearAllSuccessTitle: string;
  clearAllSuccessText: string;
  clearAllErrorText: string;
  errorTitle: string;
}

export interface HistoryPageContent {
  title: string;
  subtitle: string;
  clearAllButton: string;
  retentionBefore: string;
  retentionHighlight: string;
  retentionAfter: string;
  emptyTitle: string;
  emptySubtitle: string;
  deleteLogAriaLabel: string;
  loadingMoreText: string;
  loadMoreText: string;
  relativeTime: HistoryRelativeTimeContent;
  badges: HistoryBadgesContent;
  alerts: HistoryAlertsContent;
}

export interface HistoryI18nData {
  historyPage: HistoryPageContent;
}