"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Palette } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_SETTINGS } from "@/data/profile/settings.fallback";

const NS = "settings";
const emptySubscribe = () => () => {};

type ThemeMode = "light" | "dark" | "system";

export default function AppearanceSettingCard() {
  const { text } = useAppTranslation(NS);
  const cardText = FALLBACK_SETTINGS.appearanceSettingCard;

  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const currentMode: ThemeMode =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system";

  const themeOptions: {
    value: ThemeMode;
    label: string;
    desc: string;
    icon: typeof Sun;
  }[] = [
    {
      value: "light",
      label: text(
        "appearanceSettingCard.options.light.label",
        cardText.options.light.label
      ),
      desc: text(
        "appearanceSettingCard.options.light.desc",
        cardText.options.light.desc
      ),
      icon: Sun,
    },
    {
      value: "dark",
      label: text(
        "appearanceSettingCard.options.dark.label",
        cardText.options.dark.label
      ),
      desc: text(
        "appearanceSettingCard.options.dark.desc",
        cardText.options.dark.desc
      ),
      icon: Moon,
    },
    {
      value: "system",
      label: text(
        "appearanceSettingCard.options.system.label",
        cardText.options.system.label
      ),
      desc: text(
        "appearanceSettingCard.options.system.desc",
        cardText.options.system.desc
      ),
      icon: Monitor,
    },
  ];

  const activeLabel =
    resolvedTheme === "dark"
      ? text("appearanceSettingCard.activeDark", cardText.activeDark)
      : text("appearanceSettingCard.activeLight", cardText.activeLight);

  return (
    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white sm:text-lg">
              {text("appearanceSettingCard.title", cardText.title)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {text("appearanceSettingCard.subtitle", cardText.subtitle)}
            </p>
          </div>
        </div>

        {mounted && (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {text("appearanceSettingCard.activePrefix", cardText.activePrefix)}{" "}
            {activeLabel}
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {!mounted
          ? Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/50"
              />
            ))
          : themeOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = currentMode === opt.value;

              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  aria-pressed={isSelected}
                  className={`group flex flex-col items-start justify-between rounded-2xl border-l-4 p-4 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/70 shadow-2xs ring-1 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/35 dark:ring-indigo-400/20"
                      : "border-slate-200 bg-slate-50/70 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? "bg-indigo-600 text-white dark:bg-indigo-500"
                          : "bg-white text-slate-600 shadow-2xs group-hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:text-indigo-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <span
                      className={`h-2.5 w-2.5 rounded-full transition ${
                        isSelected
                          ? "bg-indigo-600 dark:bg-indigo-400"
                          : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    />
                  </div>

                  <div className="mt-3">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {opt.desc}
                    </div>
                  </div>
                </button>
              );
            })}
      </div>
    </section>
  );
}