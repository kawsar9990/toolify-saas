"use client";

import React, { createContext, useCallback, useContext } from "react";
import Swal, { SweetAlertIcon, SweetAlertResult } from "sweetalert2";

export interface ShowAlertOptions {
  title: string;
  text?: string;
  icon?: SweetAlertIcon;
  confirmButtonText?: string;
  draggable?: boolean;
}

export interface ShowConfirmationOptions {
  title: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  icon?: "warning" | "question" | "info";
  confirmButtonColor?: string;
  cancelButtonColor?: string;
  draggable?: boolean;
}

interface SwalContextValue {
  showAlert: (options: ShowAlertOptions) => Promise<SweetAlertResult>;
  showSuccess: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showError: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showWarning: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showInfo: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showConfirmation: (options: ShowConfirmationOptions) => Promise<SweetAlertResult>;
}

const SwalContext = createContext<SwalContextValue | null>(null);

const CONFIRM_BTN =
  "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white " +
  "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 " +
  "hover:to-indigo-500 cursor-pointer transition-all";

const CANCEL_BTN =
  "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 " +
  "bg-slate-200 hover:bg-slate-300 dark:text-slate-200 dark:bg-slate-700 " +
  "dark:hover:bg-slate-600 cursor-pointer transition-all";

function getCustomClass(dark: boolean) {
  const popupTheme = dark
    ? "bg-[#131926] text-slate-100 border-slate-800"
    : "bg-white text-slate-900 border-slate-200";
  const textTheme = dark ? "text-slate-300" : "text-slate-600";

  return {
    container: "p-4 sm:p-6",
    popup: `w-full max-w-md rounded-2xl p-5 sm:p-7 border shadow-2xl ${popupTheme}`,
    title: "text-lg sm:text-xl font-bold pt-1",
    htmlContainer: `text-xs sm:text-sm leading-relaxed mt-2 ${textTheme}`,
    actions: "mt-5 flex items-center justify-center gap-2.5",
    confirmButton: CONFIRM_BTN,
    cancelButton: CANCEL_BTN,
  };
}

export function SwalProvider({ children }: { children: React.ReactNode }) {
  const isDarkMode = () =>
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");

  const showAlert = useCallback(
    ({
      title,
      text,
      icon = "info",
      confirmButtonText = "OK",
      draggable = true,
    }: ShowAlertOptions): Promise<SweetAlertResult> => {
      return Swal.fire({
        title,
        text,
        icon,
        draggable,
        confirmButtonText,
        buttonsStyling: false,
        customClass: getCustomClass(isDarkMode()),
      });
    },
    []
  );

  const showSuccess = useCallback(
    (title: string, text?: string, draggable = true) =>
      showAlert({ title, text, icon: "success", draggable }),
    [showAlert]
  );

  const showError = useCallback(
    (title: string, text?: string, draggable = true) =>
      showAlert({ title, text, icon: "error", draggable }),
    [showAlert]
  );

  const showWarning = useCallback(
    (title: string, text?: string, draggable = true) =>
      showAlert({ title, text, icon: "warning", draggable }),
    [showAlert]
  );

  const showInfo = useCallback(
    (title: string, text?: string, draggable = true) =>
      showAlert({ title, text, icon: "info", draggable }),
    [showAlert]
  );

  const showConfirmation = useCallback(
    ({
      title,
      text,
      icon = "warning",
      confirmButtonText = "Yes, Continue",
      cancelButtonText = "Cancel",
      confirmButtonColor,
      cancelButtonColor,
      draggable = true,
    }: ShowConfirmationOptions): Promise<SweetAlertResult> => {
      return Swal.fire({
        title,
        text,
        icon,
        draggable,
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText,
        reverseButtons: true,
        focusCancel: true,
        buttonsStyling: false,
        customClass: getCustomClass(isDarkMode()),
        didOpen: () => {
          const confirmBtn = Swal.getConfirmButton();
          const cancelBtn = Swal.getCancelButton();

          if (confirmBtn && confirmButtonColor) {
            confirmBtn.style.background = confirmButtonColor;
          }

          if (cancelBtn && cancelButtonColor) {
            cancelBtn.style.background = cancelButtonColor;
            cancelBtn.style.color = "#ffffff";
          }
        },
      });
    },
    []
  );

  const value = {
    showAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showConfirmation,
  };

  return <SwalContext.Provider value={value}>{children}</SwalContext.Provider>;
}

export function useSwal() {
  const ctx = useContext(SwalContext);
  if (!ctx) {
    throw new Error("useSwal must be used inside SwalProvider");
  }
  return ctx;
}