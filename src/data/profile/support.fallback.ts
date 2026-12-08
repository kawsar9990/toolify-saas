import type { SupportI18nData } from "@/types/profile/support.types";

export const FALLBACK_SUPPORT: SupportI18nData = {
  supportPage: {
    title: "Support & Help",
    subtitle: "Submit a support request to our database and track replies here.",
    viewHistoryLink: "View Activity History",
    dismissButton: "Dismiss",
    savedBannerPrefix: "Saved permanently — Ticket ID:",
    savedBannerDesc:
      "Your ticket stays in the list below with date and time until you delete it.",
    ticketsSectionTitle: "My Support Tickets",
    deletingButton: "Deleting...",
    deleteButton: "Delete",
    adminReplyLabel: "Admin Reply:",
    faqSectionTitle: "Frequently Asked Questions",
    statuses: {
      open: "open",
      inProgress: "in progress",
      resolved: "resolved",
    },
    deleteAlerts: {
      confirmTitle: "Delete this ticket?",
      confirmText: "Ticket {{code}} will be permanently removed.",
      errorTitle: "Delete Failed!",
      deletedNotice: "Ticket {{code}} deleted successfully.",
      deletedTitle: "Deleted!",
      deletedText: "Ticket {{code}} has been deleted.",
    },
    faqs: [
      {
        id: "otp-block",
        question: "Why is my account or verification temporarily blocked?",
        answer:
          "Too many repeated verification or password reset attempts within a short window trigger a temporary safety cooldown. Wait for the timer to expire or contact support with your registered email.",
      },
      {
        id: "usage-limits",
        question: "How do tool usage limits reset?",
        answer:
          "Daily and monthly tool quotas reset automatically based on your plan cycle. Check the Usage Limits tab to see remaining requests for each utility.",
      },
      {
        id: "profile-sync",
        question:
          "Changes in Personal Info or Settings are not showing everywhere?",
        answer:
          "Some display preferences like theme and language save locally in your browser, while profile identity updates sync with your account. Refresh the page if a view looks cached.",
      },
    ],
  },
  supportForm: {
    sectionTitle: "Send a Message",
    topicLabel: "Topic",
    subjectLabel: "Subject",
    subjectPlaceholder: "Brief summary of your issue",
    detailsLabel: "Details",
    detailsPlaceholder:
      "Describe what happened, which tool you were using, and any error message...",
    submitIdle: "Submit Request",
    submitLoading: "Submitting...",
    topics: {
      accountLogin: "Account & Login",
      toolUsageLimits: "Tool Usage & Limits",
      billingPlan: "Billing & Plan",
      bugReport: "Bug Report",
      other: "Other",
    },
    alerts: {
      submitErrorTitle: "Submission Failed!",
      submittedTitle: "Request Submitted!",
      submittedWithCode: "Ticket {{code}} has been saved.",
      submittedWithoutCode: "Your support request was submitted.",
    },
  },
};