export interface StepOneFields {
  firstNameLabel: string;
  firstNamePlaceholder: string;
  lastNameLabel: string;
  lastNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
}

export interface StepOneActions {
  submitReady: string;
  submitCaptchaRequired: string;
  dividerOr: string;
  googleContinue: string;
  googleRedirecting: string;
  alreadyHaveAccount: string;
  logInLink: string;
  showPasswordAria: string;
  hidePasswordAria: string;
  showConfirmPasswordAria: string;
  hideConfirmPasswordAria: string;
}

export interface StepOneErrors {
  firstNameRequired: string;
  lastNameRequired: string;
  confirmPasswordRequired: string;
  passwordsMismatch: string;
  turnstileError: string;
  googleSignInFailed: string;
  googleStartFailed: string;
}

export interface StepOneLocaleContent {
  title: string;
  subtitle: string;
  fields: StepOneFields;
  actions: StepOneActions;
  errors: StepOneErrors;
}