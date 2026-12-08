export type HeaderAuthSlot =
  | "desktop"
  | "mobile-top"
  | "mobile-drawer"
  | "mobile-bottom";

export interface HeaderAuthControlsProps {
  slot: HeaderAuthSlot;
  onNavigate?: () => void;
}

export interface HeaderAuthMenuContent {
  profileFallbackName: string;
  myAccount: string;
  settings: string;
  membership: string;
  logout: string;
  loggingOut: string;
  login: string;
  signup: string;
}

export interface HeaderAuthPageTypes {
  headerAuth: HeaderAuthMenuContent;
}