import type { MembershipCheckoutPageI18nData } from "@/types/Membership/membership-checkout-page-i18n.types";

export const FALLBACK_MEMBERSHIP_CHECKOUT_PAGE: MembershipCheckoutPageI18nData =
  {
    membershipPage: {
      proStatusBadgePrefix: "You are on Toolify Pro",
      proStatusValidUntil: " • Valid until {{date}}",
      headingActiveProPrefix: "Your Active Membership on ",
      headingUpgradePrefix: "Upgrade for more access to ",
      brandName: "Toolify",
      subtitleTemplate:
        "Use {{tools}} free forever, plus {{minutes}} minutes every 24 hours across all other tools. Go Pro for unlimited time, Ultra HD downloads & zero ads.",
      billingToggle: {
        monthly: "Monthly",
        yearly: "Yearly",
        saveBadgeTemplate: "Save {{percent}}%",
      },
      cardLabels: {
        activePlanBadge: "ACTIVE PLAN",
        includedBadge: "INCLUDED",
        recommendedBadge: "RECOMMENDED",
        periodForever: "forever",
        periodYear: "year",
        periodMonth: "month",
        proPillText: "More Tools. More Possibilities.",
        freePillTemplate: "{{minutes}}-minute quota resets every 24 hours",
      },
      buttons: {
        activatingPro: "Activating Pro...",
        currentPlanManageBilling: "Current Plan • Manage Billing",
        getProLoggedOutTemplate: "Get Pro Plan ({{cycle}})",
        cycleYearly: "Yearly",
        cycleMonthly: "Monthly",
        upgradeToProTemplate: "Upgrade to Pro — ৳{{price}}",
        includedInProPlan: "Included in Your Pro Plan",
        continueWithFreePlan: "Continue with Free Plan",
      },
      plans: {
        free: {
          name: "Free Plan",
          tagline: "Essential everyday utilities at zero cost.",
          features: [
            "Unlimited use of always-free tools",
            "Daily free minutes across premium tools",
            "Standard quality exports",
            "Ad-supported experience",
            "Priority cloud processing",
          ],
        },
        pro: {
          name: "Toolify Pro",
          tagline: "Unlimited access, Ultra HD quality & zero ads.",
          badge: "MOST POPULAR",
          features: [
            "Unlimited usage across all tools",
            "Ultra HD & lossless downloads",
            "100% ad-free workspace",
            "Priority fast processing queue",
            "Early access to new AI & pro tools",
          ],
        },
      },
      footerUsageLimitLink: "Check your daily usage limit →",
    },
  };