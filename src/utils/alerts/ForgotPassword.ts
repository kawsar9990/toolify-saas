"use client";

import type { ShowAlertOptions } from "@/context/SwalContext";

export interface SwalDispatcher {
  showAlert: (options: ShowAlertOptions) => Promise<unknown>;
  showSuccess: (title: string, text?: string, draggable?: boolean) => Promise<unknown>;
  showError: (title: string, text?: string, draggable?: boolean) => Promise<unknown>;
  showWarning: (title: string, text?: string, draggable?: boolean) => Promise<unknown>;
  showInfo: (title: string, text?: string, draggable?: boolean) => Promise<unknown>;
}

export function createForgotAlertMiddleware(swal: SwalDispatcher) {
  return {
    notifyError: (title: string, text?: string) => swal.showError(title, text, true),
    notifyWarning: (title: string, text?: string) => swal.showWarning(title, text, true),
    notifyInfo: (title: string, text?: string) => swal.showInfo(title, text, true),
    notifySuccess: (title: string, text?: string) => swal.showSuccess(title, text, true),
    notifyByCode: async (code: string | undefined, message: string) => {
      if (code === "GOOGLE_ONLY") {
        await swal.showInfo("Google Sign-In Account", message, true);
        return;
      }
      if (code === "NOT_FOUND") {
        await swal.showError("Account Not Found", message, true);
        return;
      }
      await swal.showError("Verification Alert", message, true);
    },
  };
}