'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Crown,
  EyeOff,
  Gem,
  Infinity as InfinityIcon,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getUserQuotaStatus } from '@/app/actions/quota';
import { FREE_QUOTA_SECONDS } from '@/config/tool-access.config';
import { FREE_DAILY_MINUTES } from '@/types/Membership/membership.types';
import { UsageLimitSkeleton } from '@/components/skeleton/UsageLimitSkeleton';
import { useAppTranslation } from '@/hook/useAppTranslation';
import { FALLBACK_USAGE_LIMIT } from '@/data/profile/usageLimit.fallback';

const NS = 'usageLimit';

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export default function UsageLimitPage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_USAGE_LIMIT.usageLimitPage;

  const router = useRouter();
  const { user, loading } = useAuth();

  const [quotaLoading, setQuotaLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [usedSeconds, setUsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(FREE_QUOTA_SECONDS);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    let active = true;

    async function loadQuota() {
      if (loading) return;
      if (!user) {
        if (active) setQuotaLoading(false);
        return;
      }

      setQuotaLoading(true);
      try {
        const status = await getUserQuotaStatus();
        if (!active) return;

        setIsPro(Boolean(status.isPro));
        const safeUsed = Math.max(0, Math.floor(status.usedSeconds ?? 0));
        const safeRemaining =
          typeof status.remainingSeconds === 'number'
            ? Math.max(0, Math.floor(status.remainingSeconds))
            : Math.max(0, FREE_QUOTA_SECONDS - safeUsed);

        setUsedSeconds(safeUsed);
        setRemainingSeconds(safeRemaining);
      } finally {
        if (active) setQuotaLoading(false);
      }
    }

    loadQuota();

    return () => {
      active = false;
    };
  }, [user, loading]);

  const usedPercent = Math.min(
    100,
    Math.round((usedSeconds / FREE_QUOTA_SECONDS) * 100)
  );

  if (loading || !user || quotaLoading) {
    return <UsageLimitSkeleton />;
  }

  const freeSubtitle = text(
    'usageLimitPage.header.freeSubtitleTemplate',
    pageText.header.freeSubtitleTemplate
  ).replace('{{minutes}}', String(FREE_DAILY_MINUTES));

  const proLimitPill = text(
    'usageLimitPage.proCard.limitPillTemplate',
    pageText.proCard.limitPillTemplate
  ).replace('{{minutes}}', String(FREE_DAILY_MINUTES));

  const usedLabel = text(
    'usageLimitPage.freeCard.usedLabelTemplate',
    pageText.freeCard.usedLabelTemplate
  ).replace('{{used}}', formatTime(usedSeconds));

  const totalLabel = text(
    'usageLimitPage.freeCard.totalLabelTemplate',
    pageText.freeCard.totalLabelTemplate
  )
    .replace('{{total}}', formatTime(FREE_QUOTA_SECONDS))
    .replace('{{percent}}', String(usedPercent));

  return (
    <section className="bg-zinc-50 dark:bg-[#171D34]">
      <div className="mx-auto space-y-8">
     
        <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Gem className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                  {text('usageLimitPage.header.title', pageText.header.title)}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                  {isPro
                    ? text(
                        'usageLimitPage.header.proSubtitle',
                        pageText.header.proSubtitle
                      )
                    : freeSubtitle}
                </p>
              </div>
            </div>

            <Link
              href={isPro ? '/profile/billing' : '/membership'}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800 dark:hover:text-indigo-400 sm:text-sm"
            >
              {isPro ? (
                <>
                  <Crown className="h-4 w-4" />
                  {text(
                    'usageLimitPage.header.manageBillingButton',
                    pageText.header.manageBillingButton
                  )}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {text(
                    'usageLimitPage.header.upgradeToProButton',
                    pageText.header.upgradeToProButton
                  )}
                </>
              )}
            </Link>
          </div>
        </section>

        
        {isPro ? (
          <div className="rounded-3xl border-2 border-indigo-600 bg-white p-4 shadow-lg dark:border-indigo-500 dark:bg-[#101828] sm:p-6 lg:p-8">
           
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 sm:h-12 sm:w-12">
                  <Crown className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {text(
                      'usageLimitPage.proCard.badge',
                      pageText.proCard.badge
                    )}
                  </span>

                  <h2 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white sm:text-xl">
                    {text(
                      'usageLimitPage.proCard.title',
                      pageText.proCard.title
                    )}
                  </h2>
                </div>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 sm:px-4 sm:text-sm">
                <InfinityIcon className="h-4 w-4 shrink-0" />
                {proLimitPill}
              </div>
            </div>

           
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-4">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#171D34]">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {text(
                    'usageLimitPage.proCard.dailyLimitLabel',
                    pageText.proCard.dailyLimitLabel
                  )}
                </p>
                <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">
                  {text(
                    'usageLimitPage.proCard.dailyLimitValue',
                    pageText.proCard.dailyLimitValue
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#171D34]">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {text(
                    'usageLimitPage.proCard.downloadsLabel',
                    pageText.proCard.downloadsLabel
                  )}
                </p>
                <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {text(
                    'usageLimitPage.proCard.downloadsValue',
                    pageText.proCard.downloadsValue
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#171D34] sm:col-span-2 lg:col-span-1">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {text(
                    'usageLimitPage.proCard.adsLabel',
                    pageText.proCard.adsLabel
                  )}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-zinc-900 dark:text-white">
                  <EyeOff className="h-4 w-4 text-indigo-500" />
                  {text(
                    'usageLimitPage.proCard.adsValue',
                    pageText.proCard.adsValue
                  )}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-[#101828] sm:p-6 lg:p-8">
            
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 sm:h-12 sm:w-12">
                  <Clock className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {text(
                      'usageLimitPage.freeCard.badge',
                      pageText.freeCard.badge
                    )}
                  </span>

                  <h2 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white sm:text-xl">
                    {text(
                      'usageLimitPage.freeCard.title',
                      pageText.freeCard.title
                    )}
                  </h2>
                </div>
              </div>

              <div className="sm:text-right">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {text(
                    'usageLimitPage.freeCard.remainingTimeLabel',
                    pageText.freeCard.remainingTimeLabel
                  )}
                </p>
                <p className="text-2xl font-extrabold tabular-nums text-indigo-600 dark:text-indigo-400 sm:text-3xl">
                  {formatTime(remainingSeconds)}
                </p>
              </div>
            </div>

           
            <div className="mt-6">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>{usedLabel}</span>

                <span>{totalLabel}</span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800 sm:h-3">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${usedPercent}%` }}
                />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {text(
                  'usageLimitPage.freeCard.resetNotice',
                  pageText.freeCard.resetNotice
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}