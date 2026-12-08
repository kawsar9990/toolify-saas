export interface ProfileViewFieldsContent {
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  gender: string;
}

export interface ProfileViewPageContent {
  loadingText: string;
  openingEditLabel: string;
  editProfileButton: string;
  sectionTitle: string;
  sectionSubtitle: string;
  noneFallback: string;
  fields: ProfileViewFieldsContent;
}

export interface ProfileViewI18nData {
  profilePage: ProfileViewPageContent;
}