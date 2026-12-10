import type { BillingI18nData } from "@/types/profile/billing-i18n.types";

export const FALLBACK_BILLING: BillingI18nData = {
  billingPage: {
    subscriptionCard: {
      proPlanTitle: "Toolify Pro Plan",
      freePlanTitle: "Free Tier",
      activeBadge: "Active",
      freeBadge: "Free",
      billingCycleTemplate: "Billing cycle: {{cycle}}",
      cycleYearly: "Yearly",
      cycleMonthly: "Monthly",
      validUntilTemplate: " • Valid until {{date}}",
      freeSubtitle: "Unlock unlimited tools, Ultra HD & no ads with Pro.",
      viewPlansButton: "View Plans",
      upgradeToProButton: "Upgrade to Pro",
    },
    historySection: {
      title: "Payment & Activation History",
      emptyTitle: "No payment records yet",
      emptySubtitle:
        "Your subscription invoices and activations will appear here.",
      tableHeaders: {
        date: "Date",
        plan: "Plan",
        transactionId: "Transaction ID",
        amount: "Amount",
        status: "Status",
      },
      statusLabels: {
        paid: "paid",
        pending: "pending",
      },
    },
  },
};