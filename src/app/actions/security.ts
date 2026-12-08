"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function getSsrClient() {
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

export async function changePasswordAction(input: {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{
  ok: boolean;
  error?: string;
  isGoogleAccount?: boolean;
}> {
  try {
    const oldPassword = input.oldPassword;
    const newPassword = input.newPassword;
    const confirmPassword = input.confirmPassword;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return {
        ok: false,
        error: "Please fill in Old Password, New Password, and Confirm Password.",
      };
    }

    if (newPassword !== confirmPassword) {
      return {
        ok: false,
        error: "New Password and Confirm Password do not match.",
      };
    }

    if (newPassword.length < 8) {
      return {
        ok: false,
        error: "New Password must be at least 8 characters long.",
      };
    }

    if (oldPassword === newPassword) {
      return {
        ok: false,
        error: "New Password must be different from Old Password.",
      };
    }

    const supabase = await getSsrClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || !user.email) {
      return { ok: false, error: "Unauthorized session. Please log in again." };
    }

    const provider = (user.app_metadata?.provider as string | undefined) || "";
    const providers = Array.isArray(user.app_metadata?.providers)
      ? (user.app_metadata.providers as string[])
      : [];

    const isGoogleOnly =
      provider === "google" ||
      (providers.includes("google") && !providers.includes("email"));

      
    if (isGoogleOnly) {
      return {
        ok: false,
        isGoogleAccount: true,
        error:
          "Old password does not match for a Google sign-in account. Please use Forgot Password to set or reset a password.",
      };
    }

    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: oldPassword,
    });

    if (verifyError) {
      return {
        ok: false,
        error: "Old password is incorrect.",
      };
    }


    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      return {
        ok: false,
        error: updateError.message || "Failed to update password.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Something went wrong while changing password.",
    };
  }
}