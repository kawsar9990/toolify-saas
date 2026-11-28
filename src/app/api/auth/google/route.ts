import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { checkIpBlockStatus } from "@/app/actions/auth-guard";

export async function GET(request: Request) {
 const origin = process.env.SITE_URL || new URL(request.url).origin;

  const ipStatus = await checkIpBlockStatus();
  if (ipStatus.blocked) {
    return NextResponse.redirect(`${origin}/login?blocked=device`);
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

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error || !data.url) {
    return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
  }

  return NextResponse.redirect(data.url);
}