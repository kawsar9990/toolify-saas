"use server";

import crypto from "crypto";
import { headers } from "next/headers";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { buildOtpEmailHtml } from "@/lib/otp-email-template";

import {
  logForgotOtpFailed,
  logForgotGuardBlock,
  logForgotPasswordSuccess,
  logForgotPasswordError,
} from "../../utils/history/forgot-logs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const brevoApiKey = process.env.BREVO_API_KEY!;
const brevoSenderEmail = process.env.BREVO_SENDER_EMAIL!;
const brevoSenderName = process.env.BREVO_SENDER_NAME || "Toolify";
const recaptchaSecretKey = process.env.RECAPTCHA_SECRET_KEY;

const DAY_MS = 24 * 60 * 60 * 1000;
const COUNT_WINDOW_MS = DAY_MS;
const BLOCK_MS = 7 * DAY_MS;
const IP_UNMATCHED_BLOCK_AT = 5;
const EMAIL_OTP_BLOCK_AT = 2;
const RESET_PROOF_TTL_MS = 10 * 60 * 1000; 

type KeyType = "ip" | "email";
type Target = "device" | "account";

export interface ForgotBlockStatus {
  blocked: boolean;
  target?: Target;
  reason?: "quota_limit" | "manual_admin";
  blockedUntil?: string | null;
}

export type ForgotActionResult<
  T extends object = object,
> =
  | ({ ok: true } & T)
  | {
      ok: false;
      error: string;
      code?: string;
      forgotBlocked?: boolean;
      target?: Target;
      reason?: "quota_limit" | "manual_admin";
      blockedUntil?: string | null;
    };

function getAdminClient() {
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Missing Supabase environment variables for admin client.");
  }
  return createAdminClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function hashOtp(otp: string) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

function getForgotOtpStorageKey(email: string) {
  return `forgot:${email.trim().toLowerCase()}`;
}


function createResetProofToken(email: string): string {
  if (!supabaseServiceKey) {
    throw new Error("Missing service key for signing reset token.");
  }
  const cleanEmail = email.trim().toLowerCase();
  const exp = Date.now() + RESET_PROOF_TTL_MS;
  const payload = `${cleanEmail}|${exp}`;
  const sig = crypto
    .createHmac("sha256", supabaseServiceKey)
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}|${sig}`).toString("base64url");
}

function verifyResetProofToken(token: string, expectedEmail: string): boolean {
  if (!token || !supabaseServiceKey) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 3) return false;

    const [tokenEmail, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) return false;
    if (tokenEmail !== expectedEmail.trim().toLowerCase()) return false;

    const expectedSig = crypto
      .createHmac("sha256", supabaseServiceKey)
      .update(`${tokenEmail}|${expStr}`)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  } catch {
    return false;
  }
}

function isStrongPassword(pass: string): boolean {
  return (
    pass.length >= 8 &&
    pass.length <= 64 &&
    /[A-Z]/.test(pass) &&
    /[a-z]/.test(pass) &&
    /[0-9]/.test(pass)
  );
}

async function verifyGoogleRecaptcha(token?: string): Promise<boolean> {
  if (!recaptchaSecretKey) return true; 
  if (!token) return false;

  try {
    const params = new URLSearchParams();
    params.append("secret", recaptchaSecretKey);
    params.append("response", token);

    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
    });

    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}


async function findAuthUserByEmail(
  admin: ReturnType<typeof getAdminClient>,
  cleanEmail: string
) {
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) {
      return { user: null, error };
    }

    const found = data.users.find(
      (u) => u.email?.trim().toLowerCase() === cleanEmail
    );
    if (found) {
      return { user: found, error: null };
    }
    if (data.users.length < perPage) {
      break;
    }
    page += 1;
  }

  return { user: null, error: null };
}

async function sendForgotOtpEmailViaBrevo(
  toEmail: string,
  otp: string,
  name: string
) {
  const htmlContent = buildOtpEmailHtml({ otp, name });

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": brevoApiKey,
    },
    body: JSON.stringify({
      sender: {
        email: brevoSenderEmail,
        name: brevoSenderName,
      },
      to: [{ email: toEmail, name: name || toEmail }],
      subject: `${otp} is your Toolify password reset code`,
      htmlContent,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to send OTP email via Brevo.");
  }
}

export async function getForgotClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  return h.get("x-real-ip")?.trim() || "unknown-ip";
}

function pruneWindow(raw: unknown, now: number): number[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((n) => Number(n))
    .filter((ts) => Number.isFinite(ts) && now - ts < COUNT_WINDOW_MS)
    .sort((a, b) => a - b);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeKeyValue(keyType: KeyType, keyValue: string): string {
  return keyType === "email" ? normalizeEmail(keyValue) : keyValue.trim();
}

async function readBlock(
  keyType: KeyType,
  rawKeyValue: string,
  target: Target
): Promise<ForgotBlockStatus> {
  const keyValue = normalizeKeyValue(keyType, rawKeyValue);
  if (!keyValue) return { blocked: false };

  const admin = getAdminClient();
  const now = Date.now();

  const { data: row, error } = await admin
    .from("forgot_auth_blocks")
    .select("*")
    .eq("key_type", keyType)
    .eq("key_value", keyValue)
    .maybeSingle();

  if (error) {
    console.error("readBlock error:", error.message);
    return { blocked: false };
  }

  if (!row) return { blocked: false };

  if (row.is_manual_blocked) {
    return {
      blocked: true,
      target,
      reason: "manual_admin",
      blockedUntil: row.blocked_until || null,
    };
  }

  if (row.blocked_until) {
    const untilMs = new Date(row.blocked_until).getTime();
    if (Number.isFinite(untilMs) && now < untilMs) {
      return {
        blocked: true,
        target,
        reason: "quota_limit",
        blockedUntil: row.blocked_until,
      };
    }

    const { error: clearError } = await admin
      .from("forgot_auth_blocks")
      .update({
        blocked_until: null,
        request_timestamps: [],
        updated_at: new Date(now).toISOString(),
      })
      .eq("id", row.id);

    if (clearError) {
      console.error("readBlock clear expired error:", clearError.message);
    }
  }
  return { blocked: false };
}

export async function checkForgotBlockStatus(
  email?: string
): Promise<ForgotBlockStatus> {
  const ip = await getForgotClientIp();

  const ipStatus = await readBlock("ip", ip, "device");
  if (ipStatus.blocked) return ipStatus;

  const cleanEmail = email ? normalizeEmail(email) : "";
  if (cleanEmail) {
    return readBlock("email", cleanEmail, "account");
  }

  return { blocked: false };
}

export async function getForgotGuardState() {
  return checkForgotBlockStatus();
}

async function addHit(
  keyType: KeyType,
  rawKeyValue: string,
  target: Target,
  blockAt: number,
  note: string
): Promise<ForgotBlockStatus> {
  const keyValue = normalizeKeyValue(keyType, rawKeyValue);
  if (!keyValue) return { blocked: false };

  const admin = getAdminClient();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const { data: existing, error: fetchError } = await admin
    .from("forgot_auth_blocks")
    .select("*")
    .eq("key_type", keyType)
    .eq("key_value", keyValue)
    .maybeSingle();

  if (fetchError) {
    console.error("addHit fetch error:", fetchError.message);
    return { blocked: false };
  }

  if (existing?.is_manual_blocked) {
    return {
      blocked: true,
      target,
      reason: "manual_admin",
      blockedUntil: existing.blocked_until || null,
    };
  }

  if (existing?.blocked_until) {
    const untilMs = new Date(existing.blocked_until).getTime();
    if (Number.isFinite(untilMs) && now < untilMs) {
      return {
        blocked: true,
        target,
        reason: "quota_limit",
        blockedUntil: existing.blocked_until,
      };
    }
  }

  const timestamps = pruneWindow(existing?.request_timestamps, now);
  timestamps.push(now);

  const shouldBlock = timestamps.length >= blockAt;
  const blockedUntil = shouldBlock
    ? new Date(now + BLOCK_MS).toISOString()
    : null;

  const { error: upsertError } = await admin.from("forgot_auth_blocks").upsert(
    {
      key_type: keyType,
      key_value: keyValue,
      request_timestamps: timestamps,
      blocked_until: blockedUntil,
      is_manual_blocked: false,
      block_note: shouldBlock ? note : existing?.block_note || null,
      updated_at: nowIso,
    },
    { onConflict: "key_type,key_value" }
  );

  if (upsertError) {
    console.error("addHit upsert error:", upsertError.message);
    return { blocked: false };
  }

  return shouldBlock
    ? { blocked: true, target, reason: "quota_limit", blockedUntil }
    : { blocked: false };
}

export async function recordUnmatchedAttempt(): Promise<ForgotBlockStatus> {
  const ip = await getForgotClientIp();
  return addHit(
    "ip",
    ip,
    "device",
    IP_UNMATCHED_BLOCK_AT,
    "Blocked for 7 days after 5 unknown-email attempts in 24 hours."
  );
}

export async function recordOtpRequest(email: string): Promise<ForgotBlockStatus> {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return { blocked: false };

  return addHit(
    "email",
    cleanEmail,
    "account",
    EMAIL_OTP_BLOCK_AT,
    "Blocked for 7 days after a 2nd forgot password request within 24 hours."
  );
}

export async function refundOtpRequest(email: string): Promise<void> {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return;

  const admin = getAdminClient();
  const now = Date.now();

  const { data: row, error } = await admin
    .from("forgot_auth_blocks")
    .select("*")
    .eq("key_type", "email")
    .eq("key_value", cleanEmail)
    .maybeSingle();

  if (error) {
    console.error("refundOtpRequest fetch error:", error.message);
    return;
  }

  if (!row || row.is_manual_blocked || row.blocked_until) return;

  const timestamps = pruneWindow(row.request_timestamps, now);
  if (timestamps.length === 0) return;

  timestamps.pop();

  const { error: updateError } = await admin
    .from("forgot_auth_blocks")
    .update({
      request_timestamps: timestamps,
      updated_at: new Date(now).toISOString(),
    })
    .eq("id", row.id);

  if (updateError) {
    console.error("refundOtpRequest update error:", updateError.message);
  }
}

export async function sendForgotOtpAction(input: {
  email: string;
  captchaToken?: string;
  captchaInput?: string;
}): Promise<ForgotActionResult> {
  const cleanEmail = input.email ? normalizeEmail(input.email) : "";
  if (!cleanEmail) {
    return {
      ok: false,
      code: "INVALID_EMAIL",
      error: "Please enter a valid email address.",
    };
  }

  const blockStatus = await checkForgotBlockStatus(cleanEmail);
  if (blockStatus.blocked) {
    await logForgotGuardBlock({
      email: cleanEmail,
      title:
        blockStatus.target === "device"
          ? "Password Reset Blocked (Device)"
          : "Password Reset Blocked (Account)",
      summary: "Blocked from requesting password reset OTP due to active restriction.",
    });
    return {
      ok: false,
      forgotBlocked: true,
      target: blockStatus.target,
      reason: blockStatus.reason,
      blockedUntil: blockStatus.blockedUntil ?? null,
      code: "FORGOT_BLOCKED",
      error: "Too many password reset requests.",
    };
  }

  const admin = getAdminClient();
  const { user: matchedUser, error: listError } = await findAuthUserByEmail(
    admin,
    cleanEmail
  );

  if (listError) {
    return {
      ok: false,
      code: "ACCOUNT_LOOKUP_FAILED",
      error: "Unable to verify account right now.",
    };
  }

  if (!matchedUser) {
    const unmatchedStatus = await recordUnmatchedAttempt();
    if (unmatchedStatus.blocked) {
      await logForgotGuardBlock({
        email: cleanEmail,
        title: "Device Blocked on Reset Attempts (7d)",
        summary:
          "Device blocked for 7 days after 5 unknown-email reset attempts in 24 hours.",
      });
      return {
        ok: false,
        forgotBlocked: true,
        target: unmatchedStatus.target,
        reason: unmatchedStatus.reason,
        blockedUntil: unmatchedStatus.blockedUntil ?? null,
        code: "DEVICE_BLOCKED",
        error: "Too many invalid attempts. Device blocked.",
      };
    }
    return {
      ok: false,
      code: "USER_NOT_FOUND",
      error: "No account found with this email.",
    };
  }

  const hitStatus = await recordOtpRequest(cleanEmail);
  if (hitStatus.blocked) {
    await logForgotGuardBlock({
      email: cleanEmail,
      title: "Password Reset Quota Exceeded (7d)",
      summary:
        "Account blocked for 7 days after exceeding 24-hour password reset OTP limit.",
    });
    return {
      ok: false,
      forgotBlocked: true,
      target: hitStatus.target,
      reason: hitStatus.reason,
      blockedUntil: hitStatus.blockedUntil ?? null,
      code: "QUOTA_EXCEEDED",
      error: "Password reset limit reached for this account.",
    };
  }

  const storageKey = getForgotOtpStorageKey(cleanEmail);

  await admin
    .from("signup_otps")
    .delete()
    .lt("expires_at", new Date().toISOString());

  await admin.from("signup_otps").delete().eq("email", storageKey);

  const otpCode = String(crypto.randomInt(100000, 999999));
  const otpHash = hashOtp(otpCode);
  const expiresAt = new Date(Date.now() + 2 * 60 * 1000).toISOString();

  const { error: insertErr } = await admin.from("signup_otps").insert({
    email: storageKey,
    otp_hash: otpHash,
    attempts: 0,
    expires_at: expiresAt,
  });

  if (insertErr) {
    await refundOtpRequest(cleanEmail);
    await logForgotOtpFailed({
      email: cleanEmail,
      reason: "Could not initialize password reset OTP in database.",
    });
    return {
      ok: false,
      code: "OTP_INIT_FAILED",
      error: "Could not initialize OTP verification.",
    };
  }

  const userName =
    (matchedUser.user_metadata?.full_name as string | undefined)?.split(" ")[0] ||
    cleanEmail.split("@")[0];

  try {
    await sendForgotOtpEmailViaBrevo(cleanEmail, otpCode, userName);
  } catch {
    await admin.from("signup_otps").delete().eq("email", storageKey);
    await refundOtpRequest(cleanEmail);
    await logForgotOtpFailed({
      email: cleanEmail,
      reason: "Failed to deliver password reset OTP email via Brevo.",
    });
    return {
      ok: false,
      code: "OTP_SEND_FAILED",
      error: "Failed to send OTP email. Please try again.",
    };
  }

  return { ok: true };
}

export async function verifyForgotOtpCodeAction(input: {
  email: string;
  otp?: string;
  code?: string;
  token?: string;
}): Promise<
  ForgotActionResult<{ accessToken?: string; refreshToken?: string }>
> {
  const cleanEmail = input.email ? normalizeEmail(input.email) : "";
  const otpToken = (input.otp ?? input.code ?? input.token ?? "").trim();

  if (!cleanEmail || !/^\d{6}$/.test(otpToken)) {
    return {
      ok: false,
      code: "OTP_REQUIRED",
      error: "Please enter a valid 6-digit verification code.",
    };
  }

  const admin = getAdminClient();
  const storageKey = getForgotOtpStorageKey(cleanEmail);

  const { data: record, error: fetchErr } = await admin
    .from("signup_otps")
    .select("*")
    .eq("email", storageKey)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (fetchErr || !record) {
    await logForgotOtpFailed({
      email: cleanEmail,
      reason: "Failed to deliver password reset OTP email via Brevo.",
    });
    return {
      ok: false,
      code: "INVALID_OTP",
      error: "No active OTP found. Please request a new code.",
    };
  }

  if (new Date(record.expires_at).getTime() < Date.now()) {
    await admin.from("signup_otps").delete().eq("id", record.id);
    await logForgotOtpFailed({
      email: cleanEmail,
      reason: "Password reset OTP timed out / expired before verification.",
    });
    return {
      ok: false,
      code: "OTP_EXPIRED",
      error: "OTP has expired. Please request a new code.",
    };
  }

  if (record.attempts >= 5) {
    await admin.from("signup_otps").delete().eq("id", record.id);
    await logForgotOtpFailed({
      email: cleanEmail,
      reason: "Password reset OTP invalidated after 5 failed attempts.",
    });
    return {
      ok: false,
      code: "TOO_MANY_ATTEMPTS",
      error: "Too many wrong attempts. Request a new OTP.",
    };
  }

  const isMatch = hashOtp(otpToken) === record.otp_hash;
  if (!isMatch) {
    const nextAttempts = record.attempts + 1;
    if (nextAttempts >= 5) {
      await admin.from("signup_otps").delete().eq("id", record.id);
      await logForgotOtpFailed({
        email: cleanEmail,
        reason: "Password reset OTP invalidated after 5 wrong attempts.",
      });
      return {
        ok: false,
        code: "TOO_MANY_ATTEMPTS",
        error: "Too many wrong attempts. OTP invalidated.",
      };
    }
    await admin
      .from("signup_otps")
      .update({ attempts: nextAttempts })
      .eq("id", record.id);

      await logForgotOtpFailed({
      email: cleanEmail,
      reason: `Incorrect password reset OTP entered (${5 - nextAttempts} attempt(s) left).`,
    });

    return {
      ok: false,
      code: "INVALID_OTP",
      error: `Invalid OTP. ${5 - nextAttempts} attempt(s) remaining.`,
    };
  }

  await admin.from("signup_otps").delete().eq("id", record.id);
  const resetProofToken = createResetProofToken(cleanEmail);
  return { ok: true, accessToken: resetProofToken };
}

export async function finalizeForgotPasswordAction(input: {
  email?: string;
  accessToken?: string;
  refreshToken?: string;
  newPassword: string;
  recaptchaToken?: string;
}): Promise<ForgotActionResult> {
  const { email, accessToken, newPassword, recaptchaToken } = input;
  const cleanEmail = email ? normalizeEmail(email) : "";

  if (!newPassword || !isStrongPassword(newPassword)) {
    await logForgotPasswordError({
        email: cleanEmail,
        reason: "Password reset rejected: weak password format.",
      });
    return {
      ok: false,
      code: "WEAK_PASSWORD",
      error:
        "Password must be 8-64 characters with uppercase, lowercase, and a number.",
    };
  }

  if (!cleanEmail) {
    return {
      ok: false,
      code: "MISSING_TARGET",
      error: "Email is required.",
    };
  }


  if (!accessToken || !verifyResetProofToken(accessToken, cleanEmail)) {
    await logForgotPasswordError({
      email: cleanEmail,
      reason: "Password reset rejected: OTP proof token expired or invalid.",
    });
    return {
      ok: false,
      code: "SESSION_EXPIRED",
      error: "OTP verification expired or invalid. Please verify OTP again.",
    };
  }


  const captchaOk = await verifyGoogleRecaptcha(recaptchaToken);
  if (!captchaOk) {
    await logForgotPasswordError({
      email: cleanEmail,
      reason: "Password reset rejected: reCAPTCHA verification failed.",
    });
    return {
      ok: false,
      code: "CAPTCHA_FAILED",
      error: "reCAPTCHA verification failed. Please try again.",
    };
  }

  const admin = getAdminClient();
  const { user: targetUser, error: listError } = await findAuthUserByEmail(
    admin,
    cleanEmail
  );

  if (listError) {
    await logForgotPasswordError({
      email: cleanEmail,
      reason: "Password reset failed: unable to look up user account.",
    });
    return {
      ok: false,
      code: "ACCOUNT_LOOKUP_FAILED",
      error: "Unable to find account.",
    };
  }

  if (!targetUser) {
    await logForgotPasswordError({
      email: cleanEmail,
      reason: "Password reset failed: user account not found.",
    });
    return {
      ok: false,
      code: "USER_NOT_FOUND",
      error: "Account not found.",
    };
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(
    targetUser.id,
    { password: newPassword }
  );
  if (updateError) {
    await logForgotPasswordError({
      userId: targetUser.id,
      email: cleanEmail,
      reason: updateError.message || "Failed to update account password.",
    });
    return {
      ok: false,
      code: "UPDATE_FAILED",
      error: updateError.message,
    };
  }

  await logForgotPasswordSuccess({
    userId: targetUser.id,
    email: cleanEmail,
  });

  return { ok: true };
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
  const cleanValue = normalizeKeyValue(input.keyType, input.keyValue);
  if (!cleanValue) {
    return { ok: false as const, error: "Invalid key value." };
  }

  const admin = getAdminClient();
  const nowIso = new Date().toISOString();

  const payload: Record<string, unknown> = {
    key_type: input.keyType,
    key_value: cleanValue,
    is_manual_blocked: input.blocked,
    blocked_until: input.blocked
      ? new Date(Date.now() + BLOCK_MS).toISOString()
      : null,
    block_note: input.note ?? (input.blocked ? "Blocked by admin" : null),
    updated_at: nowIso,
  };

  if (!input.blocked) {
    payload.request_timestamps = [];
  }

  const { error } = await admin
    .from("forgot_auth_blocks")
    .upsert(payload, { onConflict: "key_type,key_value" });

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const };
}

export async function unblockForgotTarget(
  keyType: "ip" | "email",
  keyValue: string
) {
  const cleanValue = normalizeKeyValue(keyType, keyValue);
  if (!cleanValue) {
    return { ok: false as const, error: "Invalid key value." };
  }

  const admin = getAdminClient();

  const { error } = await admin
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

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const };
}
