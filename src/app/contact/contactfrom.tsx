"use client";

import React, { useState } from "react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_CONTACT } from "@/data/contact.fallback";
import { submitContactMessage } from "@/lib/contact-submission";
import { notify } from "@/lib/notify";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

const NS = "contact";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 dark:border-slate-700 dark:bg-[#0f1524] dark:text-slate-100";

const labelClass = "flex flex-col gap-2 text-[13px] font-semibold";

export default function ContactForm() {
  const { text } = useAppTranslation(NS);
  const { user, loading } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const form = e.currentTarget;
    const data = new FormData(form);

    const payload = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      subject: String(data.get("subject") || ""),
      message: String(data.get("message") || ""),
    };

    setSubmitting(true);
    try {
      await submitContactMessage(payload);
      form.reset();
      notify.success("Message sent Successfully!");
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : "Failed to send message.";
      notify.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const isDisabled = !user || loading || submitting;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9 dark:border-white/10 dark:bg-[#131a2b]"
    >
      <h2 className="text-xl font-bold">
        {text("form.heading", FALLBACK_CONTACT.form.heading)}
      </h2>

      {!loading && !user && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <span>Please log in to send a message.</span>
          <Link href="/login" className="font-bold">
            Login
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          {text("form.fields.nameLabel", FALLBACK_CONTACT.form.fields.nameLabel)}
          <input
            name="name"
            required
            maxLength={60}
            placeholder={text(
              "form.fields.namePlaceholder",
              FALLBACK_CONTACT.form.fields.namePlaceholder
            )}
            className={`${inputClass} h-12`}
          />
        </label>

        <label className={labelClass}>
          {text("form.fields.emailLabel", FALLBACK_CONTACT.form.fields.emailLabel)}
          <input
            name="email"
            type="email"
            required
            placeholder={text(
              "form.fields.emailPlaceholder",
              FALLBACK_CONTACT.form.fields.emailPlaceholder
            )}
            className={`${inputClass} h-12`}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Phone Number
          <input
            name="phone"
            type="tel"
            maxLength={25}
            placeholder="+880 1XXXXXXXXX"
            className={`${inputClass} h-12`}
          />
        </label>

        <label className={labelClass}>
          {text(
            "form.fields.subjectLabel",
            FALLBACK_CONTACT.form.fields.subjectLabel
          )}
          <input
            name="subject"
            required
            maxLength={120}
            placeholder={text(
              "form.fields.subjectPlaceholder",
              FALLBACK_CONTACT.form.fields.subjectPlaceholder
            )}
            className={`${inputClass} h-12`}
          />
        </label>
      </div>

      <label className={`${labelClass} flex-1`}>
        {text(
          "form.fields.messageLabel",
          FALLBACK_CONTACT.form.fields.messageLabel
        )}
        <textarea
          name="message"
          required
          maxLength={1500}
          placeholder={text(
            "form.fields.messagePlaceholder",
            FALLBACK_CONTACT.form.fields.messagePlaceholder
          )}
          className={`${inputClass} min-h-40 flex-1 resize-y py-3`}
        />
      </label>

      <button
        type="submit"
        disabled={isDisabled}
        className="h-12 cursor-pointer rounded-xl bg-violet-700 text-sm font-bold text-white transition-colors hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting
          ? "Sending..."
          : text("form.submitButton", FALLBACK_CONTACT.form.submitButton)}
      </button>
    </form>
  );
}