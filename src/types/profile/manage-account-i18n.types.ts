export interface ManageAccountConfirmModalContent {
  title: string;
  text: string;
  confirmButtonText: string;
  cancelButtonText: string;
}

export interface ManageAccountAlertsContent {
  deactivateConfirm: ManageAccountConfirmModalContent;
  deactivateFailedTitle: string;
  deactivateFailedDefaultText: string;
  deactivateSuccessTitle: string;
  deactivateSuccessText: string;
  deleteConfirm: ManageAccountConfirmModalContent;
  deleteFailedTitle: string;
  deleteFailedDefaultText: string;
  deleteSuccessTitle: string;
  deleteSuccessText: string;
}

export interface ManageAccountDeactivateCardContent {
  title: string;
  subtitle: string;
  bullet1BeforeDays: string;
  bullet1Days: string;
  bullet1AfterDays: string;
  bullet2BeforeDays: string;
  bullet2Days: string;
  bullet2Middle: string;
  bullet2BoldEnd: string;
  bullet2After: string;
  buttonIdle: string;
  buttonLoading: string;
}

export interface ManageAccountDeleteCardContent {
  title: string;
  subtitle: string;
  bullet1BeforeBold: string;
  bullet1Bold: string;
  bullet1AfterBold: string;
  bullet2BeforeBold: string;
  bullet2Bold: string;
  bullet2AfterBold: string;
  buttonIdle: string;
  buttonLoading: string;
}

export interface ManageAccountViewContent {
  redirectLoadingLabel: string;
  headerTitle: string;
  headerSubtitle: string;
  deactivateCard: ManageAccountDeactivateCardContent;
  deleteCard: ManageAccountDeleteCardContent;
  alerts: ManageAccountAlertsContent;
}

export interface ManageAccountI18nData {
  manageAccountView: ManageAccountViewContent;
}