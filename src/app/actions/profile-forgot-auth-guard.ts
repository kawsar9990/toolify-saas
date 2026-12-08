"use server";

import { headers } from "next/headers";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { logForgotGuardBlock } from "../../utils/history/forgot-logs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;


const WINDOW_72H_MS = 72 * 60 * 60 * 1000;
const BLOCK_72H_MS = 72 * 60 * 60 * 1000;
const MAX_REQUESTS_IN_72H = 1; 

function getAdminClient() {
  return createAdminClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getForgotClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown-ip"
  );
}

function prune72h(raw: unknown, now: number): number[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((n) => Number(n))
    .filter((ts) => Number.isFinite(ts) && now - ts < WINDOW_72H_MS);
}

export interface ForgotBlockStatus {
  blocked: boolean;
  target?: "device" | "account";
  reason?: "quota_72h" | "manual_admin";
  blockedUntil?: string | null;
}

export async function checkForgotBlockStatus(
  email?: string
): Promise<ForgotBlockStatus> {
  const admin = getAdminClient();
  const ip = await getForgotClientIp();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const cleanEmail = email?.trim().toLowerCase();

  const { data: ipRow } = await admin
    .from("forgot_auth_blocks")
    .select("*")
    .eq("key_type", "ip")
    .eq("key_value", ip)
    .maybeSingle();

  if (ipRow) {
    if (ipRow.is_manual_blocked) {
      return {
        blocked: true,
        target: "device",
        reason: "manual_admin",
        blockedUntil: ipRow.blocked_until || null,
      };
    }

    if (ipRow.blocked_until) {
      if (now < new Date(ipRow.blocked_until).getTime()) {
        return {
          blocked: true,
          target: "device",
          reason: "quota_72h",
          blockedUntil: ipRow.blocked_until,
        };
      }

      await admin
        .from("forgot_auth_blocks")
        .update({
          blocked_until: null,
          request_timestamps: [],
          updated_at: nowIso,
        })
        .eq("id", ipRow.id);
    }
  }

  if (cleanEmail) {
    const { data: emailRow } = await admin
      .from("forgot_auth_blocks")
      .select("*")
      .eq("key_type", "email")
      .eq("key_value", cleanEmail)
      .maybeSingle();

    if (emailRow) {
      if (emailRow.is_manual_blocked) {
        return {
          blocked: true,
          target: "account",
          reason: "manual_admin",
          blockedUntil: emailRow.blocked_until || null,
        };
      }

      if (emailRow.blocked_until) {
        if (now < new Date(emailRow.blocked_until).getTime()) {
          return {
            blocked: true,
            target: "account",
            reason: "quota_72h",
            blockedUntil: emailRow.blocked_until,
          };
        }

        await admin
          .from("forgot_auth_blocks")
          .update({
            blocked_until: null,
            request_timestamps: [],
            updated_at: nowIso,
          })
          .eq("id", emailRow.id);
      }
    }
  }

  return { blocked: false };
}

async function consumeSingleQuota72h(
  keyType: "ip" | "email",
  keyValue: string,
  target: "device" | "account"
): Promise<ForgotBlockStatus> {
  const admin = getAdminClient();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const { data: existing } = await admin
    .from("forgot_auth_blocks")
    .select("*")
    .eq("key_type", keyType)
    .eq("key_value", keyValue)
    .maybeSingle();

  if (existing?.is_manual_blocked) {
    return {
      blocked: true,
      target,
      reason: "manual_admin",
      blockedUntil: existing.blocked_until || null,
    };
  }

  if (existing?.blocked_until && now < new Date(existing.blocked_until).getTime()) {
    return {
      blocked: true,
      target,
      reason: "quota_72h",
      blockedUntil: existing.blocked_until,
    };
  }

  const timestamps = prune72h(existing?.request_timestamps, now);

  if (timestamps.length >= MAX_REQUESTS_IN_72H) {
    const blockedUntil = new Date(now + BLOCK_72H_MS).toISOString();

    await admin.from("forgot_auth_blocks").upsert(
      {
        key_type: keyType,
        key_value: keyValue,
        request_timestamps: timestamps,
        blocked_until: blockedUntil,
        is_manual_blocked: Boolean(existing?.is_manual_blocked),
        block_note:
          existing?.block_note ||
          "Blocked for 72 hours after repeated forgot password request.",
        updated_at: nowIso,
      },
      { onConflict: "key_type,key_value" }
    );

    await logForgotGuardBlock({
      email: keyType === "email" ? keyValue : undefined,
      title:
        target === "device"
          ? "Forgot Password Device Blocked (72h)"
          : "Forgot Password Account Blocked (72h)",
      summary:
        target === "device"
          ? `Device IP (${keyValue}) blocked for 72 hours after repeated password reset requests.`
          : `Account (${keyValue}) blocked for 72 hours after repeated password reset requests.`,
    });

    return {
      blocked: true,
      target,
      reason: "quota_72h",
      blockedUntil,
    };
  }

  timestamps.push(now);
  await admin.from("forgot_auth_blocks").upsert(
    {
      key_type: keyType,
      key_value: keyValue,
      request_timestamps: timestamps,
      blocked_until: null,
      is_manual_blocked: false,
      block_note: existing?.block_note || null,
      updated_at: nowIso,
    },
    { onConflict: "key_type,key_value" }
  );

  return { blocked: false };
}

export async function recordForgotRequestOrBlock72h(
  email: string
): Promise<ForgotBlockStatus> {
  const cleanEmail = email.trim().toLowerCase();
  const ip = await getForgotClientIp();

  const preCheck = await checkForgotBlockStatus(cleanEmail);
  if (preCheck.blocked) return preCheck;

  const ipCheck = await consumeSingleQuota72h("ip", ip, "device");
  if (ipCheck.blocked) return ipCheck;

  const emailCheck = await consumeSingleQuota72h("email", cleanEmail, "account");
  if (emailCheck.blocked) return emailCheck;

  return { blocked: false };
}


export async function listForgotAuthBlocks() {
  const admin = getAdminClient();
  const { data, error } = await admin
    .from("forgot_auth_blocks")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return { ok: false as const, blocks: [], error: error.message };
  }
  return { ok: true as const, blocks: data || [] };
}

export async function setManualForgotBlock(input: {
  keyType: "ip" | "email";
  keyValue: string;
  blocked: boolean;
  note?: string;
}) {
  const admin = getAdminClient();
  const cleanValue =
    input.keyType === "email"
      ? input.keyValue.trim().toLowerCase()
      : input.keyValue.trim();

  await admin.from("forgot_auth_blocks").upsert(
    {
      key_type: input.keyType,
      key_value: cleanValue,
      is_manual_blocked: input.blocked,
      blocked_until: input.blocked
        ? new Date(Date.now() + BLOCK_72H_MS).toISOString()
        : null,
      request_timestamps: input.blocked ? undefined : [],
      block_note: input.note ?? (input.blocked ? "Blocked by admin" : null),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key_type,key_value" }
  );

  if (input.blocked) {
    await logForgotGuardBlock({
      email: input.keyType === "email" ? cleanValue : undefined,
      title: "Password Reset Blocked by Admin",
      summary:
        input.note ||
        `Password reset manually blocked for ${input.keyType}: ${cleanValue}.`,
    });
  }

  return { ok: true as const };
}

export async function unblockForgotTarget(
  keyType: "ip" | "email",
  keyValue: string
) {
  const admin = getAdminClient();
  const cleanValue =
    keyType === "email" ? keyValue.trim().toLowerCase() : keyValue.trim();

  await admin
    .from("forgot_auth_blocks")
    .update({
      is_manual_blocked: false,
      blocked_until: null,
      request_timestamps: [],
      block_note: null,
      updated_at: new Date().toISOString(),
    })
    .eq("key_type", keyType)
    .eq("key_value", cleanValue);

  return { ok: true as const };
}