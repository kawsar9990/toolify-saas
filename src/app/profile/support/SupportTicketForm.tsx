"use client";

import React, { useMemo, useState, useTransition } from "react";
import {
  MessageSquarePlus,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useSwal } from "@/context/SwalContext";
import { createSubmitAlertMiddleware } from "@/utils/sweetalert";
import { submitSupportTicket } from "@/app/actions/support";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_SUPPORT } from "@/data/profile/support.fallback";

const NS = "support";

interface SupportTicketFormProps {
  onTicketCreated: () => Promise<void> | void;
  onResetDeletedNotice: () => void;
}

export default function SupportTicketForm({
  onTicketCreated,
  onResetDeletedNotice,
}: SupportTicketFormProps) {
  const { text } = useAppTranslation(NS);
  const formText = FALLBACK_SUPPORT.supportForm;

  const swal = useSwal();
  const submitAlert = useMemo(
    () => createSubmitAlertMiddleware(swal),
    [swal]
  );

  const topicOptions = useMemo(
    () => [
      {
        value: "Account & Login",
        label: text(
          "supportForm.topics.accountLogin",
          formText.topics.accountLogin
        ),
      },
      {
        value: "Tool Usage & Limits",
        label: text(
          "supportForm.topics.toolUsageLimits",
          formText.topics.toolUsageLimits
        ),
      },
      {
        value: "Billing & Plan",
        label: text(
          "supportForm.topics.billingPlan",
          formText.topics.billingPlan
        ),
      },
      {
        value: "Bug Report",
        label: text("supportForm.topics.bugReport", formText.topics.bugReport),
      },
      {
        value: "Other",
        label: text("supportForm.topics.other", formText.topics.other),
      },
    ],
    [text, formText]
  );

  const [topic, setTopic] = useState<string>(topicOptions[0].value);
  const [subject, setSubject] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedTicket(null);
    onResetDeletedNotice();

    startTransition(async () => {
      const res = await submitSupportTicket({ topic, subject, message });
      if (res.error) {
        setErrorMsg(res.error);
        await submitAlert.showSubmitError(
          text(
            "supportForm.alerts.submitErrorTitle",
            formText.alerts.submitErrorTitle
          ),
          res.error
        );
        return;
      }

      const code = res.ticketCode ?? null;
      setSubmittedTicket(code);
      setSubject("");
      setMessage("");
      await onTicketCreated();

      const successText = text(
      "supportForm.alerts.submittedWithoutCode",
      formText.alerts.submittedWithoutCode
    );
    
    await submitAlert.showSubmitted(
      text(
        "supportForm.alerts.submittedTitle",
        formText.alerts.submittedTitle
      ),
      successText
    );
    });
  };

  return (
    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-slate-800">
        <MessageSquarePlus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-base font-bold text-slate-950 dark:text-white sm:text-lg">
          {text("supportForm.sectionTitle", formText.sectionTitle)}
        </h2>
      </div>

      {errorMsg && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/35 dark:text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p className="text-xs font-medium sm:text-sm">{errorMsg}</p>
        </div>
      )}

      {submittedTicket && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/35 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="text-xs sm:text-sm">
            <p className="font-semibold">
              {text(
                "supportPage.savedBannerPrefix",
                FALLBACK_SUPPORT.supportPage.savedBannerPrefix
              )}{" "}
              <span className="font-mono font-bold">{submittedTicket}</span>
            </p>
            <p className="mt-0.5 text-[9px] sm:text-xs text-emerald-800/90 dark:text-emerald-300/90">
              {text(
                "supportPage.savedBannerDesc",
                FALLBACK_SUPPORT.supportPage.savedBannerDesc
              )}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300 sm:text-sm">
              {text("supportForm.topicLabel", formText.topicLabel)}
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-400"
            >
              {topicOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300 sm:text-sm">
              {text("supportForm.subjectLabel", formText.subjectLabel)}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={text(
                "supportForm.subjectPlaceholder",
                formText.subjectPlaceholder
              )}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300 sm:text-sm">
            {text("supportForm.detailsLabel", formText.detailsLabel)}
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={text(
              "supportForm.detailsPlaceholder",
              formText.detailsPlaceholder
            )}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-400"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400 sm:w-auto cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>
              {isPending
                ? text("supportForm.submitLoading", formText.submitLoading)
                : text("supportForm.submitIdle", formText.submitIdle)}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}