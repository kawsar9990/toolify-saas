import type { ContactLocaleContent } from "@/types/contact.types";

export const FALLBACK_CONTACT: ContactLocaleContent = {
  page: {
    titlePrefix: "Let's build something",
    titleHighlight: "great together",
    subtitle:
      "Have a question, a tool idea or a bug to report? Send a message and I will get back to you.",
  },
  profile: {
    photoAlt: "Kawsar Ahmed",
    name: "Kawsar Ahmed",
    role: "Software Developer & Toolify Founder",
    connectHeading: "Connect with me",
    links: {
      facebook: "Facebook",
      github: "GitHub",
      linkedin: "LinkedIn",
      whatsapp: "WhatsApp",
      gmail: "Gmail",
      telegram: "Telegram"
    },
  },
  form: {
    heading: "Send a message",
    submitButton: "Send message",
    mailBodyNamePrefix: "Name",
    mailBodyEmailPrefix: "Email",
    fields: {
      nameLabel: "Name",
      namePlaceholder: "Your name",
      emailLabel: "Email",
      emailPlaceholder: "your@example.com",
      subjectLabel: "Subject",
      subjectPlaceholder: "What is this about?",
      messageLabel: "Message",
      messagePlaceholder: "Write your message",
    },
  },
};