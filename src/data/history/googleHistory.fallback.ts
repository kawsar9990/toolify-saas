import type { GoogleHistoryI18nData } from "@/types/history/google-history-i18n.types";

export const FALLBACK_GOOGLE_HISTORY: GoogleHistoryI18nData = {
  loginSuccess: {
    title: "Google Sign-In",
    summary: "Signed in using Google OAuth.",
  },
  loginFailed: {
    title: "Google Sign-In Failed",
    defaultSummary: "Google OAuth authentication failed.",
  },
  loginBlocked: {
    title: "Google Sign-In Blocked",
  },
};