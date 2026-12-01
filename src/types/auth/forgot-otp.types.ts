export interface ForgotOtpStepContent {
  changeEmail: string;
  title: string;
  subtitlePrefix: string;
  expiredStatus: string;
  expiresInStatus: string;
  expiredMessage: string;
  incompleteOtpError: string;
  verifyingButton: string;
  verifyButton: string;
  didNotReceivePrefix: string;
  resendingButton: string;
  resendButton: string;
  resendInPrefix: string;
}

export interface ForgotOtpPageTypes {
  forgotOtpStep: ForgotOtpStepContent;
}