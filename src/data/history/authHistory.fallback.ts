import type { AuthHistoryI18nData } from "@/types/history/auth-history-i18n.types";

export const FALLBACK_AUTH_HISTORY: AuthHistoryI18nData = {
  loginSuccess: {
    title: "Account Login",
    viaGoogle: "Google OAuth",
    viaPassword: "email and password",
    summary: "Signed in using {{via}}.",
  },
  authBlocked: {
    title: "Sign-In Blocked",
  },
  signupCompleted: {
    title: "Account Created",
    summary: "Completed registration and verified account.",
  },
  otpVerified: {
    title: "OTP Verified",
    passwordResetSummary: "Verified OTP for password reset.",
    signupSummary: "Verified OTP during account setup.",
  },
  otpBlocked: {
    title: "OTP Verification Blocked",
    defaultSummary: "Temporarily blocked due to repeated OTP attempts.",
  },
  newSignupCompleted: {
    title: "New Account Sign-Up",
    afterOtp: " after OTP verification",
    duringSignup: " during sign-up",
    fromOtherDevice: " on a new/another device",
    summary: "Account created{{methodNote}}{{deviceNote}}.",
  },
  newLogin: {
    viaGoogle: "Google OAuth",
    viaPassword: "email & password",
    newDeviceTitle: "New Device Login",
    defaultTitle: "New Sign-In",
    newDeviceSummary: "Signed in from a new device using {{via}}.",
    defaultSummary: "Signed in using {{via}}.",
  },
  loginFailed: {
    title: "Failed Login Attempt",
    defaultSummary: "Invalid email or password during sign-in.",
  },
  ipBlocked: {
    permanentTitle: "IP Permanently Blocked",
    temporaryTitle: "IP Temporarily Blocked",
    permanentDefaultSummary:
      "IP address was permanently blocked due to repeated security strikes.",
    temporaryDefaultSummary:
      "IP address was temporarily blocked due to unusual activity.",
  },
  deviceBlocked: {
    permanentTitle: "Device Permanently Blocked",
    temporaryTitle: "Device Temporarily Blocked",
    defaultSummary:
      "This device was blocked due to security policy or rate limits.",
  },
  accountBlocked: {
    permanentTitle: "Account Permanently Suspended",
    temporaryTitle: "Account Temporarily Blocked",
    permanentDefaultSummary:
      "Account ID was permanently suspended due to repeated violations.",
    temporaryDefaultSummary:
      "Account ID was temporarily blocked due to activity limits.",
  },
};