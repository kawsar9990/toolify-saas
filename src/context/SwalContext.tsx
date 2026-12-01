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

interface SwalContextValue {
  showAlert: (options: ShowAlertOptions) => Promise<SweetAlertResult>;
  showSuccess: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showError: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showWarning: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
  showInfo: (title: string, text?: string, draggable?: boolean) => Promise<SweetAlertResult>;
}

const SwalContext = createContext<SwalContextValue | null>(null);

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
    }: ShowAlertOptions) => {
      const dark = isDarkMode();

      return Swal.fire({
        title,
        text,
        icon,
        draggable,
        confirmButtonText,
        buttonsStyling: false,
        customClass: {
          container: "p-4 sm:p-6",
          popup: `w-full max-w-md rounded-2xl p-5 sm:p-7 border shadow-2xl ${
            dark
              ? "bg-[#131926] text-slate-100 border-slate-800"
              : "bg-white text-slate-900 border-slate-200"
          }`,
          title: "text-lg sm:text-xl font-bold pt-1",
          htmlContainer: `text-xs sm:text-sm leading-relaxed mt-2 ${
            dark ? "text-slate-300" : "text-slate-600"
          }`,
          actions: "mt-5 flex items-center justify-center gap-2.5",
          confirmButton:
            "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 cursor-pointer transition-all",
        },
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

  return (
    <SwalContext.Provider
      value={{ showAlert, showSuccess, showError, showWarning, showInfo }}
    >
      {children}
    </SwalContext.Provider>
  );
}

export function useSwal() {
  const ctx = useContext(SwalContext);
  if (!ctx) {
    throw new Error("useSwal must be used inside SwalProvider");
  }
  return ctx;
}