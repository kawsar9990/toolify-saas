import type { UsageLimitI18nData } from "@/types/profile/usage-limit-i18n.types";

export const FALLBACK_USAGE_LIMIT: UsageLimitI18nData = {
  usageLimitPage: {
    header: {
      title: "Usage Limit & Quota",
      proSubtitle: "Unlimited access to all tools.",
      freeSubtitleTemplate: "{{minutes}} free minutes every 24 hours.",
      manageBillingButton: "Manage Billing",
      upgradeToProButton: "Upgrade to Pro",
    },
    proCard: {
      badge: "Pro Active",
      title: "Unlimited Tool Access",
      limitPillTemplate: "No {{minutes}}-Min Limit",
      dailyLimitLabel: "Daily Time Limit",
      dailyLimitValue: "Unlimited",
      downloadsLabel: "HD / Pro Downloads",
      downloadsValue: "Unlocked",
      adsLabel: "Advertisements",
      adsValue: "Ad-Free",
    },
    freeCard: {
      badge: "Free",
      title: "24-Hour Quota Window",
      remainingTimeLabel: "Remaining Time",
      usedLabelTemplate: "Used: {{used}}",
      totalLabelTemplate: "Total: {{total}} ({{percent}}%)",
      resetNotice:
        "Resets automatically every 24 hours (enforced server-side via Supabase).",
    },
  },
};