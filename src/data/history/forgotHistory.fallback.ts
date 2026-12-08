import type { ForgotHistoryI18nData } from "@/types/history/forgot-history-i18n.types";

export const FALLBACK_FORGOT_HISTORY: ForgotHistoryI18nData = {
  otpSent: {
    title: "Password Reset OTP Sent",
    summary: "Sent 6-digit verification code for password reset.",
  },
  otpFailed: {
    title: "Password Reset OTP Failed",
  },
  resetCompleted: {
    title: "Password Reset Completed",
    summary: "Account password was updated via OTP verification.",
  },
  guardBlocked: {
    defaultTitle: "Password Reset Blocked",
  },
  resetSuccess: {
    title: "Password Reset Completed",
    summary: "Password was successfully reset after OTP verification.",
  },
  resetError: {
    title: "Password Reset Failed",
  },
};