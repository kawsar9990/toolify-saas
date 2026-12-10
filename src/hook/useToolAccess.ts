'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FREE_QUOTA_SECONDS,
  getToolAccessRule,
  type ToolAccessRule,
} from '@/config/tool-access.config';
import { FREE_DAILY_MINUTES } from '@/types/Membership/membership.types';
import { syncFreeQuotaUsage } from '@/app/actions/quota';

export interface UseToolAccessOptions {
  slug: string;
  authenticated?: boolean;
  isPro?: boolean;
  usedSeconds?: number;
  onRequireUpgrade?: () => void;
}

export interface UseToolAccessResult {
  rule: ToolAccessRule;
  authenticated: boolean;
  isPro: boolean;
  freeDailyMinutes: number;
  freeQuotaSeconds: number;
  usedSeconds: number;
  remainingSeconds: number;
  requiresLoginPopup: boolean;
  isProOnlyBlocked: boolean;
  isQuotaExhausted: boolean;
  isLocked: boolean;
  canUseHdDownload: boolean;
  showAds: boolean;
}

export function useToolAccess({
  slug,
  authenticated = false,
  isPro = false,
  usedSeconds = 0,
}: UseToolAccessOptions): UseToolAccessResult {
  const rule = useMemo(() => getToolAccessRule(slug), [slug]);
  const normalizedUsedSeconds = Math.max(0, Math.floor(usedSeconds));
  const syncKey = `${slug}:${authenticated}:${normalizedUsedSeconds}`;

  const [usage, setUsage] = useState({
    syncKey,
    seconds: normalizedUsedSeconds,
  });

  const liveUsedSeconds =
    usage.syncKey === syncKey ? usage.seconds : normalizedUsedSeconds;

  const liveSecondsRef = useRef<number>(liveUsedSeconds);
  const unsyncedRef = useRef<number>(0);

  useEffect(() => {
    liveSecondsRef.current = liveUsedSeconds;
  }, [liveUsedSeconds]);

  useEffect(() => {
    unsyncedRef.current = 0;
    liveSecondsRef.current = normalizedUsedSeconds;
  }, [syncKey, normalizedUsedSeconds]);

  const needsLogin = rule.requiresLogin && !authenticated;
  const isProOnlyBlocked =
    authenticated && !isPro && rule.mode === 'pro_only';
  const isQuotaTool =
    authenticated && !isPro && rule.mode === 'free_quota';

  const remainingSeconds = isPro
    ? FREE_QUOTA_SECONDS
    : Math.max(0, FREE_QUOTA_SECONDS - liveUsedSeconds);

  const isQuotaExhausted = isQuotaTool && remainingSeconds <= 0;
  const isLocked = needsLogin || isProOnlyBlocked || isQuotaExhausted;

  useEffect(() => {
    if (!isQuotaTool || isQuotaExhausted) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;

      const currentSeconds = liveSecondsRef.current;
      if (currentSeconds >= FREE_QUOTA_SECONDS) return;

      const nextSeconds = Math.min(FREE_QUOTA_SECONDS, currentSeconds + 1);
      liveSecondsRef.current = nextSeconds;
      unsyncedRef.current += 1;

      setUsage({ syncKey, seconds: nextSeconds });

      if (unsyncedRef.current >= 10 || nextSeconds >= FREE_QUOTA_SECONDS) {
        const toSync = unsyncedRef.current;
        unsyncedRef.current = 0;
        syncFreeQuotaUsage(toSync).catch(() => {});
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      if (unsyncedRef.current > 0) {
        const leftover = unsyncedRef.current;
        unsyncedRef.current = 0;
        syncFreeQuotaUsage(leftover).catch(() => {});
      }
    };
  }, [isQuotaTool, isQuotaExhausted, syncKey]);

  const canUseHdDownload = isPro || !rule.paidDownload;
  const showAds = !isPro && !rule.adFreeForAll;

  return {
    rule,
    authenticated,
    isPro,
    freeDailyMinutes: FREE_DAILY_MINUTES,
    freeQuotaSeconds: FREE_QUOTA_SECONDS,
    usedSeconds: liveUsedSeconds,
    remainingSeconds,
    requiresLoginPopup: needsLogin,
    isProOnlyBlocked,
    isQuotaExhausted,
    isLocked,
    canUseHdDownload,
    showAds,
  };
}