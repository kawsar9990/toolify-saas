"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { logNewsletterSubscribed } from "../../utils/history/newsletter-logs";

export async function subscribeNewsletterAction(input: {
  email: string;
  agreed: boolean;
}) {
  const cleanEmail = input.email.trim().toLowerCase();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  if (!input.agreed) {
    return { ok: false, error: "Please check the permission box first." };
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "You must be logged in to subscribe." };
  }

  const { error } = await supabase
    .from("newsletter_subscribers")
    .upsert(
      {
        user_id: user.id,
        email: cleanEmail,
        agreed: true,
      },
      { onConflict: "email" }
    );

  if (error) {
    return { ok: false, error: "Failed to save subscription to database." };
  }

  await logNewsletterSubscribed({
    userId: user.id,
    email: cleanEmail,
  });

  return { ok: true };
}