export interface ToolAdModalProps {
  open: boolean;
  isPro: boolean;
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  countdownSeconds?: number;
  onClose: () => void;
  onComplete: () => void;
}

export interface ToolEnterAdGuardProps {
  slug: string;
  isPro: boolean;
}