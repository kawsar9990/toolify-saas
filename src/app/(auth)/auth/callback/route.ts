import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function GET(request: Request) {
  const { searchParams, origin: requestOrigin } = new URL(request.url);
  const origin = process.env.SITE_URL || requestOrigin;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const safeNext =
  next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
    ? next
    : "/";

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

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (!error) {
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

  return NextResponse.redirect(`${origin}/login?error=oauth_callback_failed`);
}