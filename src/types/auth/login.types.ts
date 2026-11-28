export interface LoginFields {
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  rememberMe: string;
  forgotPassword: string;
}

export interface LoginActions {
  submitIdle: string;
  submitLoading: string;
  dividerOr: string;
  googleContinue: string;
  newHerePrefix: string;
  createAccountLink: string;
  showEmailAria: string;
  hideEmailAria: string;
  showPasswordAria: string;
  hidePasswordAria: string;
}

export interface LoginErrors {
  missingTurnstileSiteKey: string;
}

export interface LoginLocaleContent {
  title: string;
  subtitle: string;
  fields: LoginFields;
  actions: LoginActions;
  errors: LoginErrors;
}