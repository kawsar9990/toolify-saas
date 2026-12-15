'use server';

import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { FREE_DAILY_MINUTES } from '@/types/Membership/membership.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const MAX_FREE_SECONDS = FREE_DAILY_MINUTES * 60; 
const WINDOW_MS = 24 * 60 * 60 * 1000; 

function getAdminSupabase() {
  return createAdminClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function getSsrSupabase() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
        }
      },
    },
  });
}

export interface UserQuotaStatus {
  authenticated: boolean;
  isPro: boolean;
  planTier: 'free' | 'pro';
  planCycle: string | null;
  proExpiresAt: string | null;
  usedSeconds: number;
  remainingSeconds: number;
  windowResetAt: string | null;
}


export async function getUserQuotaStatus(): Promise<UserQuotaStatus> {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return {
      authenticated: false,
      isPro: false,
      planTier: 'free',
      planCycle: null,
      proExpiresAt: null,
      usedSeconds: 0,
      remainingSeconds: MAX_FREE_SECONDS,
      windowResetAt: null,
    };
  }

  const admin = getAdminSupabase();
  const { data: profile } = await admin
    .from('profiles')
    .select(
      'plan_tier, plan_cycle, pro_expires_at, free_quota_used_seconds, free_quota_window_start'
    )
    .eq('id', user.id)
    .single();

  if (!profile) {
    return {
      authenticated: true,
      isPro: false,
      planTier: 'free',
      planCycle: null,
      proExpiresAt: null,
      usedSeconds: 0,
      remainingSeconds: MAX_FREE_SECONDS,
      windowResetAt: null,
    };
  }


  let isPro = profile.plan_tier === 'pro';
  if (isPro && profile.pro_expires_at) {
    if (new Date(profile.pro_expires_at).getTime() < Date.now()) {
      isPro = false;
      await admin
        .from('profiles')
        .update({ plan_tier: 'free', plan_cycle: null })
        .eq('id', user.id);
    }
  }

  if (isPro) {
    return {
      authenticated: true,
      isPro: true,
      planTier: 'pro',
      planCycle: profile.plan_cycle,
      proExpiresAt: profile.pro_expires_at,
      usedSeconds: 0,
      remainingSeconds: MAX_FREE_SECONDS,
      windowResetAt: null,
    };
  }


  const now = Date.now();
  const windowStartMs = profile.free_quota_window_start
    ? new Date(profile.free_quota_window_start).getTime()
    : 0;

  let usedSeconds = profile.free_quota_used_seconds || 0;
  let resetAtIso: string | null = null;

  if (!windowStartMs || now - windowStartMs >= WINDOW_MS) {
    usedSeconds = 0;
    if (windowStartMs) {
      await admin
        .from('profiles')
        .update({
          free_quota_used_seconds: 0,
          free_quota_window_start: null,
        })
        .eq('id', user.id);
    }
  } else {
    resetAtIso = new Date(windowStartMs + WINDOW_MS).toISOString();
  }

  return {
    authenticated: true,
    isPro: false,
    planTier: 'free',
    planCycle: null,
    proExpiresAt: null,
    usedSeconds,
    remainingSeconds: Math.max(0, MAX_FREE_SECONDS - usedSeconds),
    windowResetAt: resetAtIso,
  };
}


export async function syncFreeQuotaUsage(secondsToAdd: number) {
  const safeAdd = Math.min(Math.max(1, Math.floor(secondsToAdd)), 30);

  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return { ok: false, remainingSeconds: 0 };
  }

const admin = getAdminSupabase();
const nowIso = new Date().toISOString();

const { data: currentProfile } = await admin
  .from('profiles')
  .select(
    'plan_tier, pro_expires_at, free_quota_window_start, free_quota_used_seconds'
  )
  .eq('id', user.id)
  .single();

const isProUser =
  currentProfile?.plan_tier === 'pro' &&
  (!currentProfile.pro_expires_at ||
    new Date(currentProfile.pro_expires_at).getTime() > Date.now());

if (isProUser) {
  return { ok: true, isPro: true, remainingSeconds: MAX_FREE_SECONDS };
}


  const windowStart =
    currentProfile?.free_quota_window_start &&
    Date.now() - new Date(currentProfile.free_quota_window_start).getTime() <
      WINDOW_MS
      ? currentProfile.free_quota_window_start
      : nowIso;

  const previousUsed =
    windowStart === nowIso ? 0 : currentProfile?.free_quota_used_seconds || 0;

  const nextUsed = Math.min(MAX_FREE_SECONDS, previousUsed + safeAdd);

  await admin
    .from('profiles')
    .update({
      free_quota_used_seconds: nextUsed,
      free_quota_window_start: windowStart,
    })
    .eq('id', user.id);

  return {
    ok: true,
    isPro: false,
    usedSeconds: nextUsed,
    remainingSeconds: Math.max(0, MAX_FREE_SECONDS - nextUsed),
  };
}