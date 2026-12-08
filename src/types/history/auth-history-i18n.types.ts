export interface AuthHistoryI18nData {
  loginSuccess: {
    title: string;
    viaGoogle: string;
    viaPassword: string;
    summary: string;
  };
  authBlocked: {
    title: string;
  };
  signupCompleted: {
    title: string;
    summary: string;
  };
  otpVerified: {
    title: string;
    passwordResetSummary: string;
    signupSummary: string;
  };
  otpBlocked: {
    title: string;
    defaultSummary: string;
  };
  newSignupCompleted: {
    title: string;
    afterOtp: string;
    duringSignup: string;
    fromOtherDevice: string;
    summary: string;
  };
  newLogin: {
    viaGoogle: string;
    viaPassword: string;
    newDeviceTitle: string;
    defaultTitle: string;
    newDeviceSummary: string;
    defaultSummary: string;
  };
  loginFailed: {
    title: string;
    defaultSummary: string;
  };
  ipBlocked: {
    permanentTitle: string;
    temporaryTitle: string;
    permanentDefaultSummary: string;
    temporaryDefaultSummary: string;
  };
  deviceBlocked: {
    permanentTitle: string;
    temporaryTitle: string;
    defaultSummary: string;
  };
  accountBlocked: {
    permanentTitle: string;
    temporaryTitle: string;
    permanentDefaultSummary: string;
    temporaryDefaultSummary: string;
  };
}