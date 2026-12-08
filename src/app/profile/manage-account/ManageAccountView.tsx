"use client";

import { useState } from "react";
import {
  UserX,
  Trash2,
  ShieldAlert,
  Clock,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useSwal } from "@/context/SwalContext";
import { useAuth } from "@/context/AuthContext";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import {
  deactivateAccountAction,
  permanentlyDeleteAccountAction,
} from "@/app/actions/manage-account";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_MANAGE_ACCOUNT } from "@/data/profile/manageAccount.fallback";

const NS = "manageAccountView";

function clearClientAuthStorage() {
  try {
    Object.keys(window.localStorage).forEach((key) => {
      if (key.startsWith("sb-") || key.startsWith("toolify_remember")) {
        window.localStorage.removeItem(key);
      }
    });
    window.sessionStorage.clear();
  } catch {
  }
  document.cookie = "toolify_remember_me=; path=/; max-age=0";
}

function withTimeout(promise: Promise<unknown>, ms: number) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(resolve, ms)),
  ]);
}


export default function ManageAccountView() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_MANAGE_ACCOUNT.manageAccountView;
  const swal = useSwal();
  const auth = useAuth() as {
    user?: { email?: string | null } | null;
    signOut?: () => Promise<void> | void;
    logout?: () => Promise<void> | void;
  };

  const [deactivating, setDeactivating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [redirectLoading, setRedirectLoading] = useState(false);

  const performLogout = async () => {
    try {
      if (typeof auth.logout === "function") {
        await auth.logout();
      } else if (typeof auth.signOut === "function") {
        await auth.signOut();
      }
    } catch {
    }
  };

  const handleDeactivateClick = async () => {
    if (deactivating || deleting) return;

    const confirmRes = await swal.showConfirmation({
      icon: "warning",
      title: text(
        "manageAccountView.alerts.deactivateConfirm.title",
        pageText.alerts.deactivateConfirm.title
      ),
      text: text(
        "manageAccountView.alerts.deactivateConfirm.text",
        pageText.alerts.deactivateConfirm.text
      ),
      confirmButtonText: text(
        "manageAccountView.alerts.deactivateConfirm.confirmButtonText",
        pageText.alerts.deactivateConfirm.confirmButtonText
      ),
      cancelButtonText: text(
        "manageAccountView.alerts.deactivateConfirm.cancelButtonText",
        pageText.alerts.deactivateConfirm.cancelButtonText
      ),
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#64748b",
    });

    if (!confirmRes.isConfirmed) return;

    setDeactivating(true);
    try {
      const res = await deactivateAccountAction();
      if (!res.ok) {
        await swal.showError(
          text(
            "manageAccountView.alerts.deactivateFailedTitle",
            pageText.alerts.deactivateFailedTitle
          ),
          res.error ||
            text(
              "manageAccountView.alerts.deactivateFailedDefaultText",
              pageText.alerts.deactivateFailedDefaultText
            )
        );
        return;
      }

      await swal.showSuccess(
        text(
          "manageAccountView.alerts.deactivateSuccessTitle",
          pageText.alerts.deactivateSuccessTitle
        ),
        text(
          "manageAccountView.alerts.deactivateSuccessText",
          pageText.alerts.deactivateSuccessText
        )
      );

       setRedirectLoading(true);
       await withTimeout(Promise.resolve(performLogout()), 2000);
       clearClientAuthStorage();
       window.location.replace("/");
    } finally {
      setDeactivating(false);
    }
  };

  const handleDeleteClick = async () => {
    if (deactivating || deleting) return;

    const confirmRes = await swal.showConfirmation({
      icon: "warning",
      title: text(
        "manageAccountView.alerts.deleteConfirm.title",
        pageText.alerts.deleteConfirm.title
      ),
      text: text(
        "manageAccountView.alerts.deleteConfirm.text",
        pageText.alerts.deleteConfirm.text
      ),
      confirmButtonText: text(
        "manageAccountView.alerts.deleteConfirm.confirmButtonText",
        pageText.alerts.deleteConfirm.confirmButtonText
      ),
      cancelButtonText: text(
        "manageAccountView.alerts.deleteConfirm.cancelButtonText",
        pageText.alerts.deleteConfirm.cancelButtonText
      ),
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#64748b",
    });

    if (!confirmRes.isConfirmed) return;

    setDeleting(true);
    try {
      const res = await permanentlyDeleteAccountAction();
      if (!res.ok) {
        await swal.showError(
          text(
            "manageAccountView.alerts.deleteFailedTitle",
            pageText.alerts.deleteFailedTitle
          ),
          res.error ||
            text(
              "manageAccountView.alerts.deleteFailedDefaultText",
              pageText.alerts.deleteFailedDefaultText
            )
        );
        return;
      }

      await swal.showSuccess(
        text(
          "manageAccountView.alerts.deleteSuccessTitle",
          pageText.alerts.deleteSuccessTitle
        ),
        text(
          "manageAccountView.alerts.deleteSuccessText",
          pageText.alerts.deleteSuccessText
        )
      );

      setRedirectLoading(true);
      await withTimeout(Promise.resolve(performLogout()), 2000);
      clearClientAuthStorage();
      window.location.replace("/");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {redirectLoading && (
        <ToolLoader
          fullScreen
          lockScroll
          size="sm"
          label={text(
            "manageAccountView.redirectLoadingLabel",
            pageText.redirectLoadingLabel
          )}
        />
      )}


      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
              {text("manageAccountView.headerTitle", pageText.headerTitle)}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {text(
                "manageAccountView.headerSubtitle",
                pageText.headerSubtitle
              )}
              {auth.user?.email ? ` (${auth.user.email})` : ""}.
            </p>
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
       
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-5 shadow-xs dark:border-amber-500/20 dark:bg-slate-900 sm:p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <UserX className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {text(
                    "manageAccountView.deactivateCard.title",
                    pageText.deactivateCard.title
                  )}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {text(
                    "manageAccountView.deactivateCard.subtitle",
                    pageText.deactivateCard.subtitle
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-amber-200/60 bg-amber-50/60 p-3.5 text-xs text-slate-700 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-slate-300">
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  {text(
                    "manageAccountView.deactivateCard.bullet1BeforeDays",
                    pageText.deactivateCard.bullet1BeforeDays
                  )}
                  <strong>
                    {text(
                      "manageAccountView.deactivateCard.bullet1Days",
                      pageText.deactivateCard.bullet1Days
                    )}
                  </strong>
                  {text(
                    "manageAccountView.deactivateCard.bullet1AfterDays",
                    pageText.deactivateCard.bullet1AfterDays
                  )}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  {text(
                    "manageAccountView.deactivateCard.bullet2BeforeDays",
                    pageText.deactivateCard.bullet2BeforeDays
                  )}
                  <strong>
                    {text(
                      "manageAccountView.deactivateCard.bullet2Days",
                      pageText.deactivateCard.bullet2Days
                    )}
                  </strong>
                  {text(
                    "manageAccountView.deactivateCard.bullet2Middle",
                    pageText.deactivateCard.bullet2Middle
                  )}
                  <strong>
                    {text(
                      "manageAccountView.deactivateCard.bullet2BoldEnd",
                      pageText.deactivateCard.bullet2BoldEnd
                    )}
                  </strong>
                  {text(
                    "manageAccountView.deactivateCard.bullet2After",
                    pageText.deactivateCard.bullet2After
                  )}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={deactivating || deleting}
              onClick={() => void handleDeactivateClick()}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {deactivating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {text(
                      "manageAccountView.deactivateCard.buttonLoading",
                      pageText.deactivateCard.buttonLoading
                    )}
                  </span>
                </>
              ) : (
                <>
                  <UserX className="h-4 w-4" />
                  <span>
                    {text(
                      "manageAccountView.deactivateCard.buttonIdle",
                      pageText.deactivateCard.buttonIdle
                    )}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        
        <div className="flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs dark:border-rose-500/20 dark:bg-slate-900 sm:p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {text(
                    "manageAccountView.deleteCard.title",
                    pageText.deleteCard.title
                  )}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {text(
                    "manageAccountView.deleteCard.subtitle",
                    pageText.deleteCard.subtitle
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-rose-200/60 bg-rose-50/60 p-3.5 text-xs text-slate-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-slate-300">
              <p className="flex items-start gap-2">
                <Trash2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>
                  {text(
                    "manageAccountView.deleteCard.bullet1BeforeBold",
                    pageText.deleteCard.bullet1BeforeBold
                  )}
                  <strong>
                    {text(
                      "manageAccountView.deleteCard.bullet1Bold",
                      pageText.deleteCard.bullet1Bold
                    )}
                  </strong>
                  {text(
                    "manageAccountView.deleteCard.bullet1AfterBold",
                    pageText.deleteCard.bullet1AfterBold
                  )}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>
                  {text(
                    "manageAccountView.deleteCard.bullet2BeforeBold",
                    pageText.deleteCard.bullet2BeforeBold
                  )}
                  <strong>
                    {text(
                      "manageAccountView.deleteCard.bullet2Bold",
                      pageText.deleteCard.bullet2Bold
                    )}
                  </strong>
                  {text(
                    "manageAccountView.deleteCard.bullet2AfterBold",
                    pageText.deleteCard.bullet2AfterBold
                  )}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={deactivating || deleting}
              onClick={() => void handleDeleteClick()}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {text(
                      "manageAccountView.deleteCard.buttonLoading",
                      pageText.deleteCard.buttonLoading
                    )}
                  </span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>
                    {text(
                      "manageAccountView.deleteCard.buttonIdle",
                      pageText.deleteCard.buttonIdle
                    )}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}