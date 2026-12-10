export interface UsageLimitHeaderContent {
  title: string;
  proSubtitle: string;
  freeSubtitleTemplate: string;
  manageBillingButton: string;
  upgradeToProButton: string;
}

export interface UsageLimitProCardContent {
  badge: string;
  title: string;
  limitPillTemplate: string;
  dailyLimitLabel: string;
  dailyLimitValue: string;
  downloadsLabel: string;
  downloadsValue: string;
  adsLabel: string;
  adsValue: string;
}

export interface UsageLimitFreeCardContent {
  badge: string;
  title: string;
  remainingTimeLabel: string;
  usedLabelTemplate: string;
  totalLabelTemplate: string;
  resetNotice: string;
}

export interface UsageLimitPageContent {
  header: UsageLimitHeaderContent;
  proCard: UsageLimitProCardContent;
  freeCard: UsageLimitFreeCardContent;
}

export interface UsageLimitI18nData {
  usageLimitPage: UsageLimitPageContent;
}