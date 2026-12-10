"use server";

import crypto from "crypto";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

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
        } catch {}
      },
    },
  });
}

export async function activateProPlanInstant(
  billingCycle: "monthly" | "yearly",
  amount: number
) {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please log in first." };
  }

  const days = billingCycle === "yearly" ? 365 : 30;
  const expiresAt = new Date(
    Date.now() + days * 24 * 60 * 60 * 1000
  ).toISOString();

  const admin = getAdminSupabase();

  const { error: updateErr } = await admin
    .from("profiles")
    .update({
      plan_tier: "pro",
      plan_cycle: billingCycle,
      pro_expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (updateErr) {
    return { ok: false, error: updateErr.message };
  }


  const demoTxId = `DEMO-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  await admin.from("membership_payments").insert({
    user_id: user.id,
    plan_tier: "pro",
    billing_cycle: billingCycle,
    amount: Number(amount) || 0,
    currency: "BDT",
    payment_method: "instant_demo",
    transaction_id: demoTxId,
    status: "paid",
  });

  return { ok: true, expiresAt, transactionId: demoTxId };
}

export interface PaymentHistoryItem {
  id: string;
  plan_tier: string;
  billing_cycle: string;
  amount: number;
  currency: string;
  payment_method: string;
  transaction_id: string | null;
  status: string;
  created_at: string;
}

export async function fetchBillingOverviewAction() {
  const ssr = await getSsrSupabase();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  if (!user) {
    return {
      authenticated: false,
      isPro: false,
      planTier: "free" as const,
      planCycle: null as string | null,
      proExpiresAt: null as string | null,
      payments: [] as PaymentHistoryItem[],
    };
  }

  const admin = getAdminSupabase();

  const [{ data: profile }, { data: payments }] = await Promise.all([
    admin
      .from("profiles")
      .select("plan_tier, plan_cycle, pro_expires_at")
      .eq("id", user.id)
      .maybeSingle(),
    admin
      .from("membership_payments")
      .select(
        "id, plan_tier, billing_cycle, amount, currency, payment_method, transaction_id, status, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const proExpiresAt = profile?.pro_expires_at || null;
  const isExpired =
    proExpiresAt !== null && new Date(proExpiresAt).getTime() < Date.now();
  const isPro = profile?.plan_tier === "pro" && !isExpired;

  return {
    authenticated: true,
    isPro,
    planTier: isPro ? ("pro" as const) : ("free" as const),
    planCycle: isPro ? profile?.plan_cycle || "monthly" : null,
    proExpiresAt: isPro ? proExpiresAt : null,
    payments: (payments || []) as PaymentHistoryItem[],
  };
}