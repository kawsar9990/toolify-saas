"use client";

import ContactInfo from "./contact";
import ContactForm from "./contactfrom";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_CONTACT } from "@/data/contact.fallback";

const NS = "contact";

export default function Page() {
  const { text } = useAppTranslation(NS);

  return (
    <section className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 transition-colors sm:px-6 sm:py-16 dark:bg-[#171D34] dark:text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <header className="flex flex-col items-center gap-4 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            {text("page.titlePrefix", FALLBACK_CONTACT.page.titlePrefix)}{" "}
            <span className="text-violet-600 dark:text-violet-400">
              {text("page.titleHighlight", FALLBACK_CONTACT.page.titleHighlight)}
            </span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            {text("page.subtitle", FALLBACK_CONTACT.page.subtitle)}
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <ContactInfo />
          <ContactForm />
        </div>
      </div>
    </section>
  );
}