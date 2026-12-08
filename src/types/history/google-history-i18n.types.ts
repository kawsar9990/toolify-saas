export interface GoogleHistorySuccessMessage {
  title: string;
  summary: string;
}

export interface GoogleHistoryFailedMessage {
  title: string;
  defaultSummary: string;
}

export interface GoogleHistoryBlockedMessage {
  title: string;
}

export interface GoogleHistoryI18nData {
  loginSuccess: GoogleHistorySuccessMessage;
  loginFailed: GoogleHistoryFailedMessage;
  loginBlocked: GoogleHistoryBlockedMessage;
}