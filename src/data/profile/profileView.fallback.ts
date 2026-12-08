import type { ProfileViewI18nData } from "@/types/profile/profile-view-i18n.types";

export const FALLBACK_PROFILE_VIEW: ProfileViewI18nData = {
  profilePage: {
    loadingText: "Loading...",
    openingEditLabel: "Opening Edit Profile...",
    editProfileButton: "Edit Profile",
    sectionTitle: "Personal Info",
    sectionSubtitle: "Your account identity and contact details.",
    noneFallback: "None",
    fields: {
      fullName: "Full Name",
      email: "Email",
      phone: "Phone",
      nationality: "Nationality",
      gender: "Gender",
    },
  },
};