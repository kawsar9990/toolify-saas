"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import {
  checkAnyDeviceBlock,
  recordIpAuthActivity,
  checkAccountBlockStatus,
  recordAccountAuthActivity,
} from "./auth-guard";

import {
  logNewLogin,
  logLoginFailed,
  logDeviceBlocked,
  logAccountBlocked,
} from "../../utils/history/auth-logs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const turnstileSecretKey = process.env.TURNSTILE_SECRET_KEY || "";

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
        } catch {}
      },
    },
  });
}

function getAdminSupabase() {
  if (!supabaseServiceRoleKey) return null;
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}


async function reactivateDeactivatedUser(
  userId: string,
  metadata: Record<string, unknown> | undefined
): Promise<{ ok: boolean; error?: string }> {
  const admin = getAdminSupabase();
  if (!admin) return { ok: true };

  const { data: profile } = await admin
    .from("profiles")
    .select("is_deactivated, delete_after_at")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.is_deactivated) return { ok: true };

  if (
    profile.delete_after_at &&
    new Date(profile.delete_after_at).getTime() <= Date.now()
  ) {
    await admin.from("profiles").delete().eq("id", userId);
    await admin.auth.admin.deleteUser(userId);
    return { ok: false, error: "This account has been permanently deleted." };
  }

  await admin
    .from("profiles")
    .update({ is_deactivated: false, deactivated_at: null, delete_after_at: null })
    .eq("id", userId);

  const { deactivated_at: _d, delete_after_at: _x, account_status: _s, ...rest } =
    (metadata || {}) as Record<string, unknown>;
  await admin.auth.admin.updateUserById(userId, {
    user_metadata: { ...rest, account_status: "active" },
  });

  return { ok: true };
}



async function doesEmailExist(email: string): Promise<boolean | null> {
  const admin = getAdminSupabase();
  if (!admin) return null;

  try {
    let page = 1;
    const perPage = 1000;

    while (true) {
      const { data, error } = await admin.auth.admin.listUsers({
        page,
        perPage,
      });

      if (error || !data?.users) {
        return null;
      }

      const found = data.users.some(
        (u) => u.email?.trim().toLowerCase() === email
      );
      if (found) return true;

      if (data.users.length < perPage) {
        return false;
      }

      page += 1;
    }
  } catch {
    return null;
  }
}


async function verifyTurnstile(token?: string): Promise<boolean> {
  if (!turnstileSecretKey) return true;
  if (!token) return false;

  const formData = new URLSearchParams();
  formData.append("secret", turnstileSecretKey);
  formData.append("response", token);

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: formData,
    }
  );
  const data = await res.json();
  return Boolean(data?.success);
}

export interface LoginActionResult {
  ok: boolean;
  error?: string;
  errorType?: "EMAIL_NOT_FOUND" | "INVALID_PASSWORD" | "OTHER";
  ipBlocked?: boolean;
  accountBlocked?: boolean;
  blockReason?: "temporary" | "permanent";
}



export async function loginUserAction(payload: {
  email: string;
  password: string;
  rememberMe: boolean;
  turnstileToken?: string;
}): Promise<LoginActionResult> {
  const email = payload.email.trim().toLowerCase();

  const ipStatus = await checkAnyDeviceBlock(); 
  if (ipStatus.blocked) {
    await logDeviceBlocked({
      email,
      permanent: ipStatus.reason === "permanent",
      reason: "Sign-in blocked because device is restricted.",
    });
    return {
      ok: false,
      ipBlocked: true,
      blockReason: ipStatus.reason,
      error: "This device is currently blocked from signing in.",
    };
  }

  const turnstileOk = await verifyTurnstile(payload.turnstileToken);
  if (!turnstileOk) {
    return {
      ok: false,
      error: "Security verification failed. Please complete Turnstile again.",
    };
  }

  const ssr = await getSsrSupabase();
  const { data, error } = await ssr.auth.signInWithPassword({
    email,
    password: payload.password,
  });


  if (error || !data.user) {
    const emailExists = await doesEmailExist(email);

    if (emailExists === false) {
      return {
        ok: false,
        errorType: "EMAIL_NOT_FOUND",
        error: "No account found with this email. Please sign up first.",
      };
    }

    if (emailExists === true) {
      await logLoginFailed({
        email,
        reason: "Invalid password entered during sign-in.",
      });

      return {
        ok: false,
        errorType: "INVALID_PASSWORD",
        error: "Invalid password. Please try again.",
      };
    }

    await logLoginFailed({
      email,
      reason: error?.message || "Invalid email or password.",
    });

    return {
      ok: false,
      errorType: "OTHER",
      error: error?.message || "Invalid email or password.",
    };
  }

    
  const userId = data.user.id;

  const reactivation = await reactivateDeactivatedUser(
    userId,
    data.user.user_metadata
  );
  if (!reactivation.ok) {
    await ssr.auth.signOut();
    return { ok: false, errorType: "OTHER", error: reactivation.error };
  }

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
      errorType: "OTHER",
      accountBlocked: true,
      blockReason: accStatus.reason,
      error:
        accStatus.reason === "permanent"
          ? "This account has been permanently suspended."
          : "This account is temporarily blocked for 24 hours.",
    };
  };

  const ipNext = await recordIpAuthActivity();
  const accNext = await recordAccountAuthActivity(userId, email);

  if (ipNext.blocked || accNext.blocked) {
    await ssr.auth.signOut();
    return {
      ok: false,
      errorType: "OTHER",
      ipBlocked: ipNext.blocked,
      accountBlocked: accNext.blocked,
      blockReason: ipNext.blocked ? ipNext.reason : accNext.reason,
      error:
        "Limit exceeded (10 login/logout actions in 24 hours). Access restricted.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set("toolify_remember_me", payload.rememberMe ? "1" : "0", {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: payload.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
  });

  await logNewLogin({
    userId,
    email,
    method: "password",
  });

  return { ok: true };
}