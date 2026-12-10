import type { ManualCheckoutI18nData } from "@/types/Membership/manual-checkout-i18n.types";

export const FALLBACK_MANUAL_CHECKOUT: ManualCheckoutI18nData = {
  manualCheckoutPage: {
    suspenseLoading: "Loading...",
    success: {
      thankYouTitle: "Thank you!",
      submittedSubtitle:
        "Your payment details have been submitted successfully.",
      amountLabel: "Amount",
      planLabel: "Plan",
      planMonthly: "Pro Monthly",
      planYearly: "Pro Yearly",
      paymentMethodLabel: "Payment method",
      senderNumberLabel: "Sender number",
      transactionIdLabel: "Transaction ID",
      whatHappensNextTitle: "What happens next",
      steps: [
        {
          title: "Payment submitted",
          text: "We have received your details.",
        },
        {
          title: "Verification in progress",
          text: "Our team is checking your transaction.",
        },
        {
          title: "Pro activated",
          text: "Your account is upgraded after verification.",
        },
      ],
      verificationNotice:
        "We are matching your Transaction ID. Once your payment is verified, your account will be activated shortly. You do not need to pay or submit again.",
      backToProfileButton: "Back to Profile",
    },
    form: {
      headerTitle: "Upgrade to Pro",
      headerSubtitle:
        "Send money to the number below, then submit your Transaction ID (TrxID).",
      step1Title: "Choose your plan",
      cycleMonthly: "Monthly",
      cycleYearly: "Yearly",
      discountBadgeTemplate: "{{percent}}% OFF",
      perMonthText: "per month",
      perYearText: "per year",
      step2Title: "Send the money",
      sendMoneySubtitleTemplate: "{{method}} Personal · Send Money",
      copyButton: "Copy",
      copiedButton: "Copied",
      copyFailedError: "Could not copy. Please copy the number manually.",
      amountToSendLabel: "Amount to send:",
      step3Title: "Confirm your payment",
      senderInputLabel: "Sender number",
      senderInputTitle: "Enter an 11-digit mobile number, e.g. 01712345678",
      senderInputPlaceholder: "01XXXXXXXXX",
      senderInputHint: "The number you sent the money from.",
      trxIdInputLabel: "Transaction ID (TrxID)",
      trxIdInputPlaceholder: "e.g. 9H7G6F5D4S",
      trxIdInputHint: "You will find it in the confirmation SMS or app.",
      submitFailedDefaultError: "Failed to submit your payment.",
      submittingButton: "Submitting...",
      confirmPaymentButtonTemplate: "Confirm Payment · {{amount}}",
      afterConfirmTitle: "After you confirm",
      afterConfirmDescription:
        "We will match your Transaction ID with our payment records. Once it is verified, your Pro account will be activated shortly.",
    },
    summary: {
      badgeTitle: "Pro Membership",
      perMonthSuffix: "/ month",
      perYearSuffix: "/ year",
      planRowLabel: "Plan",
      paymentMethodRowLabel: "Payment method",
      totalRowLabel: "Total",
      noteVerification:
        "Pro is activated after our team verifies your payment.",
      noteSecurity: "We will never ask for your PIN or OTP.",
    },
  },
};