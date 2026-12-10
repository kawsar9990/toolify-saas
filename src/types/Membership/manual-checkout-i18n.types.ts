export interface CheckoutStepItemContent {
  title: string;
  text: string;
}

export interface ManualCheckoutSuccessContent {
  thankYouTitle: string;
  submittedSubtitle: string;
  amountLabel: string;
  planLabel: string;
  planMonthly: string;
  planYearly: string;
  paymentMethodLabel: string;
  senderNumberLabel: string;
  transactionIdLabel: string;
  whatHappensNextTitle: string;
  steps: CheckoutStepItemContent[];
  verificationNotice: string;
  backToProfileButton: string;
}

export interface ManualCheckoutFormContent {
  headerTitle: string;
  headerSubtitle: string;
  step1Title: string;
  cycleMonthly: string;
  cycleYearly: string;
  discountBadgeTemplate: string;
  perMonthText: string;
  perYearText: string;
  step2Title: string;
  sendMoneySubtitleTemplate: string;
  copyButton: string;
  copiedButton: string;
  copyFailedError: string;
  amountToSendLabel: string;
  step3Title: string;
  senderInputLabel: string;
  senderInputTitle: string;
  senderInputPlaceholder: string;
  senderInputHint: string;
  trxIdInputLabel: string;
  trxIdInputPlaceholder: string;
  trxIdInputHint: string;
  submitFailedDefaultError: string;
  submittingButton: string;
  confirmPaymentButtonTemplate: string;
  afterConfirmTitle: string;
  afterConfirmDescription: string;
}

export interface ManualCheckoutSummaryContent {
  badgeTitle: string;
  perMonthSuffix: string;
  perYearSuffix: string;
  planRowLabel: string;
  paymentMethodRowLabel: string;
  totalRowLabel: string;
  noteVerification: string;
  noteSecurity: string;
}

export interface ManualCheckoutPageContent {
  suspenseLoading: string;
  success: ManualCheckoutSuccessContent;
  form: ManualCheckoutFormContent;
  summary: ManualCheckoutSummaryContent;
}

export interface ManualCheckoutI18nData {
  manualCheckoutPage: ManualCheckoutPageContent;
}