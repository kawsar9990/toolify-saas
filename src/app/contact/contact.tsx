"use client";

import Image from "next/image";
import { FaEnvelope } from "react-icons/fa";
import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
  FaTelegram,
  FaWhatsapp,
} from "react-icons/fa6";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_CONTACT } from "@/data/contact.fallback";
import type { ContactLinkKey } from "@/types/contact.types";

const NS = "contact";

const LINKS: Array<{
  key: ContactLinkKey;
  href: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
  { key: "facebook", href: "https://www.facebook.com/programming.kawsar", Icon: FaFacebookF },
  { key: "github", href: "https://github.com/kawsar9990", Icon: FaGithub },
  { key: "linkedin", href: "https://www.linkedin.com/in/kawsar-ahmed-2a466441b", Icon: FaLinkedinIn },
  { key: "whatsapp", href: "https://wa.me/8801602084187", Icon: FaWhatsapp },
  { key: "gmail", href: "mailto:kawsar158464@gmail.com", Icon: FaEnvelope },
  { key: "telegram", href: "https://t.me/Atitwed_Boys", Icon: FaTelegram },
];

export default function ContactInfo() {
  const { text } = useAppTranslation(NS);

  return (
    <aside className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#131a2b]">
      <div className="h-28 bg-gradient-to-r from-violet-600 via-indigo-600 to-emerald-600" />

      <div className="flex flex-col items-center gap-3 px-6 pb-8 text-center">
    
        <Image
          src="https://res.cloudinary.com/dkmzakgx2/image/upload/v1795859267/28491541824_phxvcr.jpg"
          alt={text("profile.photoAlt", FALLBACK_CONTACT.profile.photoAlt)}
          width={144}
          height={144}
          className="relative -mt-[72px] h-36 w-36 rounded-full border-[6px] border-white bg-slate-200 object-cover dark:border-[#131a2b] dark:bg-slate-700"
        />
        <div>
          <h2 className="text-2xl font-bold">
            {text("profile.name", FALLBACK_CONTACT.profile.name)}
          </h2>
          <p className="text-sm text-violet-600 dark:text-violet-300">
            {text("profile.role", FALLBACK_CONTACT.profile.role)}
          </p>
        </div>

        <div className="mt-3 w-full border-t border-slate-200 pt-5 dark:border-white/10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {text("profile.connectHeading", FALLBACK_CONTACT.profile.connectHeading)}
          </p>
          <ul className="grid grid-cols-3 gap-3">
            {LINKS.map(({ key, href, Icon }) => {
              const label = text(
                `profile.links.${key}`,
                FALLBACK_CONTACT.profile.links[key]
              );
              return (
                <li key={key}>
                  <a
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 py-3 text-xs text-slate-700 transition-all hover:-translate-y-0.5 hover:border-violet-500 hover:text-violet-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-violet-300"
                  >
                    <Icon className="h-5 w-5" aria-hidden={true} />
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}