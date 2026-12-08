import type { SecurityI18nData } from "@/types/profile/security-i18n.types";

export const FALLBACK_SECURITY: SecurityI18nData = {
  securityPage: {
    headerTitle: "Account Security",
    headerSubtitle:
      "Keep your account protected by updating your password regularly.",
    formTitle: "Change Password",
    formSubtitle: "Verify your old password first to set a new password.",
    forgotPasswordLink: "Forgot password?",
    updatingButton: "Updating...",
    updatePasswordButton: "Update Password",
    fields: {
      oldPasswordLabel: "Old Password",
      oldPasswordPlaceholder: "Enter your current password..",
      showOldPasswordAriaLabel: "Show old password",
      hideOldPasswordAriaLabel: "Hide old password",
      newPasswordLabel: "Create New Password",
      newPasswordPlaceholder: "Enter your new password..",
      showNewPasswordAriaLabel: "Show new password",
      hideNewPasswordAriaLabel: "Hide new password",
      confirmPasswordLabel: "Re-enter New Password",
      confirmPasswordPlaceholder: "Enter your confirm password..",
      showConfirmPasswordAriaLabel: "Show confirm password",
      hideConfirmPasswordAriaLabel: "Hide confirm password",
    },
    alerts: {
      successTitle: "Password Changed",
      successText: "Your account password has been updated successfully.",
      googleAccountErrorTitle: "Password Not Matched",
      defaultErrorTitle: "Change Failed",
      defaultErrorText: "Could not change password.",
    },
  },
};