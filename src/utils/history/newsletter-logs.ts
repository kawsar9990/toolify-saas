"use server";

import { recordHistoryLog } from "./record";
import enMessages from "@/locales/en/history/newsletterHistory.en.json";
import bnMessages from "@/locales/bn/history/newsletterHistory.bn.json";
import { FALLBACK_NEWSLETTER_HISTORY } from "@/data/history/newsletterHistory.fallback";
import type { NewsletterHistoryI18nData } from "@/types/history/newsletter-history-i18n.types";

export type NewsletterLogLang = "en" | "bn";

function getNewsletterHistoryDict(
  lang?: NewsletterLogLang
): NewsletterHistoryI18nData {
  if (lang === "bn") {
    return (
      (bnMessages as NewsletterHistoryI18nData) ??
      FALLBACK_NEWSLETTER_HISTORY
    );
  }
  return (
    (enMessages as NewsletterHistoryI18nData) ?? FALLBACK_NEWSLETTER_HISTORY
  );
}

export async function logNewsletterSubscribed(params: {
  userId: string;
  email: string;
  lang?: NewsletterLogLang;
}) {
  const dict = getNewsletterHistoryDict(params.lang);
  const fb = FALLBACK_NEWSLETTER_HISTORY.subscribed;

  const title = dict.subscribed?.title ?? fb.title;
  const summaryTemplate = dict.subscribed?.summary ?? fb.summary;
  const summary = summaryTemplate.replace("{{email}}", params.email);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "tool_usage",
    title,
    summary,
    status: "completed",
  });
}