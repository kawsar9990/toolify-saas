
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";

import ProfileDashboardShell from "./ProfileDashboardShell";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

async function getProfileUser() {
  await connection();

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
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
          }
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

async function AuthenticatedProfileShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getProfileUser();

  if (!user) {
    redirect("/login?next=/profile");
  }

  return (
    <ProfileDashboardShell userEmail={user.email ?? "Account"}>
      {children}
    </ProfileDashboardShell>
  );
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <ToolLoader
          fullScreen={true}
          lockScroll={true}
          size="sm"
          label="Loading profile..."
        />
      }
    >
      <AuthenticatedProfileShell>
        {children}
      </AuthenticatedProfileShell>
    </Suspense>
  );
}
