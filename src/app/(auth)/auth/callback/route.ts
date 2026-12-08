import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

import {
  logGoogleLoginSuccess,
  logGoogleLoginFailed,
} from "../../../../utils/history/google-login-logs";

export async function GET(request: Request) {
  const { searchParams, origin: requestOrigin } = new URL(request.url);
  const origin = process.env.SITE_URL || requestOrigin;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const oauthError =
    searchParams.get("error_description") || searchParams.get("error");
  const safeNext =
  next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
    ? next
    : "/";


    if (oauthError || !code) {
    await logGoogleLoginFailed({
      reason:
        oauthError || "Google OAuth callback did not include an authorization code.",
    });
    return NextResponse.redirect(`${origin}/login?error=oauth_callback_failed`);
  }


  if (code) {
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

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    await logGoogleLoginFailed({
      reason: error?.message || "Failed to exchange Google OAuth code for session.",
    });
    return NextResponse.redirect(`${origin}/login?error=oauth_callback_failed`);
  }

  await logGoogleLoginSuccess({
    userId: data.user.id,
    email: data.user.email || "",
  });

  const target = new URL(safeNext, origin).toString();
  const safeTarget = JSON.stringify(target).replace(/</g, "\\u003c");

  return new NextResponse(
    `<!doctype html><script>window.location.replace(${safeTarget})</script>`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}
  }
