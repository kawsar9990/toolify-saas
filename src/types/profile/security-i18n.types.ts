export interface SecurityFormFieldsContent {
  oldPasswordLabel: string;
  oldPasswordPlaceholder: string;
  showOldPasswordAriaLabel: string;
  hideOldPasswordAriaLabel: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  showNewPasswordAriaLabel: string;
  hideNewPasswordAriaLabel: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  showConfirmPasswordAriaLabel: string;
  hideConfirmPasswordAriaLabel: string;
}

export interface SecurityAlertsContent {
  successTitle: string;
  successText: string;
  googleAccountErrorTitle: string;
  defaultErrorTitle: string;
  defaultErrorText: string;
}

export interface SecurityPageContent {
  headerTitle: string;
  headerSubtitle: string;
  formTitle: string;
  formSubtitle: string;
  forgotPasswordLink: string;
  updatingButton: string;
  updatePasswordButton: string;
  fields: SecurityFormFieldsContent;
  alerts: SecurityAlertsContent;
}

export interface SecurityI18nData {
  securityPage: SecurityPageContent;
}