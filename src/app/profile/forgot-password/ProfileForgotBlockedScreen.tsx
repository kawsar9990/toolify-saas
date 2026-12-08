"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, Lock, ArrowLeft, RotateCcw, Clock } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_AUTH_BLOCKED } from "@/types/auth/auth-blocked.fallback";
import type { AuthBlockState } from "@/types/auth/auth-blocked.types";

const NS = "authblock";

export interface ProfileForgotBlockedScreenProps {
  block: AuthBlockState & {
    blockedUntil?: string | null;
  };
  onResetFlow?: () => void;
  backHref?: string;
}

export default function ProfileForgotBlockedScreen({
  block,
  onResetFlow,
  backHref = "/profile",
}: ProfileForgotBlockedScreenProps) {
  const { text, objects } = useAppTranslation(NS);

  const isAccount = block.target === "account";
  const isPermanent = block.mode === "permanent";

  const noticeText = isAccount
    ? text(
        "notices.accountSecurityNotice",
        FALLBACK_AUTH_BLOCKED.notices.accountSecurityNotice
      )
    : text(
        "notices.deviceSecurityNotice",
        FALLBACK_AUTH_BLOCKED.notices.deviceSecurityNotice
      );

  const title = isAccount
    ? isPermanent
      ? text(
          "titles.accountPermanent",
          FALLBACK_AUTH_BLOCKED.titles.accountPermanent
        )
      : text(
          "titles.accountTemporary",
          FALLBACK_AUTH_BLOCKED.titles.accountTemporary
        )
    : isPermanent
    ? text(
        "titles.devicePermanent",
        FALLBACK_AUTH_BLOCKED.titles.devicePermanent
      )
    : text(
        "titles.deviceTemporary",
        FALLBACK_AUTH_BLOCKED.titles.deviceTemporary
      );

  const steps: string[] = isAccount
    ? isPermanent
      ? objects<string>(
          "steps.accountPermanent",
          FALLBACK_AUTH_BLOCKED.steps.accountPermanent
        )
      : objects<string>(
          "steps.accountTemporary",
          FALLBACK_AUTH_BLOCKED.steps.accountTemporary
        )
    : isPermanent
    ? objects<string>(
        "steps.devicePermanent",
        FALLBACK_AUTH_BLOCKED.steps.devicePermanent
      )
    : objects<string>(
        "steps.deviceTemporary",
        FALLBACK_AUTH_BLOCKED.steps.deviceTemporary
      );

  const formattedUntil = React.useMemo(() => {
    if (!block.blockedUntil) return null;
    const date = new Date(block.blockedUntil);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleString();
  }, [block.blockedUntil]);

  return (
    <section
      aria-live="assertive"
      className="w-full space-y-6 rounded-3xl border border-rose-500/30 bg-white p-6 sm:p-8 shadow-sm dark:bg-[#111625] text-slate-900 dark:text-white"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
            {isPermanent ? (
              <Lock className="h-6 w-6" />
            ) : (
              <ShieldAlert className="h-6 w-6" />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-500">
              {noticeText}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {title}
            </h2>
          </div>
        </div>

 
      </div>

      <ol className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        {steps.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3.5 text-sm text-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500">
              {idx + 1}
            </span>
            <span className="leading-relaxed text-[10px] sm:text-[13px]">{item}</span>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 transition-colors"
        >
          <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="text-[10px] sm:text-[13px]">Back to Profile</span>
        </Link>

        {onResetFlow ? (
          <button
            type="button"
            onClick={onResetFlow}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-[10px] sm:text-[13px]">Try Again</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}