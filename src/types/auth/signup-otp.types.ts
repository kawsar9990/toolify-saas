export interface StepOtpActions {
  backToStepTwo: string;
  verifyButton: string;
  verifyingButton: string;
  resendOtp: string;
  resendingOtp: string;
}

export interface StepOtpLabels {
  emailSentPrefix: string;
  emailFallback: string;
  emailSentSuffix: string;
  expiresInLabel: string;
  expiredLabel: string;
  didNotReceivePrefix: string;
  resendAvailableInPrefix: string;
}

export interface StepOtpErrors {
  otpExpiredManual: string;
  otpIncompleteManual: string;
  otpExpiredBanner: string;
}

export interface StepOtpLocaleContent {
  title: string;
  labels: StepOtpLabels;
  actions: StepOtpActions;
  errors: StepOtpErrors;
}