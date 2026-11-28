import { createClient } from "@supabase/supabase-js";

export interface ContactFormPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const emailjsServiceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const emailjsTemplateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const emailjsPublicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

export async function submitContactMessage(payload: ContactFormPayload) {
  const cleanName = payload.name.trim();
  const cleanEmail = payload.email.trim().toLowerCase();
  const cleanPhone = (payload.phone || "").trim();
  const cleanSubject = payload.subject.trim();
  const cleanMessage = payload.message.trim();

  if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
    throw new Error("Please fill out all required fields.");
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { error: dbError } = await supabase.from("contact_messages").insert({
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone || null,
    subject: cleanSubject,
    message: cleanMessage,
  });

  if (dbError) {
  throw new Error(dbError.message || "Failed to save message to database.");
}

  const formattedTime = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  if (emailjsServiceId && emailjsTemplateId && emailjsPublicKey) {
    try {
      await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service_id: emailjsServiceId,
          template_id: emailjsTemplateId,
          user_id: emailjsPublicKey,
          template_params: {
            email: cleanEmail,
            time: formattedTime,
            name: cleanName,
            phone: cleanPhone || "Not provided",
            subject: cleanSubject,
            message: cleanMessage,
            from_name: cleanName,
            from_email: cleanEmail,
            reply_to: cleanEmail,
          },
        }),
      });
    } catch {
    }
  }

  return { ok: true };
}