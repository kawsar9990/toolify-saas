"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export interface RealProfileData {
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  gender: string;
  avatarUrl: string | null;
  planTier: "free" | "pro";
  planCycle: string | null;
  proExpiresAt: string | null;
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function fetchProfileInfoAction(): Promise<{
  ok: boolean;
  data: RealProfileData;
}> {
  const emptyData: RealProfileData = {
    fullName: "None",
    email: "None",
    phone: "None",
    nationality: "None",
    gender: "None",
    avatarUrl: null,
    planTier: "free",
    planCycle: null,
    proExpiresAt: null,
  };

  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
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

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { ok: false, data: emptyData };
    }

    let profileRow: Record<string, unknown> | null = null;
    try {
      const { data } = await supabase
        .from("profiles")
        .select(
          "first_name, last_name, phone, gender, nationality, avatar_url, plan_tier, plan_cycle, pro_expires_at"
        )
        .eq("id", user.id)
        .maybeSingle();
      profileRow = data;
    } catch {
      profileRow = null;
    }

    const meta = (user.user_metadata || {}) as Record<string, unknown>;

    const firstName =
      cleanText(profileRow?.first_name) ||
      cleanText(meta.first_name) ||
      cleanText(meta.given_name) ||
      (cleanText(meta.full_name)?.split(/\s+/)[0] ?? null);

    const lastName =
      cleanText(profileRow?.last_name) ||
      cleanText(meta.last_name) ||
      cleanText(meta.family_name) ||
      (() => {
        const parts = cleanText(meta.full_name)?.split(/\s+/) || [];
        return parts.length > 1 ? parts.slice(1).join(" ") : null;
      })();

    const fullName = [firstName, lastName].filter(Boolean).join(" ").trim() || "None";
    const email = cleanText(user.email) || "None";
    const phone =
      cleanText(profileRow?.phone) ||
      cleanText(meta.phone) ||
      cleanText(user.phone) ||
      "None";
    const nationality =
      cleanText(profileRow?.nationality) ||
      cleanText(meta.nationality) ||
      "None";
    const gender =
      cleanText(profileRow?.gender) || cleanText(meta.gender) || "None";
    const avatarUrl =
      cleanText(profileRow?.avatar_url) ||
      cleanText(meta.avatar_url) ||
      cleanText(meta.picture) ||
      null;

    const rawTier = cleanText(profileRow?.plan_tier);
    const proExpiresAt = cleanText(profileRow?.pro_expires_at);
    const isExpired =
      proExpiresAt !== null && new Date(proExpiresAt).getTime() < Date.now();
    const planTier: "free" | "pro" =
      rawTier === "pro" && !isExpired ? "pro" : "free";
    const planCycle =
      planTier === "pro" ? cleanText(profileRow?.plan_cycle) : null;

    return {
      ok: true,
      data: {
        fullName,
        email,
        phone,
        nationality,
        gender,
        avatarUrl,
        planTier,
        planCycle,
        proExpiresAt: planTier === "pro" ? proExpiresAt : null,
      },
    };
  } catch {
    return { ok: false, data: emptyData };
  }
}



export async function updateProfileInfoAction(input: {
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  nationality: string;
  avatarUrl?: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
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

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { ok: false, error: "Unauthorized user." };
    }

    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
    const phone = input.phone.trim();
    const gender = input.gender.trim();
    const nationality = input.nationality.trim();
    const avatarUrl = (input.avatarUrl || "").trim();

    const { error: dbError } = await supabase.from("profiles").upsert({
      id: user.id,
      first_name: firstName,
      last_name: lastName,
      email: user.email || "",
      phone,
      gender,
      nationality,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    });

    if (dbError) {
      return { ok: false, error: dbError.message };
    }

    const { error: metaError } = await supabase.auth.updateUser({
      data: {
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        phone,
        gender,
        nationality,
        avatar_url: avatarUrl || null,
        custom_avatar_url: avatarUrl || null,
      },
    });

    if (metaError) {
      return { ok: false, error: metaError.message };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to update profile." };
  }
}