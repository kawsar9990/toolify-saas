import type { ForgotResetPageTypes } from "@/types/auth/forgot-reset.types";

export const FALLBACK_FORGOT_RESET: ForgotResetPageTypes = {
  forgotResetStep: {
    title: "Create New Password",
    subtitlePrefix: "Create a new password for",
    newPasswordLabel: "New Password",
    newPasswordPlaceholder: "At least 8 chars, uppercase, lowercase, number",
    confirmPasswordLabel: "Confirm New Password",
    confirmPasswordPlaceholder: "Confirm your new password",
    showPasswordAria: "Show password",
    hidePasswordAria: "Hide password",
    showConfirmPasswordAria: "Show confirm password",
    hideConfirmPasswordAria: "Hide confirm password",
    backButton: "Back",
    submitIdle: "Update Password",
    submitLoading: "Updating...",
    validation: {
      required: "Password is required.",
      minLength: "Minimum 8 characters required.",
      uppercase: "Include an uppercase letter.",
      lowercase: "Include a lowercase letter.",
      number: "Include a number.",
    },
  },
};