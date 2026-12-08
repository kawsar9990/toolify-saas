"use server";

import { cookies, headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const SEVENTY_TWO_HOURS_MS = 72 * 60 * 60 * 1000;

export interface ManageAccountResult {
  ok: boolean;
  error?: string;
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Missing Supabase service role configuration.");
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function getSessionUser() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
        }
      },
    },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

async function getDeviceKeys(): Promise<string[]> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const keys: string[] = [];

  const cookieDeviceId =
    cookieStore.get("toolify_device_id")?.value ||
    cookieStore.get("device_id")?.value;
  if (cookieDeviceId) keys.push(cookieDeviceId);

  const forwardedFor = headerStore.get("x-forwarded-for");
  const realIp = headerStore.get("x-real-ip");
  const ip = forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "unknown-ip";
  const ua = headerStore.get("user-agent") || "unknown-ua";
  keys.push(`${ip}:${ua.slice(0, 80)}`);

  return keys;
}


async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.getAll().forEach((c) => {
    if (c.name.startsWith("sb-")) {
      cookieStore.delete(c.name);
    }
  });
}



export async function cleanupExpiredDeactivatedAccounts(): Promise<number> {
  const admin = getAdminClient();
  const nowIso = new Date().toISOString();

  const { data: expiredUsers, error } = await admin
    .from("profiles")
    .select("id")
    .eq("is_deactivated", true)
    .not("delete_after_at", "is", null)
    .lte("delete_after_at", nowIso);

  if (error || !expiredUsers || expiredUsers.length === 0) {
    return 0;
  }

  let deletedCount = 0;

  for (const row of expiredUsers) {
    const userId = row.id as string;
    await admin.from("profiles").delete().eq("id", userId);
    const { error: authDelError } = await admin.auth.admin.deleteUser(userId);
    if (!authDelError) {
      deletedCount += 1;
    }
  }

  return deletedCount;
}


export async function deactivateAccountAction(): Promise<ManageAccountResult> {
  try {
    await cleanupExpiredDeactivatedAccounts();

    const user = await getSessionUser();
    if (!user) {
      return { ok: false, error: "Session expired. Please log in again." };
    }

    const admin = getAdminClient();
    const now = Date.now();
    const deactivatedAt = new Date(now).toISOString();
    const deleteAfterAt = new Date(now + THIRTY_DAYS_MS).toISOString();

  
    await admin.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata || {}),
        account_status: "deactivated",
        deactivated_at: deactivatedAt,
        delete_after_at: deleteAfterAt,
      },
    });


    const { error: profileError } = await admin
      .from("profiles")
      .upsert(
        {
          id: user.id,
          email: user.email,
          is_deactivated: true,
          deactivated_at: deactivatedAt,
          delete_after_at: deleteAfterAt,
        },
        { onConflict: "id" }
      );

    if (profileError) {
      console.error("Deactivate profile update warning:", profileError.message);
    }
    await clearAuthCookies();
    return { ok: true };
  } catch (err) {
    console.error("deactivateAccountAction error:", err);
    return {
      ok: false,
      error: "Could not deactivate account right now. Please try again.",
    };
  }
}


export async function permanentlyDeleteAccountAction(): Promise<ManageAccountResult> {
  try {
    const user = await getSessionUser();
    if (!user) {
      return { ok: false, error: "Session expired. Please log in again." };
    }

    const admin = getAdminClient();
    const deviceKeys = await getDeviceKeys();
    const now = Date.now();
    const blockedUntil = new Date(now + SEVENTY_TWO_HOURS_MS).toISOString();

     const { error: blockError } = await admin.from("device_auth_blocks").upsert(
      deviceKeys.map((device_key) => ({
        device_key,
        target: "device",
        mode: "temporary",
        reason: "account_deleted_72h",
        blocked_by_email: user.email ?? null,
        blocked_at: new Date(now).toISOString(),
        expires_at: blockedUntil,
        is_active: true,
      })),
      { onConflict: "device_key" }
    );

    if (blockError) {
      console.error("Device 72h block insert warning:", blockError.message);
    }


    const { error: profileDelError } = await admin
      .from("profiles")
      .delete()
      .eq("id", user.id);

    if (profileDelError) {
      console.error("Profile delete warning:", profileDelError.message);
    }
    const { error: authDeleteError } = await admin.auth.admin.deleteUser(user.id);
    if (authDeleteError) {
      return {
        ok: false,
        error: authDeleteError.message || "Failed to delete account.",
      };
    }
    
    await clearAuthCookies();
    return { ok: true };
  } catch (err) {
    console.error("permanentlyDeleteAccountAction error:", err);
    return {
      ok: false,
      error: "Failed to permanently delete account. Please try again.",
    };
  }
}



export async function checkDeviceBlock(): Promise<{ blocked: boolean; expiresAt?: string }> {
  const admin = getAdminClient();
  const deviceKeys = await getDeviceKeys();
  const now = Date.now();

  const { data, error } = await admin
    .from("device_auth_blocks")
    .select("device_key, expires_at, mode")
    .in("device_key", deviceKeys)
    .eq("is_active", true);

  if (error || !data || data.length === 0) return { blocked: false };

  const expiredKeys: string[] = [];
  let activeUntil: string | undefined;
  let permanent = false;

  for (const row of data) {
    if (row.mode === "permanent") {
      permanent = true;
      continue;
    }

    if (row.expires_at && new Date(row.expires_at).getTime() > now) {
      if (!activeUntil || row.expires_at > activeUntil) activeUntil = row.expires_at;
    } else {
      expiredKeys.push(row.device_key);
    }
  }

  if (expiredKeys.length > 0) {
    await admin
      .from("device_auth_blocks")
      .update({ is_active: false })
      .in("device_key", expiredKeys);
  }

  if (permanent || activeUntil) return { blocked: true, expiresAt: activeUntil };
  return { blocked: false };
}
