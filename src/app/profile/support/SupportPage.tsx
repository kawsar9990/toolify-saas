"use client";

import  { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LifeBuoy,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Trash2,
} from "lucide-react";
import { useSwal } from "@/context/SwalContext";
import { createDeleteAlertMiddleware } from "@/utils/sweetalert";
import {
  getUserSupportTickets,
  deleteSupportTicket,
} from "@/app/actions/support";
import type { FaqEntry, SupportTicket } from "@/types/profile/support.types";
import SupportTicketForm from "./SupportTicketForm";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_SUPPORT } from "@/data/profile/support.fallback";

const NS = "support";

function formatTicketDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function SupportPage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_SUPPORT.supportPage;

  const swal = useSwal();
  const deleteAlert = useMemo(
    () => createDeleteAlertMiddleware(swal),
    [swal]
  );

  const faqItems: FaqEntry[] = useMemo(
    () =>
      pageText.faqs.map((faq, idx) => ({
        id: faq.id,
        question: text(`supportPage.faqs.${idx}.question`, faq.question),
        answer: text(`supportPage.faqs.${idx}.answer`, faq.answer),
      })),
    [text, pageText.faqs]
  );

  const [deletedNotice, setDeletedNotice] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqItems[0]?.id ?? null
  );

  const loadTickets = async () => {
    const rows = await getUserSupportTickets();
    setTickets(rows);
  };

  useEffect(() => {
    let cancelled = false;

    getUserSupportTickets().then((rows) => {
      if (!cancelled) setTickets(rows);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const getStatusLabel = (status: string) => {
    if (status === "resolved") {
      return text("supportPage.statuses.resolved", pageText.statuses.resolved);
    }
    if (status === "in_progress") {
      return text(
        "supportPage.statuses.inProgress",
        pageText.statuses.inProgress
      );
    }
    return text("supportPage.statuses.open", pageText.statuses.open);
  };

  const handleDelete = async (ticketId: string, ticketCode: string) => {
    const confirmText = text(
      "supportPage.deleteAlerts.confirmText",
      pageText.deleteAlerts.confirmText
    ).replace("{{code}}", ticketCode);

    const result = await deleteAlert.confirmDelete(
      text(
        "supportPage.deleteAlerts.confirmTitle",
        pageText.deleteAlerts.confirmTitle
      ),
      confirmText
    );
    if (!result.isConfirmed) return;

    setDeletedNotice(null);
    setDeletingId(ticketId);

    const res = await deleteSupportTicket(ticketId);
    setDeletingId(null);

    if (res.error) {
      await deleteAlert.showDeleteError(
        text(
          "supportPage.deleteAlerts.errorTitle",
          pageText.deleteAlerts.errorTitle
        ),
        res.error
      );
      return;
    }

    setTickets((prev) => prev.filter((item) => item.id !== ticketId));

    const noticeMsg = text(
      "supportPage.deleteAlerts.deletedNotice",
      pageText.deleteAlerts.deletedNotice
    ).replace("{{code}}", ticketCode);

    setDeletedNotice(noticeMsg);
    setTimeout(() => {
      setDeletedNotice(null);
    }, 3500);

    const deletedText = text(
      "supportPage.deleteAlerts.deletedText",
      pageText.deleteAlerts.deletedText
    ).replace("{{code}}", ticketCode);

    await deleteAlert.showDeleted(
      text(
        "supportPage.deleteAlerts.deletedTitle",
        pageText.deleteAlerts.deletedTitle
      ),
      deletedText
    );
  };

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                {text("supportPage.title", pageText.title)}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {text("supportPage.subtitle", pageText.subtitle)}
              </p>
            </div>
          </div>

          <Link
            href="/profile/history"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800 dark:hover:text-indigo-400 sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            <span>
              {text("supportPage.viewHistoryLink", pageText.viewHistoryLink)}
            </span>
          </Link>
        </div>
      </section>

      {deletedNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3.5 text-emerald-900 shadow-xs dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-200"
        >
          <div className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{deletedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setDeletedNotice(null)}
            className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300 cursor-pointer"
          >
            {text("supportPage.dismissButton", pageText.dismissButton)}
          </button>
        </div>
      )}

      <SupportTicketForm
        onTicketCreated={loadTickets}
        onResetDeletedNotice={() => setDeletedNotice(null)}
      />

      {tickets.length > 0 && (
        <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-950 dark:text-white sm:text-lg">
              {text(
                "supportPage.ticketsSectionTitle",
                pageText.ticketsSectionTitle
              )}
            </h2>
          </div>

          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[9px] sm:text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {t.ticket_code}
                    </span>
                    <span className="text-[9px] sm:text-xs text-slate-400">•</span>
                    <span className="text-[9px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.topic}
                    </span>
                    <span className="text-[9px] sm:text-xs text-slate-400">•</span>
                    <span className="text-[9px] sm:text-xs text-slate-500 dark:text-slate-400">
                      {formatTicketDateTime(t.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">

                    <button
                      type="button"
                      onClick={() => handleDelete(t.id, t.ticket_code)}
                      disabled={deletingId === t.id}
                      aria-label={`Delete ticket ${t.ticket_code}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200/80 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3 sm:h-3.5 sm:w-3.5" />
                      <span className="text-[9px] sm:text-xs">
                        {deletingId === t.id
                          ? text(
                              "supportPage.deletingButton",
                              pageText.deletingButton
                            )
                          : text(
                              "supportPage.deleteButton",
                              pageText.deleteButton
                            )}
                      </span>
                    </button>
                  </div>
                </div>

                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {t.subject}
                </p>

                {t.admin_reply && (
                  <div className="mt-2.5 rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3 text-xs text-slate-700 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-slate-300">
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                      {text(
                        "supportPage.adminReplyLabel",
                        pageText.adminReplyLabel
                      )}{" "}
                    </span>
                    {t.admin_reply}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <HelpCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-950 dark:text-white sm:text-lg">
            {text("supportPage.faqSectionTitle", pageText.faqSectionTitle)}
          </h2>
        </div>

        <div className="space-y-2.5">
          {faqItems.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/60 transition dark:border-slate-800 dark:bg-slate-950/50"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-100/70 dark:text-white dark:hover:bg-slate-800/60 cursor-pointer"
                >
                  <span className="text-[13px] sm:text-15px">{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-200/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300 sm:text-sm">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}