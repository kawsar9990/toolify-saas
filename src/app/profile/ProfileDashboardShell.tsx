"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  UserRound,
  ShieldCheck,
  Gauge,
  History,
  UserCog,
  LifeBuoy,
  CreditCard,
  Settings,
  Download,
  ChevronDown,
} from "lucide-react";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_PROFILE_SHELL } from "@/data/profile/profileShell.fallback";

const NS = "profileShell";

interface ProfileSectionItem {
  key: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "account" | "more";
}

export default function ProfileDashboardShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const { text } = useAppTranslation(NS);
  const shellText = FALLBACK_PROFILE_SHELL.profileShell;

  const myAccountTitle = text(
    "profileShell.myAccountTitle",
    shellText.myAccountTitle
  );
  const defaultLoadingText = text(
    "profileShell.loadingText",
    shellText.loadingText
  );

  const profileSections: ProfileSectionItem[] = [
    {
      key: "personal-info",
      label: text(
        "profileShell.sections.personalInfo",
        shellText.sections.personalInfo
      ),
      href: "/profile/profile-info",
      icon: UserRound,
      group: "account",
    },
    {
      key: "security",
      label: text(
        "profileShell.sections.security",
        shellText.sections.security
      ),
      href: "/profile/security",
      icon: ShieldCheck,
      group: "account",
    },
    {
      key: "usage-limits",
      label: text(
        "profileShell.sections.usageLimits",
        shellText.sections.usageLimits
      ),
      href: "/profile/usage-limits",
      icon: Gauge,
      group: "account",
    },
    {
      key: "history",
      label: text(
        "profileShell.sections.history",
        shellText.sections.history
      ),
      href: "/profile/history",
      icon: History,
      group: "account",
    },
    {
      key: "manage-account",
      label: text(
        "profileShell.sections.manageAccount",
        shellText.sections.manageAccount
      ),
      href: "/profile/manage-account",
      icon: UserCog,
      group: "account",
    },
    {
      key: "support",
      label: text(
        "profileShell.sections.support",
        shellText.sections.support
      ),
      href: "/profile/support",
      icon: LifeBuoy,
      group: "account",
    },
    {
      key: "billing",
      label: text(
        "profileShell.sections.billing",
        shellText.sections.billing
      ),
      href: "/profile/billing",
      icon: CreditCard,
      group: "more",
    },
    {
      key: "setting",
      label: text(
        "profileShell.sections.setting",
        shellText.sections.setting
      ),
      href: "/profile/setting",
      icon: Settings,
      group: "more",
    },
    {
      key: "downloads",
      label: text(
        "profileShell.sections.downloads",
        shellText.sections.downloads
      ),
      href: "/profile/downloads",
      icon: Download,
      group: "more",
    },
  ];

  const pathname = usePathname();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isNavigating, startTransition] = useTransition();
  const [pendingLabel, setPendingLabel] = useState(defaultLoadingText);

  const activeSection =
    profileSections.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? profileSections[0];

  const ActiveIcon = activeSection.icon;

  const accountItems = profileSections.filter((i) => i.group === "account");
  const moreItems = profileSections.filter((i) => i.group === "more");

  const handleNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string
  ) => {
    setDropdownOpen(false);
    if (pathname === href) return;
    e.preventDefault();
    setPendingLabel(label);
    setTimeout(() => {
      startTransition(() => router.push(href));
    }, 180);
  };


return (
  <div className="min-h-0 bg-slate-50/70 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    {isNavigating && (
      <ToolLoader fullScreen lockScroll size="sm" label={pendingLabel} />
    )}
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div
        className={`relative mb-5 flex flex-col items-center lg:hidden ${
        dropdownOpen ? "z-[30]" : "z-0"
      }`}
      >
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-expanded={dropdownOpen}
          className="flex w-full max-w-sm cursor-pointer items-center justify-between gap-3 rounded-2xl border border-sky-200/90 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition duration-150 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-500/40 dark:hover:bg-slate-800/80"
        >
          <span className="flex cursor-pointer items-center gap-3">
            <ActiveIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>{activeSection.label}</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-[31]"
                onClick={() => setDropdownOpen(false)}
                aria-hidden="true"
              />
              <div
                className="
                  absolute left-1/2 top-full z-[32]
                  mt-2 w-full max-w-sm
                  max-h-[calc(100dvh-12rem)]
                  -translate-x-1/2
                  overflow-x-hidden overflow-y-auto
                  overscroll-contain
                  rounded-2xl
                  border border-slate-200/90
                  bg-white p-2
                  shadow-xl
                  dark:border-slate-800
                  dark:bg-slate-900
                "
              >
                <div className="mb-1 px-3 pt-1 text-xs font-bold text-slate-900 dark:text-white">
                  {myAccountTitle}
                </div>
                <div className="space-y-1">
                  {accountItems.map((item) => {
                    const Icon = item.icon;
                    const active =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={(e) => handleNavigate(e, item.href, item.label)}
                        className={`group flex items-center gap-3 rounded-xl border-l-4 px-3 py-2.5 text-sm transition-all duration-150 ${
                          active
                            ? "border-blue-600 bg-blue-50/80 font-semibold text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-white"
                            : "border-transparent font-medium text-slate-600 hover:translate-x-0.5 hover:border-blue-300 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:bg-slate-800/70 dark:hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-slate-400 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400"
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>

                <div className="my-2 border-t border-slate-100 dark:border-slate-800" />

                <div className="space-y-1">
                  {moreItems.map((item) => {
                    const Icon = item.icon;
                    const active =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={(e) => handleNavigate(e, item.href, item.label)}
                        className={`group flex items-center gap-3.5 rounded-xl border-l-4 px-3.5 py-3 text-sm transition-all duration-150 ${
                          active
                            ? "border-blue-600 bg-blue-50/80 font-semibold text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-white"
                            : "border-transparent font-medium text-slate-600 hover:translate-x-0.5 hover:border-blue-300 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:bg-slate-800/70 dark:hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-slate-400 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400"
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <aside className="hidden rounded-3xl border border-slate-200/90 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-6 lg:col-span-4 lg:block xl:col-span-3">
            <div className="mb-1.5 px-4 pt-1.5">
              <h2 className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                {myAccountTitle}
              </h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {userEmail}
              </p>
            </div>

            <nav aria-label="Profile account sections" className="space-y-1">
              {accountItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={(e) => handleNavigate(e, item.href, item.label)}
                    className={`group flex items-center gap-3.5 rounded-xl border-l-4 px-3.5 py-3 text-sm transition-all duration-150 ${
                      active
                        ? "border-blue-600 bg-blue-50/80 font-semibold text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-white"
                        : "border-transparent font-medium text-slate-600 hover:translate-x-0.5 hover:border-blue-300 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:bg-slate-800/60 dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        active
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-slate-400 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="my-2.5 border-t border-slate-100 dark:border-slate-800" />

            <nav aria-label="Profile extra sections" className="space-y-1">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={(e) => handleNavigate(e, item.href, item.label)}
                    className={`group flex items-center gap-3.5 rounded-xl border-l-4 px-3.5 py-3 text-sm transition-all duration-150 ${
                      active
                        ? "border-blue-600 bg-blue-50/80 font-semibold text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-white"
                        : "border-transparent font-medium text-slate-600 hover:translate-x-0.5 hover:border-blue-300 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:bg-slate-800/60 dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        active
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-slate-400 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 lg:col-span-8 xl:col-span-9">{children}</main>
        </div>
      </div>
    </div>
  );
}