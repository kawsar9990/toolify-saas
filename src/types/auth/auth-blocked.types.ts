export type BlockTarget = "account" | "device";
export type BlockMode = "temporary" | "permanent";

export interface AuthBlockState {
  target: BlockTarget;
  mode: BlockMode;
}

export interface AuthBlockedNotices {
  accountSecurityNotice: string;
  deviceSecurityNotice: string;
}

export interface AuthBlockedTitles {
  accountPermanent: string;
  accountTemporary: string;
  devicePermanent: string;
  deviceTemporary: string;
}

export interface AuthBlockedSteps {
  accountPermanent: string[];
  accountTemporary: string[];
  devicePermanent: string[];
  deviceTemporary: string[];
}

export interface AuthBlockedLocaleContent {
  notices: AuthBlockedNotices;
  titles: AuthBlockedTitles;
  steps: AuthBlockedSteps;
}