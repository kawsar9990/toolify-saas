"use server";

import { recordHistoryLog } from "./record";
import enMessages from "@/locales/en/history/googleHistory.en.json";
import bnMessages from "@/locales/bn/history/googleHistory.bn.json";
import { FALLBACK_GOOGLE_HISTORY } from "@/data/history/googleHistory.fallback";
import type { GoogleHistoryI18nData } from "@/types/history/google-history-i18n.types";

export type GoogleLogLang = "en" | "bn";

function getGoogleHistoryDict(lang?: GoogleLogLang): GoogleHistoryI18nData {
  if (lang === "bn") {
    return (bnMessages as GoogleHistoryI18nData) ?? FALLBACK_GOOGLE_HISTORY;
  }
  return (enMessages as GoogleHistoryI18nData) ?? FALLBACK_GOOGLE_HISTORY;
}

export async function logGoogleLoginSuccess(params: {
  userId: string;
  email: string;
  lang?: GoogleLogLang;
}) {
  const dict = getGoogleHistoryDict(params.lang);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.loginSuccess.title ?? FALLBACK_GOOGLE_HISTORY.loginSuccess.title,
    summary:
      dict.loginSuccess.summary ?? FALLBACK_GOOGLE_HISTORY.loginSuccess.summary,
    status: "completed",
  });
}

export async function logGoogleLoginFailed(params: {
  email?: string;
  reason?: string;
  lang?: GoogleLogLang;
}) {
  const dict = getGoogleHistoryDict(params.lang);

  await recordHistoryLog({
    email: params.email,
    category: "security",
    title: dict.loginFailed.title ?? FALLBACK_GOOGLE_HISTORY.loginFailed.title,
    summary:
      params.reason ||
      dict.loginFailed.defaultSummary ||
      FALLBACK_GOOGLE_HISTORY.loginFailed.defaultSummary,
    status: "failed",
  });
}

export async function logGoogleLoginBlocked(params: {
  userId?: string;
  email?: string;
  summary: string;
  lang?: GoogleLogLang;
}) {
  const dict = getGoogleHistoryDict(params.lang);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title:
      dict.loginBlocked.title ?? FALLBACK_GOOGLE_HISTORY.loginBlocked.title,
    summary: params.summary,
    status: "blocked",
  });
}