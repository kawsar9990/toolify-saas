"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { revalidatePath } from "next/cache";
import { randomInt } from "crypto";
import type { SupportTicket, SupportTicketInput } from "@/types/profile/support.types";

async function getSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(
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
          } catch {}
        },
      },
    }
  );
}

export async function submitSupportTicket(formData: SupportTicketInput) {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { error: "Please log in again to submit a support ticket." };
  }

  const subject = formData.subject.trim();
  const message = formData.message.trim();

  if (!subject || !message) {
    return { error: "Subject and details are required." };
  }

  const ticketCode = `TLF-${randomInt(100000, 1000000)}`;

  const { error } = await supabase.from("support_tickets").insert({
    ticket_code: ticketCode,
    user_id: user.id,
    user_email: user.email,
    topic: formData.topic,
    subject,
    message,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile/support");
  return { ticketCode };
}


export async function getUserSupportTickets(): Promise<SupportTicket[]> {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("support_tickets")
    .select("id, ticket_code, topic, subject, status, admin_reply, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return (data ?? []) as SupportTicket[];
}


export async function deleteSupportTicket(ticketId: string) {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("support_tickets")
    .delete()
    .eq("id", ticketId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile/support");
  return { success: true };
}