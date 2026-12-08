export interface OtpFlowLogEntry {
  title: string;
  summary?: string;
}

export interface OtpHistoryFlowData {
  otpSent: Required<OtpFlowLogEntry>;
  otpTimedOut: Required<OtpFlowLogEntry>;
  otpFailed: Pick<OtpFlowLogEntry, "title">;
  otpVerified: Required<OtpFlowLogEntry>;
  otpBlocked: Pick<OtpFlowLogEntry, "title">;
}

export interface OtpHistoryI18nData {
  password_reset: OtpHistoryFlowData;
  signup: OtpHistoryFlowData;
}