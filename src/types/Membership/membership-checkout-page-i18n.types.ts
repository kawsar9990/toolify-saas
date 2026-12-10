export interface MembershipCheckoutPlanContent {
  name: string;
  tagline: string;
  badge?: string;
  features: string[];
}

export interface MembershipCheckoutPageContent {
  proStatusBadgePrefix: string;
  proStatusValidUntil: string;
  headingActiveProPrefix: string;
  headingUpgradePrefix: string;
  brandName: string;
  subtitleTemplate: string;
  billingToggle: {
    monthly: string;
    yearly: string;
    saveBadgeTemplate: string;
  };
  cardLabels: {
    activePlanBadge: string;
    includedBadge: string;
    recommendedBadge: string;
    periodForever: string;
    periodYear: string;
    periodMonth: string;
    proPillText: string;
    freePillTemplate: string;
  };
  buttons: {
    activatingPro: string;
    currentPlanManageBilling: string;
    getProLoggedOutTemplate: string;
    cycleYearly: string;
    cycleMonthly: string;
    upgradeToProTemplate: string;
    includedInProPlan: string;
    continueWithFreePlan: string;
  };
  plans: {
    free: MembershipCheckoutPlanContent;
    pro: MembershipCheckoutPlanContent;
  };
  footerUsageLimitLink: string;
}

export interface MembershipCheckoutPageI18nData {
  membershipPage: MembershipCheckoutPageContent;
}