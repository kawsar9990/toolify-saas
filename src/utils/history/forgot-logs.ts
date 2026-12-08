"use server";

import { recordHistoryLog } from "./record";
import enMessages from "@/locales/en/history/forgotHistory.en.json";
import bnMessages from "@/locales/bn/history/forgotHistory.bn.json";
import { FALLBACK_FORGOT_HISTORY } from "@/data/history/forgotHistory.fallback";
import type { ForgotHistoryI18nData } from "@/types/history/forgot-history-i18n.types";

export type LogLang = "en" | "bn";

function getForgotHistoryDict(lang?: LogLang): ForgotHistoryI18nData {
  if (lang === "bn") {
    return (bnMessages as ForgotHistoryI18nData) ?? FALLBACK_FORGOT_HISTORY;
  }
  return (enMessages as ForgotHistoryI18nData) ?? FALLBACK_FORGOT_HISTORY;
}

export async function logForgotOtpSent(params: {
  email: string;
  lang?: LogLang;
}) {
  const dict = getForgotHistoryDict(params.lang);

  await recordHistoryLog({
    email: params.email,
    category: "security",
    title: dict.otpSent.title ?? FALLBACK_FORGOT_HISTORY.otpSent.title,
    summary: dict.otpSent.summary ?? FALLBACK_FORGOT_HISTORY.otpSent.summary,
    status: "completed",
  });
}

export async function logForgotOtpFailed(params: {
  email: string;
  reason: string;
  lang?: LogLang;
}) {
  const dict = getForgotHistoryDict(params.lang);

  await recordHistoryLog({
    email: params.email,
    category: "security",
    title: dict.otpFailed.title ?? FALLBACK_FORGOT_HISTORY.otpFailed.title,
    summary: params.reason,
    status: "failed",
  });
}

export async function logPasswordResetCompleted(params: {
  userId: string;
  email: string;
  lang?: LogLang;
}) {
  const dict = getForgotHistoryDict(params.lang);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title:
      dict.resetCompleted.title ?? FALLBACK_FORGOT_HISTORY.resetCompleted.title,
    summary:
      dict.resetCompleted.summary ??
      FALLBACK_FORGOT_HISTORY.resetCompleted.summary,
    status: "completed",
  });
}

export async function logForgotGuardBlock(params: {
  email?: string;
  title?: string;
  summary: string;
  lang?: LogLang;
}) {
  const dict = getForgotHistoryDict(params.lang);

  await recordHistoryLog({
    email: params.email,
    category: "security",
    title:
      params.title ||
      dict.guardBlocked.defaultTitle ||
      FALLBACK_FORGOT_HISTORY.guardBlocked.defaultTitle,
    summary: params.summary,
    status: "blocked",
  });
}

export async function logForgotPasswordSuccess(params: {
  userId: string;
  email: string;
  lang?: LogLang;
}) {
  const dict = getForgotHistoryDict(params.lang);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.resetSuccess.title ?? FALLBACK_FORGOT_HISTORY.resetSuccess.title,
    summary:
      dict.resetSuccess.summary ?? FALLBACK_FORGOT_HISTORY.resetSuccess.summary,
    status: "completed",
  });
}

export async function logForgotPasswordError(params: {
  userId?: string;
  email: string;
  reason: string;
  lang?: LogLang;
}) {
  const dict = getForgotHistoryDict(params.lang);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.resetError.title ?? FALLBACK_FORGOT_HISTORY.resetError.title,
    summary: params.reason,
    status: "failed",
  });
}