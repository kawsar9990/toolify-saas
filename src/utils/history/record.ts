"use server";

import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { maskIpAddress, parseDeviceLabel } from "./format";
import type { RecordHistoryInput } from "@/types/profile/history.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

function getAdminClient() {
  if (!supabaseServiceRoleKey) return null;
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function resolveUserAccount(input: {
  userId?: string | null;
  email?: string | null;
}): Promise<{ id: string; email: string | null } | null> {
  const admin = getAdminClient();
  if (!admin) return null;

  try {
    if (input.userId) {
      if (input.email) {
        return { id: input.userId, email: input.email.trim().toLowerCase() };
      }
      const { data } = await admin.auth.admin.getUserById(input.userId);
      if (data?.user) {
        return { id: data.user.id, email: data.user.email ?? null };
      }
      return { id: input.userId, email: null };
    }

    if (input.email) {
      const targetEmail = input.email.trim().toLowerCase();
      let page = 1;
      const perPage = 1000;

      while (true) {
        const { data, error } = await admin.auth.admin.listUsers({
          page,
          perPage,
        });

        if (error || !data?.users) return null;

        const matched = data.users.find(
          (u) => u.email?.trim().toLowerCase() === targetEmail
        );
        if (matched) {
          return { id: matched.id, email: matched.email ?? targetEmail };
        }
        if (data.users.length < perPage) return null;
        page += 1;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function recordHistoryLog(input: RecordHistoryInput): Promise<void> {
  try {
    const admin = getAdminClient();
    if (!admin) return;

    const account = await resolveUserAccount({
      userId: input.userId,
      email: input.email,
    });

    if (!account) return;

    const reqHeaders = await headers();
    const userAgent = reqHeaders.get("user-agent") || "";
    const forwardedFor =
      reqHeaders.get("x-forwarded-for") || reqHeaders.get("x-real-ip") || "";

    const deviceInfo = parseDeviceLabel(userAgent);
    const maskedIp = maskIpAddress(forwardedFor);

    await admin.from("user_history_logs").insert({
      user_id: account.id,
      user_email: account.email,
      category: input.category,
      title: input.title,
      summary: input.summary,
      status: input.status ?? "completed",
      device_info: deviceInfo,
      masked_ip: maskedIp,
      file_size: input.fileSize ?? null,
    });
  } catch {
  }
}