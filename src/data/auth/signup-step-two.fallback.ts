import type { StepTwoLocaleContent } from "@/types/auth/signup-step-two.types";

export const FALLBACK_STEP_TWO: StepTwoLocaleContent = {
  title: "Additional details",
  subtitleOtpEnabled:
    "Complete your profile info and robot check before OTP verification.",
  subtitleOtpDisabled:
    "Complete your profile info and robot check to create your account.",
  fields: {
    genderLabel: "Gender *",
    genderOptions: {
      placeholder: "Select gender",
      male: "Male",
      female: "Female",
      other: "Other",
    },
    nationalityLabel: "Nationality *",
    nationalityPlaceholder: "e.g. Bangladeshi",
  },
  actions: {
    backToStepOne: "Back to Step 1",
    submitOtp: "Send OTP & Continue",
    submitCreateAccount: "Create Account",
    submittingOtp: "Sending OTP...",
    submittingCreateAccount: "Creating Account...",
  },
  errors: {
    genderRequired: "Please select your gender.",
    nationalityRequired: "Nationality is required.",
    recaptchaExpired: "reCAPTCHA expired. Please verify again.",
    recaptchaError: "reCAPTCHA error. Please refresh or try again.",
    missingRecaptchaSiteKey:
      "Missing NEXT_PUBLIC_RECAPTCHA_SITE_KEY in environment.",
  },
};