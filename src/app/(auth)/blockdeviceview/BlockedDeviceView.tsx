"use client";

import { ShieldAlert, Lock } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_AUTH_BLOCKED } from "@/types/auth/auth-blocked.fallback"; 
import type { AuthBlockState } from "@/types/auth/auth-blocked.types";
export type { BlockTarget, BlockMode, AuthBlockState } from "@/types/auth/auth-blocked.types";

const NS = "authblock";

export default function AuthBlockedScreen({
  block,
}: {
  block: AuthBlockState;
}) {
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
      ? text("titles.accountPermanent", FALLBACK_AUTH_BLOCKED.titles.accountPermanent)
      : text("titles.accountTemporary", FALLBACK_AUTH_BLOCKED.titles.accountTemporary)
    : isPermanent
    ? text("titles.devicePermanent", FALLBACK_AUTH_BLOCKED.titles.devicePermanent)
    : text("titles.deviceTemporary", FALLBACK_AUTH_BLOCKED.titles.deviceTemporary);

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

  return (
    <div data-hide-shell="true" className="space-y-6 rounded-3xl border border-rose-500/30 bg-white/90 p-6 sm:p-8 shadow-xl dark:bg-[#111625] text-slate-900 dark:text-white">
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
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {title}
          </h2>
        </div>
      </div>

      <ol className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        {steps.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 rounded-xl bg-slate-100/80 p-3.5 text-sm text-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500">
              {idx + 1}
            </span>
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}