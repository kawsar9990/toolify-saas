export interface ForgotHistoryLogMessage {
  title: string;
  summary?: string;
}

export interface ForgotHistoryI18nData {
  otpSent: Required<ForgotHistoryLogMessage>;
  otpFailed: Pick<ForgotHistoryLogMessage, "title">;
  resetCompleted: Required<ForgotHistoryLogMessage>;
  guardBlocked: {
    defaultTitle: string;
  };
  resetSuccess: Required<ForgotHistoryLogMessage>;
  resetError: Pick<ForgotHistoryLogMessage, "title">;
}