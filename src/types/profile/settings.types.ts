export interface ThemeOptionContent {
  label: string;
  desc: string;
}

export interface SettingsFallbackData {
  settingPage: {
    title: string;
    subtitle: string;
  };

  appearanceSettingCard: {
    title: string;
    subtitle: string;
    activePrefix: string;
    activeDark: string;
    activeLight: string;
    options: {
      light: ThemeOptionContent;
      dark: ThemeOptionContent;
      system: ThemeOptionContent;
    };
  };

  languageSettingCard: {
    title: string;
    subtitle: string;
    groupAriaLabel: string;
    enButton: string;
    bnButton: string;
  };
}