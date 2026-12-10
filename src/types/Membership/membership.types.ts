export type PlanTier = 'free' | 'pro';
export type BillingCycle = 'monthly' | 'yearly';

export interface PlanFeatureItem {
  text: string;
  included: boolean;
}

export interface MembershipPlan {
  id: PlanTier;
  name: string;
  tagline: string;
  badge?: string;
  highlighted?: boolean;
  pricing: {
    monthly: {
      price: number;
      originalPrice?: number;
    };
    yearly: {
      price: number;
      originalPrice?: number;
      savePercent?: number;
    };
  };
  features: PlanFeatureItem[];
}

export const ALWAYS_FREE_TOOLS = [
  'Calculator',
  'QR Code Generator',
  'Barcode Generator',
] as const;

export const FREE_DAILY_MINUTES = 10;

export const PIPRAPAY_CONFIG = {
  provider: 'piprapay' as const,
  currency: 'BDT' as const,
  checkoutRoute: '/api/piprapay/checkout',
};

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Essential tools free forever & daily trial time on all other tools.',
    pricing: {
      monthly: { price: 0 },
      yearly: { price: 0 },
    },
    features: [
      {
        text: '3 Core Tools Unlimited Free (Calculator, QR Code, Barcode)',
        included: true,
      },
      {
        text: '10 Minutes / 24h combined active access on all other tools',
        included: true,
      },
      {
        text: 'Standard quality image & file downloads',
        included: true,
      },
      {
        text: 'Ultra HD / 4K / High-Resolution downloads',
        included: false,
      },
      {
        text: 'Ad-free workspace experience',
        included: false,
      },
    ],
  },
  {
    id: 'pro',
    name: 'Toolify Pro',
    tagline: 'Unlimited 24/7 access to every tool, HD downloads & zero ads.',
    badge: 'Most Popular',
    highlighted: true,
    pricing: {
      monthly: {
        price: 299,
        originalPrice: 399,
      },
      yearly: {
        price: 2699,
        originalPrice: 3588,
        savePercent: 25,
      },
    },
    features: [
      {
        text: 'Unlimited 24/7 access to all 100+ tools (No 10-min limit)',
        included: true,
      },
      {
        text: 'Ultra HD / 4K / Lossless high-resolution downloads unlocked',
        included: true,
      },
      {
        text: '100% Ad-Free clean interface across all pages',
        included: true,
      },
      {
        text: 'Priority fast processing & early access to new tools',
        included: true,
      },
      {
        text: 'Direct priority support from Toolify team',
        included: true,
      },
    ],
  },
];