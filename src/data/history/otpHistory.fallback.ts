import type { OtpHistoryI18nData } from "@/types/history/otp-history-i18n.types";

export const FALLBACK_OTP_HISTORY: OtpHistoryI18nData = {
  password_reset: {
    otpSent: {
      title: "Password Reset OTP Sent",
      summary: "Sent 6-digit OTP code for password reset.",
    },
    otpTimedOut: {
      title: "Password Reset OTP Timed Out",
      summary: "Password reset OTP expired before verification.",
    },
    otpFailed: {
      title: "Password Reset OTP Failed",
    },
    otpVerified: {
      title: "Password Reset OTP Verified",
      summary: "Verified OTP for password reset.",
    },
    otpBlocked: {
      title: "Password Reset Blocked",
    },
  },
  signup: {
    otpSent: {
      title: "Sign-Up OTP Sent",
      summary: "Sent 6-digit OTP code to verify account registration.",
    },
    otpTimedOut: {
      title: "Sign-Up OTP Timed Out",
      summary: "Sign-up OTP expired before verification.",
    },
    otpFailed: {
      title: "Sign-Up OTP Failed",
    },
    otpVerified: {
      title: "Sign-Up OTP Verified",
      summary: "Verified OTP during account sign-up.",
    },
    otpBlocked: {
      title: "OTP Verification Blocked",
    },
  },
};