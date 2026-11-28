import type { LoginLocaleContent } from "@/types/auth/login.types";

export const FALLBACK_LOGIN: LoginLocaleContent = {
  title: "Log in",
  subtitle: "Enter your details to continue to Toolify.",
  fields: {
    emailLabel: "Email *",
    emailPlaceholder: "Enter Your Email..",
    passwordLabel: "Password *",
    passwordPlaceholder: "Enter Your password..",
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
  },
  actions: {
    submitIdle: "Log in",
    submitLoading: "Logging in...",
    dividerOr: "or",
    googleContinue: "Continue with Google",
    newHerePrefix: "New here?",
    createAccountLink: "Create a free account",
    showEmailAria: "Show email",
    hideEmailAria: "Hide email",
    showPasswordAria: "Show password",
    hidePasswordAria: "Hide password",
  },
  errors: {
    missingTurnstileSiteKey:
      "Missing NEXT_PUBLIC_TURNSTILE_SITE_KEY in environment.",
  },
};