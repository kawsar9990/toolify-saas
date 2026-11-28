export type ContactLinkKey =
  | "facebook"
  | "github"
  | "linkedin"
  | "whatsapp"
  | "gmail"
  | "telegram"

export interface ContactPageHeader {
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
}

export interface ContactProfileContent {
  photoAlt: string;
  name: string;
  role: string;
  connectHeading: string;
  links: Record<ContactLinkKey, string>;
}

export interface ContactFormFields {
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
}

export interface ContactFormContent {
  heading: string;
  submitButton: string;
  mailBodyNamePrefix: string;
  mailBodyEmailPrefix: string;
  fields: ContactFormFields;
}

export interface ContactLocaleContent {
  page: ContactPageHeader;
  profile: ContactProfileContent;
  form: ContactFormContent;
}