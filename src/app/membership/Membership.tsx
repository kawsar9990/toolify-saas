'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Loader2,
  Lock,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getUserQuotaStatus } from '@/app/actions/quota';
import {
  ALWAYS_FREE_TOOLS,
  FREE_DAILY_MINUTES,
  MEMBERSHIP_PLANS,
  type BillingCycle,
  type MembershipPlan,
} from '@/types/Membership/membership.types';
import { useAppTranslation } from '@/hook/useAppTranslation';
import { FALLBACK_MEMBERSHIP_CHECKOUT_PAGE } from '@/data/Membership/membershipCheckoutPage.fallback';

const NS = 'membershipCheckoutPage';

export default function MembershipPage() {
  const { text, lang } = useAppTranslation(NS);
  const pageText = FALLBACK_MEMBERSHIP_CHECKOUT_PAGE.membershipPage;

  const router = useRouter();
  const { user, loading } = useAuth();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [navigatingCheckout, setNavigatingCheckout] = useState(false);
  const [isUserPro, setIsUserPro] = useState(false);
  const [proExpiresAt, setProExpiresAt] = useState<string | null>(null);
  const [checkingPlan, setCheckingPlan] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadPlan() {
      if (loading) return;
      if (!user) {
        if (active) {
          setIsUserPro(false);
          setProExpiresAt(null);
          setCheckingPlan(false);
        }
        return;
      }
      try {
        const status = await getUserQuotaStatus();
        if (active) {
          setIsUserPro(Boolean(status.isPro));
          setProExpiresAt(status.proExpiresAt ?? null);
          setCheckingPlan(false);
        }
      } catch {
        if (active) {
          setCheckingPlan(false);
        }
      }
    }
    loadPlan();
    return () => {
      active = false;
    };
  }, [user, loading]);

  const proPlan = MEMBERSHIP_PLANS.find((p) => p.id === 'pro');
  const yearlySavePercent = proPlan?.pricing.yearly.savePercent ?? 25;

  const handlePlanAction = async (plan: MembershipPlan) => {
    if (loading || checkingPlan || navigatingCheckout) return;

    if (plan.id === 'free') {
      router.push('/all-tools');
      return;
    }

    const checkoutUrl = `/membership/checkout?cycle=${billingCycle}`;

    if (!user) {
      router.push('/login');
      return;
    }

    if (isUserPro) {
      router.push('/profile/billing');
      return;
    }

    setNavigatingCheckout(true);
    router.push(checkoutUrl);
  };

  const formattedExpireDate = proExpiresAt
    ? new Date(proExpiresAt).toLocaleDateString(
        lang === 'bn' ? 'bn-BD' : 'en-US'
      )
    : '';

  const subtitleText = text(
    'membershipPage.subtitleTemplate',
    pageText.subtitleTemplate
  )
    .replace('{{tools}}', ALWAYS_FREE_TOOLS.join(', '))
    .replace('{{minutes}}', String(FREE_DAILY_MINUTES));

  const saveBadgeText = text(
    'membershipPage.billingToggle.saveBadgeTemplate',
    pageText.billingToggle.saveBadgeTemplate
  ).replace('{{percent}}', String(yearlySavePercent));

  return (
    <section className="min-h-screen bg-zinc-50 px-4 py-14 dark:bg-[#171D34] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        <div className="text-center">
          {isUserPro && (
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              {text(
                'membershipPage.proStatusBadgePrefix',
                pageText.proStatusBadgePrefix
              )}
              {proExpiresAt &&
                text(
                  'membershipPage.proStatusValidUntil',
                  pageText.proStatusValidUntil
                ).replace('{{date}}', formattedExpireDate)}
            </div>
          )}

          <h1 className="mt-2 text-center text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-3xl lg:text-4xl">
            {isUserPro
              ? text(
                  'membershipPage.headingActiveProPrefix',
                  pageText.headingActiveProPrefix
                )
              : text(
                  'membershipPage.headingUpgradePrefix',
                  pageText.headingUpgradePrefix
                )}
            <span className="inline whitespace-nowrap text-indigo-600">
              {text('membershipPage.brandName', pageText.brandName)}
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-[10px] text-zinc-600 dark:text-zinc-400 sm:text-[13px]">
            {subtitleText}
          </p>

  
          <div className="mt-8 inline-flex items-center rounded-xl border border-zinc-200 bg-white p-1.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`cursor-pointer rounded-lg px-5 py-2 text-sm font-semibold transition ${
                billingCycle === 'monthly'
                  ? 'bg-[#101828] text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {text(
                'membershipPage.billingToggle.monthly',
                pageText.billingToggle.monthly
              )}
            </button>

            <button
              type="button"
              onClick={() => setBillingCycle('yearly')}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition ${
                billingCycle === 'yearly'
                  ? 'bg-[#101828] text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {text(
                'membershipPage.billingToggle.yearly',
                pageText.billingToggle.yearly
              )}
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                {saveBadgeText}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {MEMBERSHIP_PLANS.map((plan) => {
            const activePrice = plan.pricing[billingCycle];
            const isProCard = plan.id === 'pro';
            const planFallback =
              plan.id === 'pro' ? pageText.plans.pro : pageText.plans.free;

            const localizedPlanName = text(
              `membershipPage.plans.${plan.id}.name`,
              planFallback.name || plan.name
            );
            const localizedPlanTagline = text(
              `membershipPage.plans.${plan.id}.tagline`,
              planFallback.tagline || plan.tagline
            );
            const localizedPlanBadge = plan.badge
              ? text(
                  `membershipPage.plans.${plan.id}.badge`,
                  planFallback.badge || plan.badge
                )
              : undefined;

            const cycleLabel =
              billingCycle === 'yearly'
                ? text(
                    'membershipPage.buttons.cycleYearly',
                    pageText.buttons.cycleYearly
                  )
                : text(
                    'membershipPage.buttons.cycleMonthly',
                    pageText.buttons.cycleMonthly
                  );

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-3xl bg-white p-8 transition dark:bg-[#101828] ${
                  plan.highlighted
                    ? 'border-2 border-indigo-600 shadow-xl dark:border-indigo-500'
                    : 'border border-zinc-200 shadow-sm dark:border-zinc-800'
                }`}
              >
                {(localizedPlanBadge || (isProCard && isUserPro)) && (
                  <div className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3.5 py-1 text-xs font-bold text-white shadow">
                    <Crown className="h-3.5 w-3.5" />
                    {isProCard && isUserPro
                      ? text(
                          'membershipPage.cardLabels.activePlanBadge',
                          pageText.cardLabels.activePlanBadge
                        )
                      : localizedPlanBadge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                      {localizedPlanName}
                    </h2>
                    {!isProCard && (
                      <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {isUserPro
                          ? text(
                              'membershipPage.cardLabels.includedBadge',
                              pageText.cardLabels.includedBadge
                            )
                          : text(
                              'membershipPage.cardLabels.recommendedBadge',
                              pageText.cardLabels.recommendedBadge
                            )}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    {localizedPlanTagline}
                  </p>

              
                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-zinc-900 dark:text-white">
                      ৳{activePrice.price}
                    </span>
                    {activePrice.originalPrice && (
                      <span className="text-sm text-zinc-400 line-through">
                        ৳{activePrice.originalPrice}
                      </span>
                    )}
                    <span className="text-sm text-zinc-500">
                      /{' '}
                      {!isProCard
                        ? text(
                            'membershipPage.cardLabels.periodForever',
                            pageText.cardLabels.periodForever
                          )
                        : billingCycle === 'yearly'
                          ? text(
                              'membershipPage.cardLabels.periodYear',
                              pageText.cardLabels.periodYear
                            )
                          : text(
                              'membershipPage.cardLabels.periodMonth',
                              pageText.cardLabels.periodMonth
                            )}
                    </span>
                  </div>

                  
                  <div
                    className={`mt-4 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium ${
                      isProCard
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'bg-zinc-100 text-zinc-700 dark:bg-[#101828] dark:text-zinc-300'
                    }`}
                  >
                    {isProCard ? (
                      <>
                        <Zap className="h-3.5 w-3.5" />
                        {text(
                          'membershipPage.cardLabels.proPillText',
                          pageText.cardLabels.proPillText
                        )}
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5 text-indigo-500" />
                        {text(
                          'membershipPage.cardLabels.freePillTemplate',
                          pageText.cardLabels.freePillTemplate
                        ).replace('{{minutes}}', String(FREE_DAILY_MINUTES))}
                      </>
                    )}
                  </div>

                 
                  <ul className="mt-6 space-y-3.5 border-t border-zinc-100 pt-6 dark:border-zinc-800">
                    {plan.features.map((feature, index) => {
                      const localizedFeature = text(
                        `membershipPage.plans.${plan.id}.features.${index}`,
                        planFallback.features[index] || feature.text
                      );

                      return (
                        <li
                          key={index}
                          className="flex items-start gap-3 text-sm"
                        >
                          {feature.included ? (
                            <Check
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                isProCard
                                  ? 'text-indigo-600 dark:text-indigo-400'
                                  : 'text-emerald-500'
                              }`}
                            />
                          ) : (
                            <X className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                          )}
                          <span
                            className={
                              feature.included
                                ? 'text-zinc-700 dark:text-zinc-200'
                                : 'text-zinc-400 line-through dark:text-zinc-500'
                            }
                          >
                            {localizedFeature}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>


                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => handlePlanAction(plan)}
                    disabled={
                      loading ||
                      checkingPlan ||
                      (isProCard && navigatingCheckout)
                    }
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-60 ${
                      isProCard
                        ? isUserPro
                          ? 'bg-emerald-600 text-white shadow-md hover:bg-emerald-700'
                          : 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'
                        : 'border border-zinc-300 text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {isProCard ? (
                      navigatingCheckout ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {text(
                            'membershipPage.buttons.activatingPro',
                            pageText.buttons.activatingPro
                          )}
                        </>
                      ) : isUserPro ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          {text(
                            'membershipPage.buttons.currentPlanManageBilling',
                            pageText.buttons.currentPlanManageBilling
                          )}
                        </>
                      ) : (
                        <>
                          {!user && !loading && <Lock className="h-4 w-4" />}
                          {!user && !loading
                            ? text(
                                'membershipPage.buttons.getProLoggedOutTemplate',
                                pageText.buttons.getProLoggedOutTemplate
                              ).replace('{{cycle}}', cycleLabel)
                            : text(
                                'membershipPage.buttons.upgradeToProTemplate',
                                pageText.buttons.upgradeToProTemplate
                              ).replace('{{price}}', String(activePrice.price))}
                        </>
                      )
                    ) : isUserPro ? (
                      text(
                        'membershipPage.buttons.includedInProPlan',
                        pageText.buttons.includedInProPlan
                      )
                    ) : (
                      text(
                        'membershipPage.buttons.continueWithFreePlan',
                        pageText.buttons.continueWithFreePlan
                      )
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500 dark:text-zinc-400">
          <Link
            href="/profile/usage-limit"
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {text(
              'membershipPage.footerUsageLimitLink',
              pageText.footerUsageLimitLink
            )}
          </Link>
        </div>
      </div>
    </section>
  );
}