import type { AuthBlockedLocaleContent } from "./auth-blocked.types";

export const FALLBACK_AUTH_BLOCKED: AuthBlockedLocaleContent = {
  notices: {
    accountSecurityNotice: "Account Security Notice",
    deviceSecurityNotice: "Device Security Notice",
  },
  titles: {
    accountPermanent: "Account Permanently Blocked",
    accountTemporary: "Account Temporarily Blocked",
    devicePermanent: "Device Permanently Blocked",
    deviceTemporary: "Device Temporarily Blocked",
  },
  steps: {
    accountPermanent: [
      "Your account exceeded our allowed limit and is now permanently disabled.",
      "This account cannot be recovered or restored once permanently blocked.",
    ],
    accountTemporary: [
      "Your account exceeded our allowed limit and is currently in a disabled state.",
      "Repeatedly exceeding the limit again will permanently disable your account.",
    ],
    devicePermanent: [
      "Your device exceeded our allowed limit and is now permanently disabled.",
      "This device cannot be restored once permanently blocked.",
    ],
    deviceTemporary: [
      "Your device exceeded our allowed limit and is currently in a disabled state.",
      "Repeatedly exceeding the limit again will permanently disable your device.",
    ],
  },
};