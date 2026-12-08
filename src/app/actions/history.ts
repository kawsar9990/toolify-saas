"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const FREE_PLAN_RETENTION_DAYS = 30;
const PAGE_SIZE = 8;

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

function getAdminClient() {
  return createAdminClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export interface UserHistoryItem {
  id: string;
  category: "security" | "downloads" | "newsletter" | "tool_usage" | string;
  title: string;
  summary: string;
  status: "completed" | "failed" | "blocked" | string;
  device_info: string | null;
  masked_ip: string | null;
  file_size: string | null;
  created_at: string;
}


async function cleanupExpiredHistory(userId: string) {
  const admin = getAdminClient();
  const cutoffIso = new Date(
    Date.now() - FREE_PLAN_RETENTION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await admin
    .from("user_history_logs")
    .delete()
    .eq("user_id", userId)
    .lt("created_at", cutoffIso);
}


export async function fetchUserHistoryAction(params?: {
  offset?: number;
  limit?: number;
}) {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return { ok: false as const, items: [], hasMore: false, total: 0 };
  }

  await cleanupExpiredHistory(user.id);

  const offset = params?.offset ?? 0;
  const limit = params?.limit ?? PAGE_SIZE;

  const cutoffIso = new Date(
    Date.now() - FREE_PLAN_RETENTION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data, count, error } = await ssr
    .from("user_history_logs")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .gte("created_at", cutoffIso)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return { ok: false as const, items: [], hasMore: false, total: 0 };
  }

  const items = (data || []) as UserHistoryItem[];
  const total = count ?? items.length;
  const hasMore = offset + items.length < total;

  return {
    ok: true as const,
    items,
    hasMore,
    total,
  };
}


export async function deleteSingleHistoryAction(historyId: string) {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Unauthorized" };
  }

  const { error } = await ssr
    .from("user_history_logs")
    .delete()
    .eq("id", historyId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const };
}


export async function clearAllUserHistoryAction() {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Unauthorized" };
  }

  const { error } = await ssr
    .from("user_history_logs")
    .delete()
    .eq("user_id", user.id);

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const };
}