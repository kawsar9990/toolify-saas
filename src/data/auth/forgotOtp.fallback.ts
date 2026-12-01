import type { ForgotOtpPageTypes } from "@/types/auth/forgot-otp.types";

export const FALLBACK_FORGOT_OTP: ForgotOtpPageTypes = {
  forgotOtpStep: {
    changeEmail: "Change Email",
    title: "Verify Your Email",
    subtitlePrefix: "Enter the verification code sent to",
    expiredStatus: "Expired",
    expiresInStatus: "Expires in",
    expiredMessage: "OTP has expired. Please resend.",
    incompleteOtpError: "Enter the complete 6-digit code.",
    verifyingButton: "Verifying...",
    verifyButton: "Verify & Proceed",
    didNotReceivePrefix: "Did not receive the code?",
    resendingButton: "Sending...",
    resendButton: "Resend Code",
    resendInPrefix: "Resend in",
  },
};