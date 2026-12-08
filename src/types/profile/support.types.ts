export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface SupportTicketInput {
  topic: string;
  subject: string;
  message: string;
}

export interface SupportTicket {
  id: string;
  ticket_code: string;
  topic: string;
  subject: string;
  message?: string;
  status: "open" | "in_progress" | "resolved" | string;
  admin_reply?: string | null;
  created_at: string;
}

export interface SupportFaqItemContent {
  id: string;
  question: string;
  answer: string;
}

export interface SupportTopicOptionContent {
  value: string;
  label: string;
}

export interface SupportFormContent {
  sectionTitle: string;
  topicLabel: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  detailsLabel: string;
  detailsPlaceholder: string;
  submitIdle: string;
  submitLoading: string;
  topics: {
    accountLogin: string;
    toolUsageLimits: string;
    billingPlan: string;
    bugReport: string;
    other: string;
  };
  alerts: {
    submitErrorTitle: string;
    submittedTitle: string;
    submittedWithCode: string;
    submittedWithoutCode: string;
  };
}

export interface SupportPageContent {
  title: string;
  subtitle: string;
  viewHistoryLink: string;
  dismissButton: string;
  savedBannerPrefix: string;
  savedBannerDesc: string;
  ticketsSectionTitle: string;
  deletingButton: string;
  deleteButton: string;
  adminReplyLabel: string;
  faqSectionTitle: string;
  statuses: {
    open: string;
    inProgress: string;
    resolved: string;
  };
  deleteAlerts: {
    confirmTitle: string;
    confirmText: string;
    errorTitle: string;
    deletedNotice: string;
    deletedTitle: string;
    deletedText: string;
  };
  faqs: SupportFaqItemContent[];
}

export interface SupportI18nData {
  supportPage: SupportPageContent;
  supportForm: SupportFormContent;
}