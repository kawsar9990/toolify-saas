"use server";

import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { buildOtpEmailHtml } from "@/lib/otp-email-template";
import {
  checkIpBlockStatus,
  checkAnyDeviceBlock,
  recordIpAuthActivity,
  checkAccountBlockStatus,
  recordAccountAuthActivity,
} from "./auth-guard";

import {
  logNewSignupCompleted,
  logNewLogin,
  logDeviceBlocked,
  logAccountBlocked,
} from "../../utils/history/auth-logs";
import {
  logOtpSent,
  logOtpTimedOut,
  logOtpFailed,
  logOtpVerified,
  logOtpBlocked,
} from "../../utils/history/otp-logs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const turnstileSecret = process.env.TURNSTILE_SECRET_KEY!;
const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY!;
const brevoApiKey = process.env.BREVO_API_KEY!;
const brevoSenderEmail = process.env.BREVO_SENDER_EMAIL!;
const brevoSenderName = process.env.BREVO_SENDER_NAME || "Toolify";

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


function hashOtp(otp: string) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}


function isStrongPassword(pass: string) {
  return (
    pass.length >= 8 &&
    pass.length <= 64 &&
    !/\s/.test(pass) &&
    !/["'\\`]/.test(pass) &&
    /[0-9]/.test(pass) &&
    /[a-z]/.test(pass) &&
    /[A-Z]/.test(pass)
  );
}

const otpQuotaHistory = new Map<string, number[]>();

function checkAndRecordOtpQuota(key: string) {
  const now = Date.now();
  const oneHourMs = 60 * 60 * 1000;
  const twentyFourHoursMs = 24 * 60 * 60 * 1000;

  const timestamps = (otpQuotaHistory.get(key) || []).filter(
    (ts) => now - ts < twentyFourHoursMs
  );

  if (timestamps.length >= 3) {
    otpQuotaHistory.set(key, timestamps);
    return {
      ok: false as const,
      error: "Daily OTP limit reached (max 3 per 24 hours). Please try again later.",
    };
  }

  const lastHourCount = timestamps.filter((ts) => now - ts < oneHourMs).length;
  if (lastHourCount >= 2) {
    otpQuotaHistory.set(key, timestamps);
    return {
      ok: false as const,
      error: "Hourly OTP limit reached (max 2 per hour). Please try again later.",
    };
  }


  if (timestamps.length > 0) {
    const lastSentAt = timestamps[timestamps.length - 1];
    const elapsedSec = (now - lastSentAt) / 1000;

    const cooldownSec =
      timestamps.length === 1 ? 180 : timestamps.length === 2 ? 420 : 600;

    if (elapsedSec < cooldownSec) {
      const remainingSec = Math.ceil(cooldownSec - elapsedSec);
      const mins = Math.floor(remainingSec / 60);
      const secs = remainingSec % 60;
      const waitLabel = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

      return {
        ok: false as const,
        error: `Please wait ${waitLabel} before requesting another OTP.`,
      };
    }
  }


  timestamps.push(now);
  otpQuotaHistory.set(key, timestamps);
  return { ok: true as const };
}

async function getClientIp() {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown-ip"
  );
}


async function verifyTurnstileToken(token: string) {
  if (!token || !turnstileSecret) return false;
  const formData = new URLSearchParams();
  formData.append("secret", turnstileSecret);
  formData.append("response", token);

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: formData,
      cache: "no-store",
    }
  );
  const data = await res.json();
  return Boolean(data.success);
}

async function verifyRecaptchaToken(token: string) {
  if (!token || !recaptchaSecret) return false;
  const params = new URLSearchParams();
  params.append("secret", recaptchaSecret);
  params.append("response", token);

  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    body: params,
    cache: "no-store",
  });
  const data = await res.json();
  return Boolean(data.success);
}

async function sendOtpEmailViaBrevo(toEmail: string, otp: string, name: string) {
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
      subject: `${otp} is your Toolify verification code`,
      htmlContent,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to send OTP email via Brevo.");
  }
}

// otp controll
export async function getSignupOtpEnabled(): Promise<boolean> {
  return true;
}

export interface RequestSignupOtpInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  gender: string;
  nationality: string;
  turnstileToken: string;
  recaptchaToken: string;
}


export async function requestSignupOtp(input: RequestSignupOtpInput) {
  
  const ipStatus = await checkAnyDeviceBlock();
  if (ipStatus.blocked) {
    return {
      ok: false,
      ipBlocked: true,
      blockReason: ipStatus.reason,
      error: "Your device is temporarily restricted due to unusual activity.",
    };
  }
  
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const gender = input.gender.trim();
  const nationality = input.nationality.trim();

  if (!firstName || !lastName) {
    return { ok: false, error: "First name and last name are required." };
  }

  if (firstName.length > 50 || lastName.length > 50 || nationality.length > 60) {
    return {
      ok: false,
      error: "Name must be 50 characters or less and nationality 60 characters or less.",
    };
  }

  if (!/^\p{L}+$/u.test(firstName) || !/^\p{L}+$/u.test(lastName)) {
    return {
      ok: false,
      error: "First name and last name must contain letters only.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  if (!/^\d{6,15}$/.test(phone)) {
    return { ok: false, error: "Please enter a valid phone number (digits only)." };
  }

  if (!isStrongPassword(input.password)) {
    return {
      ok: false,
      error: "Password must be 8-64 chars with uppercase, lowercase, and a number.",
    };
  }

  if (!["male", "female", "other"].includes(gender)) {
    return { ok: false, error: "Please select a valid gender." };
  }

  if (!nationality) {
    return { ok: false, error: "Nationality is required." };
  }

  const humanVerified = await verifyTurnstileToken(input.turnstileToken);
  if (!humanVerified) {
    return { ok: false, error: "Security check failed. Please complete Turnstile again." };
  }

  const recaptchaVerified = await verifyRecaptchaToken(input.recaptchaToken);
  if (!recaptchaVerified) {
    return { ok: false, error: "Please complete the reCAPTCHA verification." };
  }

  const admin = getAdminSupabase();
  const otpEnabled = await getSignupOtpEnabled();
  const fullName = `${firstName} ${lastName}`.trim();

  if (!otpEnabled) {
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        phone,
        gender,
        nationality,
      },
    });

    if (createErr || !created.user) {
      return {
        ok: false,
        error: createErr?.message || "Could not create account. Email may already be in use.",
      };
    }

    const ssr = await getSsrSupabase();
    const { error: signInErr } = await ssr.auth.signInWithPassword({
      email,
      password: input.password,
    });

    if (signInErr) {
      return { ok: false, error: "Account created, please log in manually." };
    }

    await logNewSignupCompleted({
      userId: created.user.id,
      email,
      viaOtp: false,
    });

    return { ok: true, otpRequired: false };
  }

  const clientIp = await getClientIp();
  const emailQuota = checkAndRecordOtpQuota(`otp:email:${email}`);
  if (!emailQuota.ok) {
    await logOtpBlocked({
      email,
      flow: "signup",
      reason: emailQuota.error,
    });
    return { ok: false, error: emailQuota.error };
  }

  const ipQuota = checkAndRecordOtpQuota(`otp:ip:${clientIp}`);
  if (!ipQuota.ok) {
    await logOtpBlocked({
      email,
      flow: "signup",
      reason: ipQuota.error,
    });
    return { ok: false, error: ipQuota.error };
  }

  await admin
    .from("signup_otps")
    .delete()
    .lt("expires_at", new Date().toISOString());

  await admin.from("signup_otps").delete().eq("email", email);

  const otpCode = String(crypto.randomInt(100000, 999999));
  const otpHash = hashOtp(otpCode);
  const expiresAt = new Date(Date.now() + 2 * 60 * 1000).toISOString();

  const { error: insertErr } = await admin.from("signup_otps").insert({
    email,
    otp_hash: otpHash,
    attempts: 0,
    expires_at: expiresAt,
  });

  if (insertErr) {
    return { ok: false, error: "Could not initialize OTP verification." };
  }

  try {
    await sendOtpEmailViaBrevo(email, otpCode, firstName);
  } catch {
    await admin.from("signup_otps").delete().eq("email", email);
    return { ok: false, error: "Failed to send OTP email. Please try again." };
  }

  await logOtpSent({
    email,
    flow: "signup",
  });

  return { ok: true, otpRequired: true };
}


export interface VerifySignupOtpPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  gender: string;
  nationality: string;
  otp: string;
}


export async function verifySignupOtpAndCreateUser(payload: VerifySignupOtpPayload) {
  
  const ipStatus = await checkAnyDeviceBlock();
  if (ipStatus.blocked) {
    await logDeviceBlocked({
      email: payload.email.trim().toLowerCase(),
      permanent: ipStatus.reason === "permanent",
      reason: "Signup OTP verification blocked on restricted device.",
    });
    return {
      ok: false,
      ipBlocked: true,
      blockReason: ipStatus.reason,
      error: "Your device is temporarily restricted due to unusual activity.",
    };
  }
  
  const email = payload.email.trim().toLowerCase();
  const otp = payload.otp.trim();

  if (!/^\d{6}$/.test(otp)) {
    return { ok: false, error: "Please enter a valid 6-digit OTP." };
  }
  if (!isStrongPassword(payload.password)) {
    return { ok: false, error: "Invalid session data. Please restart sign up." };
  }

  const admin = getAdminSupabase();

  const { data: record, error: fetchErr } = await admin
    .from("signup_otps")
    .select("*")
    .eq("email", email)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (fetchErr || !record) {
    return { ok: false, error: "No active OTP found. Please request a new code." };
  }

  if (new Date(record.expires_at).getTime() < Date.now()) {
    await admin.from("signup_otps").delete().eq("id", record.id);
    await logOtpTimedOut({
      email,
      flow: "signup",
    });
    return {
      ok: false,
      error: "OTP has expired. Please request a new code.",
    };
  }

  if (record.attempts >= 5) {
    await admin.from("signup_otps").delete().eq("id", record.id);
    await logOtpBlocked({
      email,
      flow: "signup",
      reason: "Signup OTP invalidated after 5 failed attempts.",
    });
    return {
      ok: false,
      error: "Too many wrong attempts. Request a new OTP.",
    };
  }

  const isMatch = hashOtp(otp) === record.otp_hash;
  if (!isMatch) {
    const nextAttempts = record.attempts + 1;
    if (nextAttempts >= 5) {
      await admin.from("signup_otps").delete().eq("id", record.id);
      await logOtpBlocked({
        email,
        flow: "signup",
        reason: "Signup OTP invalidated after 5 failed attempts.",
      });
      return { ok: false, error: "Too many wrong attempts. OTP invalidated." };
    }
    await admin
      .from("signup_otps")
      .update({ attempts: nextAttempts })
      .eq("id", record.id);

      await logOtpFailed({
      email,
      flow: "signup",
      reason: `Wrong OTP code entered (${5 - nextAttempts} attempt(s) remaining).`,
     });

    return {
      ok: false,
      error: `Invalid OTP. ${5 - nextAttempts} attempt(s) remaining.`,
    };
  }

  await admin.from("signup_otps").delete().eq("id", record.id);

  const fullName = `${payload.firstName.trim()} ${payload.lastName.trim()}`.trim();
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password: payload.password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      phone: payload.phone.trim(),
      gender: payload.gender.trim(),
      nationality: payload.nationality.trim(),
    },
  });

  if (createErr || !created.user) {
    return {
      ok: false,
      error: createErr?.message || "Could not create account. Email may already exist.",
    };
  }

  await logOtpVerified({
    userId: created.user.id,
    email,
    flow: "signup",
  });


  const ssr = await getSsrSupabase();
  const { error: signInErr } = await ssr.auth.signInWithPassword({
    email,
    password: payload.password,
  });

  if (signInErr) {
    return { ok: false, error: "Account created! Please go to login page." };
  }

  return { ok: true };
}



export async function loginWithPassword(emailInput: string, password: string) {
  const email = emailInput.trim().toLowerCase();
  const ipStatus = await checkAnyDeviceBlock();
  if (ipStatus.blocked) {
    await logDeviceBlocked({
      email,
      permanent: ipStatus.reason === "permanent",
      reason: "Sign-in attempt blocked on restricted device.",
    });
    return {
      ok: false,
      ipBlocked: true,
      blockReason: ipStatus.reason,
      error: "Your device is currently blocked from accessing accounts.",
    };
  }

  const ssr = await getSsrSupabase();
  const { data, error } = await ssr.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: error?.message || "Invalid email or password.",
    };
  }

  const userId = data.user.id;

  const accStatus = await checkAccountBlockStatus(userId);
  if (accStatus.blocked) {
    await ssr.auth.signOut();
    await logAccountBlocked({
      userId,
      email,
      permanent: accStatus.reason === "permanent",
      reason:
        accStatus.reason === "permanent"
          ? "Account permanently suspended."
          : "Account temporarily blocked for 24 hours.",
    });
    return {
      ok: false,
      accountBlocked: true,
      blockReason: accStatus.reason,
      error:
        accStatus.reason === "permanent"
          ? "Your account has been permanently suspended due to repeated policy violations."
          : "Your account is temporarily suspended for 24 hours due to excessive login/logout activity.",
    };
  }

  const nextIpState = await recordIpAuthActivity();
  const nextAccState = await recordAccountAuthActivity(userId, email);

  if (nextIpState.blocked || nextAccState.blocked) {
    await ssr.auth.signOut();
    return {
      ok: false,
      ipBlocked: nextIpState.blocked,
      accountBlocked: nextAccState.blocked,
      blockReason: nextIpState.reason || nextAccState.reason,
      error:
        "Limit exceeded (10 login/logout actions in 24 hours). Access has been suspended.",
    };
  }

  await logNewLogin({
    userId,
    email,
    method: "password",
  });

  return { ok: true };
}

export async function logoutUser() {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (user) {
    await recordIpAuthActivity();
    await recordAccountAuthActivity(user.id, user.email || "");
  }

  await ssr.auth.signOut();
  return { ok: true };
}