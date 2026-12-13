export type CookieDecisionType = "all" | "reject";

export interface CookieConsentState {
  essential: boolean;
  analytics: boolean;
  timestamp: number;
}

export interface CookieConsentProps {
  delayMs?: number;
  privacyUrl?: string;
  onConsentChange?: (state: CookieConsentState, decision: CookieDecisionType) => void;
}