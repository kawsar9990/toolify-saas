"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, KeyRound, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { changePasswordAction } from "@/app/actions/security";
import { useSwal } from "@/context/SwalContext";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_SECURITY } from "@/data/profile/security.fallback";

const NS = "profileSecurity";

export default function SecurityPage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_SECURITY.securityPage;
  const { showSuccess, showError } = useSwal();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    const res = await changePasswordAction({
      oldPassword,
      newPassword,
      confirmPassword,
    });
    setSubmitting(false);

    if (res.ok) {
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      await showSuccess(
        text("securityPage.alerts.successTitle", pageText.alerts.successTitle),
        text("securityPage.alerts.successText", pageText.alerts.successText)
      );
    } else {
      const errorTitle = res.isGoogleAccount
        ? text(
            "securityPage.alerts.googleAccountErrorTitle",
            pageText.alerts.googleAccountErrorTitle
          )
        : text(
            "securityPage.alerts.defaultErrorTitle",
            pageText.alerts.defaultErrorTitle
          );

      showError(
        errorTitle,
        res.error ||
          text(
            "securityPage.alerts.defaultErrorText",
            pageText.alerts.defaultErrorText
          )
      );
    }
  };

  const oldToggleAria = showOld
    ? text(
        "securityPage.fields.hideOldPasswordAriaLabel",
        pageText.fields.hideOldPasswordAriaLabel
      )
    : text(
        "securityPage.fields.showOldPasswordAriaLabel",
        pageText.fields.showOldPasswordAriaLabel
      );

  const newToggleAria = showNew
    ? text(
        "securityPage.fields.hideNewPasswordAriaLabel",
        pageText.fields.hideNewPasswordAriaLabel
      )
    : text(
        "securityPage.fields.showNewPasswordAriaLabel",
        pageText.fields.showNewPasswordAriaLabel
      );

  const confirmToggleAria = showConfirm
    ? text(
        "securityPage.fields.hideConfirmPasswordAriaLabel",
        pageText.fields.hideConfirmPasswordAriaLabel
      )
    : text(
        "securityPage.fields.showConfirmPasswordAriaLabel",
        pageText.fields.showConfirmPasswordAriaLabel
      );

return (
    <div className="space-y-5">

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
              {text("securityPage.headerTitle", pageText.headerTitle)}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {text("securityPage.headerSubtitle", pageText.headerSubtitle)}
            </p>
          </div>
        </div>
      </div>

  
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {text("securityPage.formTitle", pageText.formTitle)}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {text("securityPage.formSubtitle", pageText.formSubtitle)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
   
          <div>
            <label
              htmlFor="old-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <KeyRound className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>
                {text(
                  "securityPage.fields.oldPasswordLabel",
                  pageText.fields.oldPasswordLabel
                )}
              </span>
            </label>

            <div className="relative">
              <input
                id="old-password"
                type={showOld ? "text" : "password"}
                disabled={submitting}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder={text(
                  "securityPage.fields.oldPasswordPlaceholder",
                  pageText.fields.oldPasswordPlaceholder
                )}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowOld((prev) => !prev)}
                aria-label={oldToggleAria}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showOld ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

        
          <div>
            <label
              htmlFor="new-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <Lock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>
                {text(
                  "securityPage.fields.newPasswordLabel",
                  pageText.fields.newPasswordLabel
                )}
              </span>
            </label>

            <div className="relative">
              <input
                id="new-password"
                type={showNew ? "text" : "password"}
                disabled={submitting}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={text(
                  "securityPage.fields.newPasswordPlaceholder",
                  pageText.fields.newPasswordPlaceholder
                )}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={newToggleAria}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showNew ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

         
          <div>
            <label
              htmlFor="confirm-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <Lock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>
                {text(
                  "securityPage.fields.confirmPasswordLabel",
                  pageText.fields.confirmPasswordLabel
                )}
              </span>
            </label>

            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirm ? "text" : "password"}
                disabled={submitting}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={text(
                  "securityPage.fields.confirmPasswordPlaceholder",
                  pageText.fields.confirmPasswordPlaceholder
                )}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={confirmToggleAria}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showConfirm ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-2 flex justify-end">
              <Link
                 href={`/profile/forgot-password`}
                className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
              >
                {text(
                  "securityPage.forgotPasswordLink",
                  pageText.forgotPasswordLink
                )}
              </Link>
            </div>
          </div>

    
          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto sm:text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {text(
                      "securityPage.updatingButton",
                      pageText.updatingButton
                    )}
                  </span>
                </>
              ) : (
                <span>
                  {text(
                    "securityPage.updatePasswordButton",
                    pageText.updatePasswordButton
                  )}
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}