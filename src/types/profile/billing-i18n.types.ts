export interface BillingSubscriptionCardContent {
  proPlanTitle: string;
  freePlanTitle: string;
  activeBadge: string;
  freeBadge: string;
  billingCycleTemplate: string;
  cycleYearly: string;
  cycleMonthly: string;
  validUntilTemplate: string;
  freeSubtitle: string;
  viewPlansButton: string;
  upgradeToProButton: string;
}

export interface BillingHistorySectionContent {
  title: string;
  emptyTitle: string;
  emptySubtitle: string;
  tableHeaders: {
    date: string;
    plan: string;
    transactionId: string;
    amount: string;
    status: string;
  };
  statusLabels: {
    paid: string;
    pending: string;
  };
}

export interface BillingPageContent {
  subscriptionCard: BillingSubscriptionCardContent;
  historySection: BillingHistorySectionContent;
}

export interface BillingI18nData {
  billingPage: BillingPageContent;
}