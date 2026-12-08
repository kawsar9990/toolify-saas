"use client";

import AppearanceSettingCard from "./AppearanceSettingCard";
import LanguageSettingCard from "./LanguageSettingCard";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_SETTINGS } from "@/data/profile/settings.fallback";

const NS = "settings";

export default function SettingPage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_SETTINGS.settingPage;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
          {text("settingPage.title", pageText.title)}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          {text("settingPage.subtitle", pageText.subtitle)}
        </p>
      </div>

      <AppearanceSettingCard />
      <LanguageSettingCard />
    </div>
  );
}


