export interface StepTwoGenderOptions {
  placeholder: string;
  male: string;
  female: string;
  other: string;
}

export interface StepTwoFields {
  genderLabel: string;
  genderOptions: StepTwoGenderOptions;
  nationalityLabel: string;
  nationalityPlaceholder: string;
}

export interface StepTwoActions {
  backToStepOne: string;
  submitOtp: string;
  submitCreateAccount: string;
  submittingOtp: string;
  submittingCreateAccount: string;
}

export interface StepTwoErrors {
  genderRequired: string;
  nationalityRequired: string;
  recaptchaExpired: string;
  recaptchaError: string;
  missingRecaptchaSiteKey: string;
}

export interface StepTwoLocaleContent {
  title: string;
  subtitleOtpEnabled: string;
  subtitleOtpDisabled: string;
  fields: StepTwoFields;
  actions: StepTwoActions;
  errors: StepTwoErrors;
}