import type { SettingsFallbackData } from "@/types/profile/settings.types"

export const FALLBACK_SETTINGS: SettingsFallbackData = {
  settingPage: {
    title: "Settings",
    subtitle: "Customize your display theme and language preferences.",
  },

  appearanceSettingCard: {
    title: "Appearance & Theme",
    subtitle: "Choose Light, Dark, or System mode for your interface.",
    activePrefix: "Active:",
    activeDark: "Dark",
    activeLight: "Light",

    options: {
      light: {
        label: "Light",
        desc: "Clean bright surface",
      },
      dark: {
        label: "Dark",
        desc: "Low-glare dark mode",
      },
      system: {
        label: "System",
        desc: "Follow device theme",
      },
    },
  },

  languageSettingCard: {
    title: "Language Preference",
    subtitle: "Switch between English and Bangla across Toolify.",
    groupAriaLabel: "Language",
    enButton: "EN",
    bnButton: "বাং",
  },
};