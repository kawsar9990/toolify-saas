"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Languages, Check } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_SETTINGS } from "@/data/profile/settings.fallback";

const NS = "settings";

export type Lang = "en" | "bn";

export default function LanguageSettingCard() {
  const { i18n } = useTranslation();
  const { text } = useAppTranslation(NS);
  const cardText = FALLBACK_SETTINGS.languageSettingCard;

  const lang: Lang = i18n.language === "bn" ? "bn" : "en";

  const changeLang = (next: Lang) => {
    i18n.changeLanguage(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("lang", next);
    } catch {}
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "en" || saved === "bn") {
        i18n.changeLanguage(saved);
        document.documentElement.lang = saved;
      }
    } catch {}
  }, [i18n]);

  const base =
    "flex-1 sm:flex-initial min-w-[110px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer";
  const on =
    "bg-indigo-600 text-white shadow-xs hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400";
  const off =
    "text-slate-600 hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-700/80 dark:hover:text-white";

  return (
    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white sm:text-lg">
              {text("languageSettingCard.title", cardText.title)}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {text("languageSettingCard.subtitle", cardText.subtitle)}
            </p>
          </div>
        </div>

        <div
          className="flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100 p-1.5 dark:border-slate-800 dark:bg-slate-800/90"
          role="group"
          aria-label={text(
            "languageSettingCard.groupAriaLabel",
            cardText.groupAriaLabel
          )}
        >
          <button
            type="button"
            onClick={() => changeLang("en")}
            aria-pressed={lang === "en"}
            className={`${base} ${lang === "en" ? on : off}`}
          >
            <span>
              {text("languageSettingCard.enButton", cardText.enButton)}
            </span>
            {lang === "en" && <Check className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => changeLang("bn")}
            aria-pressed={lang === "bn"}
            className={`${base} ${lang === "bn" ? on : off}`}
          >
            <span>
              {text("languageSettingCard.bnButton", cardText.bnButton)}
            </span>
            {lang === "bn" && <Check className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}