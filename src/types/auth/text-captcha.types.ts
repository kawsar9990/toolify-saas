export interface ForgotEmailStepSection {
  title: string;
  subtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  submitText: string;
  loadingText: string;
  backToLogin: string;
}

export interface TextCaptchaSection {
  label: string;
  placeholder: string;
  matched: string;
  reloadTitle: string;
  codes: string[];
}

export interface TextCaptchaPageTypes {
  forgotEmailStep: ForgotEmailStepSection;
  textCaptcha: TextCaptchaSection;
}

export interface TextCaptchaProps {
  onValidChange: (valid: boolean) => void;
  length?: number;
  error?: string | null;
}