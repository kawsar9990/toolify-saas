"use client";

import { useEffect, useState } from "react";
import {
  toast,
  ToastContainer,
  type ToastOptions,
  type ToastPromiseParams,
} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DEFAULT_TOAST_OPTIONS: ToastOptions = {
  position: "top-right",
  autoClose: 3500,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "colored",
};

export const notify = {
  success: (message: string, options?: ToastOptions) =>
    toast.success(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  error: (message: string, options?: ToastOptions) =>
    toast.error(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  info: (message: string, options?: ToastOptions) =>
    toast.info(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  warning: (message: string, options?: ToastOptions) =>
    toast.warning(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  loading: (message: string, options?: ToastOptions) =>
    toast.loading(message, {
      ...DEFAULT_TOAST_OPTIONS,
      autoClose: false,
      ...options,
    }),

  uploading: <T,>(
    promise: Promise<T> | (() => Promise<T>),
    messages?: {
      pending?: string;
      success?: string;
      error?: string;
    },
    options?: ToastOptions<T>
  ) =>
    toast.promise<T>(
      promise,
      {
        pending: messages?.pending || "Uploading...",
        success: messages?.success || "Uploaded successfully!",
        error: messages?.error || "Upload failed. Please try again.",
      } as ToastPromiseParams<T>,
      { ...DEFAULT_TOAST_OPTIONS, ...options } as ToastOptions<T>
    ),

  update: toast.update,
  dismiss: toast.dismiss,
};

export function ToastProvider() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 640);
    };

    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  return (
    <ToastContainer
        position={isMobile ? "top-center" : "top-right"}
        theme="colored"
        autoClose={3500}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        limit={4}
        className="!p-3 sm:!p-0 !z-[9999]"
      />
  );
}