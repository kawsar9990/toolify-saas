import type { StepOtpLocaleContent } from "@/types/auth/signup-otp.types";

export const FALLBACK_STEP_OTP: StepOtpLocaleContent = {
  title: "Verify your Gmail OTP",
  labels: {
    emailSentPrefix: "Enter the 6-digit verification code sent to",
    emailFallback: "your email",
    emailSentSuffix: ".",
    expiresInLabel: "Expires in:",
    expiredLabel: "Expired:",
    didNotReceivePrefix: "Didn't receive the code?",
    resendAvailableInPrefix: "Resend available in",
  },
  actions: {
    backToStepTwo: "Back to Step 2",
    verifyButton: "Verify & Create Account",
    verifyingButton: "Verifying & Redirecting...",
    resendOtp: "Resend OTP",
    resendingOtp: "Resending OTP..."
  },
  errors: {
    otpExpiredManual:
      "This OTP has expired. Click 'Resend OTP' to get a new one.",
    otpIncompleteManual: "Please enter the complete 6-digit OTP code.",
    otpExpiredBanner: "OTP expired (02:00). Request a new code.",
  },
};