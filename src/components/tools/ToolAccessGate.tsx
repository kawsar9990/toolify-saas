'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown, Lock, LogIn, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getUserQuotaStatus } from '@/app/actions/quota';
import { useToolAccess, type UseToolAccessOptions } from '@/hook/useToolAccess';

export interface ToolAccessGateProps extends UseToolAccessOptions {
  children: React.ReactNode;
  backHref?: string;
}

export default function ToolAccessGate({
  slug,
  authenticated = false,
  isPro = false,
  usedSeconds = 0,
  onRequireUpgrade,
  backHref = '/',
  children,
}: ToolAccessGateProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [liveAuthenticated, setLiveAuthenticated] = useState<boolean>(authenticated);
  const [liveIsPro, setLiveIsPro] = useState<boolean>(isPro);
  const [liveUsedSeconds, setLiveUsedSeconds] = useState<number>(usedSeconds);

  useEffect(() => {
    let active = true;

    async function refreshFromSupabase() {
      if (authLoading) return;

      if (!user) {
        if (active) {
          setLiveAuthenticated(false);
          setLiveIsPro(false);
        }
        return;
      }

      if (active) {
        setLiveAuthenticated(true);
      }

      try {
        const status = await getUserQuotaStatus();
        if (!active) return;

        setLiveAuthenticated(Boolean(status.authenticated || user));
        setLiveIsPro(Boolean(status.isPro));
        setLiveUsedSeconds(Math.max(0, Math.floor(status.usedSeconds ?? 0)));
      } catch {
      }
    }

    refreshFromSupabase();
    return () => {
      active = false;
    };
  }, [user, authLoading, slug]);

  const effectiveAuthenticated = Boolean(user) || liveAuthenticated;

  const access = useToolAccess({
    slug,
    authenticated: effectiveAuthenticated,
    isPro: liveIsPro,
    usedSeconds: liveUsedSeconds,
    onRequireUpgrade,
  });

  const handleCancelBack = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const handleGoLogin = () => {
    const nextUrl =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : `/tools/${slug}`;
    router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
  };

  const handleGoMembership = () => {
    onRequireUpgrade?.();
    router.push('/membership');
  };

  useEffect(() => {
    if (!access.isLocked) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancelBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [access.isLocked, handleCancelBack]);

  if (authLoading && !effectiveAuthenticated) {
    return null;
  }

  if (access.requiresLoginPopup) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 backdrop-blur-sm">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-required-modal-title"
          className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-[#101828]"
        >
          <button
            type="button"
            onClick={handleCancelBack}
            aria-label="Cancel and go back"
            className="absolute right-4 top-4 cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-400">
            <Lock className="h-7 w-7" />
          </div>

          <h2
            id="login-required-modal-title"
            className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white"
          >
            Login Required
          </h2>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Please log in to use {access.rule.title}.
          </p>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleCancelBack}
              className="flex-1 cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleGoLogin}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-700"
            >
              <LogIn className="h-4 w-4" />
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (access.isProOnlyBlocked || access.isQuotaExhausted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 backdrop-blur-sm">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pro-gate-modal-title"
          className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-[#101828]"
        >
          <button
            type="button"
            onClick={handleCancelBack}
            aria-label="Cancel and go back"
            className="absolute right-4 top-4 cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-400">
            <Lock className="h-7 w-7" />
          </div>

          <h2
            id="pro-gate-modal-title"
            className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white"
          >
            {access.isProOnlyBlocked
              ? 'Paid Tool • Pro Required'
              : `${access.freeDailyMinutes}-Minute Free Limit Reached`}
          </h2>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {access.isProOnlyBlocked
              ? `${access.rule.title} is Pro only. Go Pro to unlock it.`
              : `Your ${access.freeDailyMinutes}m free limit is up. Go Pro for unlimited use.`}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleCancelBack}
              className="flex-1 cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleGoMembership}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-700"
            >
              <Crown className="h-4 w-4" />
              Membership
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}