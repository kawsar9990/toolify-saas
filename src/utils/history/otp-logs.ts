"use server";

import { recordHistoryLog } from "./record";
import enMessages from "@/locales/en/history/otpHistory.en.json";
import bnMessages from "@/locales/bn/history/otpHistory.bn.json";
import { FALLBACK_OTP_HISTORY } from "@/data/history/otpHistory.fallback";
import type {
  OtpHistoryFlowData,
  OtpHistoryI18nData,
} from "@/types/history/otp-history-i18n.types";

export type OtpLogLang = "en" | "bn";
export type OtpFlow = "signup" | "password_reset";

function getOtpFlowDict(flow: OtpFlow, lang?: OtpLogLang): OtpHistoryFlowData {
  const dict =
    lang === "bn"
      ? (bnMessages as OtpHistoryI18nData) ?? FALLBACK_OTP_HISTORY
      : (enMessages as OtpHistoryI18nData) ?? FALLBACK_OTP_HISTORY;

  return dict[flow] ?? FALLBACK_OTP_HISTORY[flow];
}

export async function logOtpSent(params: {
  userId?: string;
  email: string;
  flow: OtpFlow;
  lang?: OtpLogLang;
}) {
  const flowDict = getOtpFlowDict(params.flow, params.lang);
  const fb = FALLBACK_OTP_HISTORY[params.flow].otpSent;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: flowDict.otpSent.title ?? fb.title,
    summary: flowDict.otpSent.summary ?? fb.summary,
    status: "completed",
  });
}

export async function logOtpTimedOut(params: {
  userId?: string;
  email: string;
  flow: OtpFlow;
  lang?: OtpLogLang;
}) {
  const flowDict = getOtpFlowDict(params.flow, params.lang);
  const fb = FALLBACK_OTP_HISTORY[params.flow].otpTimedOut;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: flowDict.otpTimedOut.title ?? fb.title,
    summary: flowDict.otpTimedOut.summary ?? fb.summary,
    status: "failed",
  });
}

export async function logOtpFailed(params: {
  userId?: string;
  email: string;
  flow: OtpFlow;
  reason: string;
  lang?: OtpLogLang;
}) {
  const flowDict = getOtpFlowDict(params.flow, params.lang);
  const fb = FALLBACK_OTP_HISTORY[params.flow].otpFailed;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: flowDict.otpFailed.title ?? fb.title,
    summary: params.reason,
    status: "failed",
  });
}

export async function logOtpVerified(params: {
  userId?: string;
  email: string;
  flow: OtpFlow;
  lang?: OtpLogLang;
}) {
  const flowDict = getOtpFlowDict(params.flow, params.lang);
  const fb = FALLBACK_OTP_HISTORY[params.flow].otpVerified;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: flowDict.otpVerified.title ?? fb.title,
    summary: flowDict.otpVerified.summary ?? fb.summary,
    status: "completed",
  });
}

export async function logOtpBlocked(params: {
  userId?: string;
  email?: string;
  flow: OtpFlow;
  reason: string;
  lang?: OtpLogLang;
}) {
  const flowDict = getOtpFlowDict(params.flow, params.lang);
  const fb = FALLBACK_OTP_HISTORY[params.flow].otpBlocked;

  await recordHistoryLog({
    userId: params.userId,
    email: params.email,
    category: "security",
    title: flowDict.otpBlocked.title ?? fb.title,
    summary: params.reason,
    status: "blocked",
  });
}