"use server";

import { headers } from "next/headers";
import { createClient as createAdminClient } from "@supabase/supabase-js";

import {
  logIpBlocked,
  logAccountBlocked,
} from "../../utils/history/auth-logs";

import { checkDeviceBlock } from "./manage-account";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;


const WINDOW_MS = 24 * 60 * 60 * 1000; 
const MAX_LOGIN_LOGOUT_EVENTS = 10; 
const TEMP_BLOCK_HOURS = 24; 

function getAdminClient() {
  return createAdminClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getCurrentClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown-ip"
  );
}

function pruneTimestamps(raw: unknown, now: number): number[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((n) => Number(n))
    .filter((ts) => Number.isFinite(ts) && now - ts < WINDOW_MS);
}

export interface BlockStatusResult {
  blocked: boolean;
  reason?: "permanent" | "temporary";
}


export async function checkIpBlockStatus(ip?: string): Promise<BlockStatusResult> {
  const targetIp = ip || (await getCurrentClientIp());
  const admin = getAdminClient();
  const now = Date.now();

  const { data } = await admin
    .from("ip_auth_blocks")
    .select("*")
    .eq("ip", targetIp)
    .maybeSingle();

  if (!data) return { blocked: false };

  if (data.is_permanent_blocked) {
    return { blocked: true, reason: "permanent" };
  }

  if (data.temp_blocked_until) {
    const untilMs = new Date(data.temp_blocked_until).getTime();
    if (now < untilMs) {
      return { blocked: true, reason: "temporary" };
    }

    await admin
      .from("ip_auth_blocks")
      .update({ temp_blocked_until: null, updated_at: new Date().toISOString() })
      .eq("ip", targetIp);
  }

  return { blocked: false };
}

export async function recordIpAuthActivity(ip?: string): Promise<BlockStatusResult> {
  const targetIp = ip || (await getCurrentClientIp());
  const admin = getAdminClient();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const { data: existing } = await admin
    .from("ip_auth_blocks")
    .select("*")
    .eq("ip", targetIp)
    .maybeSingle();

  if (existing?.is_permanent_blocked) {
    return { blocked: true, reason: "permanent" };
  }

  const activeTempUntil = existing?.temp_blocked_until
    ? new Date(existing.temp_blocked_until).getTime()
    : 0;

  if (activeTempUntil > now) {
    return { blocked: true, reason: "temporary" };
  }

  const timestamps = pruneTimestamps(existing?.activity_timestamps, now);
  timestamps.push(now);

  let strikeCount = Number(existing?.strike_count || 0);
  let tempBlockedUntil: string | null = null;
  let isPermanent = false;

  if (timestamps.length >= MAX_LOGIN_LOGOUT_EVENTS) {
    strikeCount += 1;
    timestamps.length = 0;

    if (strikeCount >= 2) {
      isPermanent = true;
    } else {
      tempBlockedUntil = new Date(
        now + TEMP_BLOCK_HOURS * 60 * 60 * 1000
      ).toISOString();
    }
  }



  await admin.from("ip_auth_blocks").upsert({
    ip: targetIp,
    activity_timestamps: timestamps,
    strike_count: strikeCount,
    temp_blocked_until: tempBlockedUntil,
    is_permanent_blocked: isPermanent,
    updated_at: nowIso,
  });

  if (isPermanent || tempBlockedUntil) {
    await logIpBlocked({
      permanent: isPermanent,
      reason: isPermanent
        ? `IP (${targetIp}) permanently blocked after repeated auth activity strikes.`
        : `IP (${targetIp}) temporarily blocked for ${TEMP_BLOCK_HOURS} hours after auth activity limit.`,
    });
  }

  if (isPermanent) return { blocked: true, reason: "permanent" };
  if (tempBlockedUntil) return { blocked: true, reason: "temporary" };
  return { blocked: false };
}


export async function checkAccountBlockStatus(
  userId: string
): Promise<BlockStatusResult> {
  if (!userId) return { blocked: false };
  const admin = getAdminClient();
  const now = Date.now();

  const { data } = await admin
    .from("account_auth_blocks")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return { blocked: false };

  if (data.is_permanent_blocked) {
    return { blocked: true, reason: "permanent" };
  }

  if (data.temp_blocked_until) {
    const untilMs = new Date(data.temp_blocked_until).getTime();
    if (now < untilMs) {
      return { blocked: true, reason: "temporary" };
    }
    await admin
      .from("account_auth_blocks")
      .update({ temp_blocked_until: null, updated_at: new Date().toISOString() })
      .eq("user_id", userId);
  }

  return { blocked: false };
}


export async function recordAccountAuthActivity(
  userId: string,
  email: string
): Promise<BlockStatusResult> {
  if (!userId) return { blocked: false };
  const admin = getAdminClient();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const { data: existing } = await admin
    .from("account_auth_blocks")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing?.is_permanent_blocked) {
    return { blocked: true, reason: "permanent" };
  }

  const activeTempUntil = existing?.temp_blocked_until
    ? new Date(existing.temp_blocked_until).getTime()
    : 0;

  if (activeTempUntil > now) {
    return { blocked: true, reason: "temporary" };
  }

  const timestamps = pruneTimestamps(existing?.activity_timestamps, now);
  timestamps.push(now);

  let strikeCount = Number(existing?.strike_count || 0);
  let tempBlockedUntil: string | null = null;
  let isPermanent = false;

  if (timestamps.length >= MAX_LOGIN_LOGOUT_EVENTS) {
    strikeCount += 1;
    timestamps.length = 0;

    if (strikeCount >= 2) {
      isPermanent = true;
    } else {
      tempBlockedUntil = new Date(
        now + TEMP_BLOCK_HOURS * 60 * 60 * 1000
      ).toISOString();
    }
  }

  await admin.from("account_auth_blocks").upsert({
    user_id: userId,
    email: email.trim().toLowerCase(),
    activity_timestamps: timestamps,
    strike_count: strikeCount,
    temp_blocked_until: tempBlockedUntil,
    is_permanent_blocked: isPermanent,
    updated_at: nowIso,
  });

  if (isPermanent || tempBlockedUntil) {
    await logAccountBlocked({
      userId,
      email,
      permanent: isPermanent,
      reason: isPermanent
        ? "Account permanently suspended after repeated auth activity strikes."
        : `Account temporarily blocked for ${TEMP_BLOCK_HOURS} hours after auth activity limit.`,
    });
  }

  if (isPermanent) return { blocked: true, reason: "permanent" };
  if (tempBlockedUntil) return { blocked: true, reason: "temporary" };
  return { blocked: false };
}


export async function unblockIpAddress(ip: string) {
  const admin = getAdminClient();
  await admin
    .from("ip_auth_blocks")
    .update({
      activity_timestamps: [],
      strike_count: 0,
      temp_blocked_until: null,
      is_permanent_blocked: false,
      updated_at: new Date().toISOString(),
    })
    .eq("ip", ip.trim());
  return { ok: true };
}


export async function unblockAccountByUserId(userId: string) {
  const admin = getAdminClient();
  await admin
    .from("account_auth_blocks")
    .update({
      activity_timestamps: [],
      strike_count: 0,
      temp_blocked_until: null,
      is_permanent_blocked: false,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);
  return { ok: true };
}


export async function getInitialAuthBlockState(userId?: string): Promise<{
  target: "account" | "device";
  mode: "temporary" | "permanent";
} | null> {
  const deviceStatus = await checkAnyDeviceBlock();
  if (deviceStatus.blocked && deviceStatus.reason) {
    return { target: "device", mode: deviceStatus.reason };
  }

  if (userId) {
    const accStatus = await checkAccountBlockStatus(userId);
    if (accStatus.blocked && accStatus.reason) {
      return { target: "account", mode: accStatus.reason };
    }
  }

  return null;
}


export async function checkAnyDeviceBlock(): Promise<BlockStatusResult> {
  const ipStatus = await checkIpBlockStatus();
  if (ipStatus.blocked) return ipStatus;

  const deleteBlock = await checkDeviceBlock();
  if (deleteBlock.blocked) return { blocked: true, reason: "temporary" };

  return { blocked: false };
}