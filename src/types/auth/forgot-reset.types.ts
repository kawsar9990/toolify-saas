export interface ForgotResetValidationMessages {
  required: string;
  minLength: string;
  uppercase: string;
  lowercase: string;
  number: string;
}

export interface ForgotResetStepContent {
  title: string;
  subtitlePrefix: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  showPasswordAria: string;
  hidePasswordAria: string;
  showConfirmPasswordAria: string;
  hideConfirmPasswordAria: string;
  backButton: string;
  submitIdle: string;
  submitLoading: string;
  validation: ForgotResetValidationMessages;
}

export interface ForgotResetPageTypes {
  forgotResetStep: ForgotResetStepContent;
}