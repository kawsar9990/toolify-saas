import type { TextCaptchaPageTypes } from "@/types/auth/text-captcha.types";

export const FALLBACK_FORGOT_CAPTCHA: TextCaptchaPageTypes = {
  forgotEmailStep: {
    title: "Forgot Password",
    subtitle:
      "Enter your email address and complete the verification code to receive a 6-digit OTP.",
    emailLabel: "Email Address *",
    emailPlaceholder: "Enter Your Email...",
    submitText: "Continue to OTP",
    loadingText: "Checking Email...",
    backToLogin: "Back to login",
  },
  textCaptcha: {
    label: "Security Check *",
    placeholder: "Enter the code from the image",
    matched: "Matched",
    reloadTitle: "Reload Captcha",
    codes: ["K9M4P2", "T7X3N8", "R5B8Q4", "W2L9Z6", "H6C4V7", "M8J3K5"],
  },
};