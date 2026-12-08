"use server";

import { recordHistoryLog } from "./record";
import enMessages from "@/locales/en/history/authHistory.en.json";
import bnMessages from "@/locales/bn/history/authHistory.bn.json";
import { FALLBACK_AUTH_HISTORY } from "@/data/history/authHistory.fallback";
import type { AuthHistoryI18nData } from "@/types/history/auth-history-i18n.types";

export type AuthLogLang = "en" | "bn";

function getAuthHistoryDict(lang?: AuthLogLang): AuthHistoryI18nData {
  if (lang === "bn") {
    return (bnMessages as AuthHistoryI18nData) ?? FALLBACK_AUTH_HISTORY;
  }
  return (enMessages as AuthHistoryI18nData) ?? FALLBACK_AUTH_HISTORY;
}

export async function logLoginSuccess(params: {
  userId: string;
  email: string;
  method?: "password" | "google";
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.loginSuccess;

  const via =
    params.method === "google"
      ? dict.loginSuccess.viaGoogle ?? fb.viaGoogle
      : dict.loginSuccess.viaPassword ?? fb.viaPassword;

  const summary = (dict.loginSuccess.summary ?? fb.summary).replace(
    "{{via}}",
    via
  );

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.loginSuccess.title ?? fb.title,
    summary,
    status: "completed",
  });
}

export async function logAuthBlocked(params: {
  userId?: string;
  email?: string;
  summary: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.authBlocked.title ?? FALLBACK_AUTH_HISTORY.authBlocked.title,
    summary: params.summary,
    status: "blocked",
  });
}

export async function logSignupCompleted(params: {
  userId: string;
  email: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.signupCompleted;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.signupCompleted.title ?? fb.title,
    summary: dict.signupCompleted.summary ?? fb.summary,
    status: "completed",
  });
}

export async function logOtpVerified(params: {
  userId?: string;
  email: string;
  purpose?: "signup" | "password_reset";
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.otpVerified;

  const label =
    params.purpose === "password_reset"
      ? dict.otpVerified.passwordResetSummary ?? fb.passwordResetSummary
      : dict.otpVerified.signupSummary ?? fb.signupSummary;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.otpVerified.title ?? fb.title,
    summary: label,
    status: "completed",
  });
}

export async function logOtpBlocked(params: {
  userId?: string;
  email: string;
  summary?: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.otpBlocked;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.otpBlocked.title ?? fb.title,
    summary: params.summary || dict.otpBlocked.defaultSummary || fb.defaultSummary,
    status: "blocked",
  });
}

export async function logNewSignupCompleted(params: {
  userId: string;
  email: string;
  viaOtp?: boolean;
  fromOtherDevice?: boolean;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.newSignupCompleted;

  const deviceNote = params.fromOtherDevice
    ? dict.newSignupCompleted.fromOtherDevice ?? fb.fromOtherDevice
    : "";
  const methodNote = params.viaOtp
    ? dict.newSignupCompleted.afterOtp ?? fb.afterOtp
    : dict.newSignupCompleted.duringSignup ?? fb.duringSignup;

  const summary = (dict.newSignupCompleted.summary ?? fb.summary)
    .replace("{{methodNote}}", methodNote)
    .replace("{{deviceNote}}", deviceNote);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: dict.newSignupCompleted.title ?? fb.title,
    summary,
    status: "completed",
  });
}

export async function logNewLogin(params: {
  userId: string;
  email: string;
  method?: "password" | "google";
  newDevice?: boolean;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.newLogin;

  const via =
    params.method === "google"
      ? dict.newLogin.viaGoogle ?? fb.viaGoogle
      : dict.newLogin.viaPassword ?? fb.viaPassword;

  const prefix = params.newDevice
    ? dict.newLogin.newDeviceTitle ?? fb.newDeviceTitle
    : dict.newLogin.defaultTitle ?? fb.defaultTitle;

  const template = params.newDevice
    ? dict.newLogin.newDeviceSummary ?? fb.newDeviceSummary
    : dict.newLogin.defaultSummary ?? fb.defaultSummary;

  const detail = template.replace("{{via}}", via);

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: prefix,
    summary: detail,
    status: "completed",
  });
}

export async function logLoginFailed(params: {
  email: string;
  reason?: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.loginFailed;

  await recordHistoryLog({
    email: params.email,
    category: "security",
    title: dict.loginFailed.title ?? fb.title,
    summary:
      params.reason || dict.loginFailed.defaultSummary || fb.defaultSummary,
    status: "failed",
  });
}

export async function logIpBlocked(params: {
  userId?: string;
  email?: string;
  permanent?: boolean;
  reason?: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.ipBlocked;

  const title = params.permanent
    ? dict.ipBlocked.permanentTitle ?? fb.permanentTitle
    : dict.ipBlocked.temporaryTitle ?? fb.temporaryTitle;

  const defaultSummary = params.permanent
    ? dict.ipBlocked.permanentDefaultSummary ?? fb.permanentDefaultSummary
    : dict.ipBlocked.temporaryDefaultSummary ?? fb.temporaryDefaultSummary;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title,
    summary: params.reason || defaultSummary,
    status: "blocked",
  });
}

export async function logDeviceBlocked(params: {
  userId?: string;
  email?: string;
  permanent?: boolean;
  reason?: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.deviceBlocked;

  const title = params.permanent
    ? dict.deviceBlocked.permanentTitle ?? fb.permanentTitle
    : dict.deviceBlocked.temporaryTitle ?? fb.temporaryTitle;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title,
    summary:
      params.reason || dict.deviceBlocked.defaultSummary || fb.defaultSummary,
    status: "blocked",
  });
}

export async function logAccountBlocked(params: {
  userId?: string;
  email?: string;
  permanent?: boolean;
  reason?: string;
  lang?: AuthLogLang;
}) {
  const dict = getAuthHistoryDict(params.lang);
  const fb = FALLBACK_AUTH_HISTORY.accountBlocked;

  const title = params.permanent
    ? dict.accountBlocked.permanentTitle ?? fb.permanentTitle
    : dict.accountBlocked.temporaryTitle ?? fb.temporaryTitle;

  const defaultSummary = params.permanent
    ? dict.accountBlocked.permanentDefaultSummary ?? fb.permanentDefaultSummary
    : dict.accountBlocked.temporaryDefaultSummary ?? fb.temporaryDefaultSummary;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title,
    summary: params.reason || defaultSummary,
    status: "blocked",
  });
}