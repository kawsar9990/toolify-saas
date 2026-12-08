export interface EditProfileFieldsContent {
  firstNameLabel: string;
  firstNamePlaceholder: string;
  lastNameLabel: string;
  lastNamePlaceholder: string;
  emailLabel: string;
  phoneLabel: string;
  phonePlaceholder: string;
  genderLabel: string;
  genderSelectPlaceholder: string;
  genderMale: string;
  genderFemale: string;
  genderOther: string;
  nationalityLabel: string;
  nationalityPlaceholder: string;
}

export interface EditProfileAlertsContent {
  invalidFileTitle: string;
  invalidFileText: string;
  fileTooLargeTitle: string;
  fileTooLargeText: string;
  saveSuccessTitle: string;
  saveFailedTitle: string;
  saveFailedDefaultText: string;
  errorTitle: string;
  unexpectedErrorText: string;
}

export interface EditProfilePageContent {
  title: string;
  subtitle: string;
  backToInfoButton: string;
  avatarTitle: string;
  avatarHint: string;
  uploadAvatarTitle: string;
  chooseAvatarButton: string;
  removeAvatarButton: string;
  cancelButton: string;
  savingButton: string;
  saveChangesButton: string;
  fields: EditProfileFieldsContent;
  alerts: EditProfileAlertsContent;
}

export interface EditProfileI18nData {
  editProfilePage: EditProfilePageContent;
}