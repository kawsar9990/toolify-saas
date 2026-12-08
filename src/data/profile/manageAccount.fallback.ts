import type { ManageAccountI18nData } from "@/types/profile/manage-account-i18n.types";

export const FALLBACK_MANAGE_ACCOUNT: ManageAccountI18nData = {
  manageAccountView: {
    redirectLoadingLabel: "Updating account status...",
    headerTitle: "Manage Account",
    headerSubtitle:
      "Temporarily Deactivate your account or Permanently Delete it",
    deactivateCard: {
      title: "Deactivate Account",
      subtitle: "Temporary suspension with 30-day recovery window",
      bullet1BeforeDays:
        "Your account will be disabled immediately. You can log back in anytime within ",
      bullet1Days: "30 days",
      bullet1AfterDays: " to restore it.",
      bullet2BeforeDays: "If you do not log in for ",
      bullet2Days: "30 days",
      bullet2Middle: ", your account will be ",
      bullet2BoldEnd: "permanently deleted automatically",
      bullet2After: ".",
      buttonIdle: "Deactivate Account",
      buttonLoading: "Deactivating...",
    },
    deleteCard: {
      title: "Delete Account",
      subtitle: "Permanent removal — cannot be undone",
      bullet1BeforeBold:
        "Your profile, history, and account access will be ",
      bullet1Bold: "permanently deleted immediately",
      bullet1AfterBold: " with no option to recover.",
      bullet2BeforeBold:
        "To prevent abuse, creating a new account or signing up from this device will be ",
      bullet2Bold: "blocked for 72 hours",
      bullet2AfterBold: ".",
      buttonIdle: "Delete Account",
      buttonLoading: "Deleting Account...",
    },
    alerts: {
      deactivateConfirm: {
        title: "Deactivate Your Account?",
        text: "Your account will be disabled now and permanently deleted after 30 days of inactivity.",
        confirmButtonText: "Yes, Deactivate",
        cancelButtonText: "No, Cancel",
      },
      deactivateFailedTitle: "Deactivation Failed",
      deactivateFailedDefaultText: "Could not deactivate your account.",
      deactivateSuccessTitle: "Account Deactivated",
      deactivateSuccessText:
        "Your account is now deactivated. Log in within 30 days anytime to reactivate it.",
      deleteConfirm: {
        title: "Delete Account Permanently?",
        text: "Your account and data will be removed permanently. New sign-ups from this device will be blocked for 72 hours.",
        confirmButtonText: "Yes, Delete Permanently",
        cancelButtonText: "No, Keep Account",
      },
      deleteFailedTitle: "Deletion Failed",
      deleteFailedDefaultText: "Could not delete your account.",
      deleteSuccessTitle: "Account Deleted Permanently",
      deleteSuccessText: "Your account has been permanently removed.",
    },
  },
};