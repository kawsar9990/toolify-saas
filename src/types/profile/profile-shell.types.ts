export interface ProfileSectionLabels {
  personalInfo: string;
  security: string;
  usageLimits: string;
  history: string;
  manageAccount: string;
  support: string;
  billing: string;
  setting: string;
  downloads: string;
}

export interface ProfileShellContent {
  myAccountTitle: string;
  loadingText: string;
  sections: ProfileSectionLabels;
}

export interface ProfileShellPageTypes {
  profileShell: ProfileShellContent;
}