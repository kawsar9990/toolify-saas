"use client";

import { I18nextProvider } from "react-i18next";
import { ThemeProvider } from "next-themes";
import { ToastProvider } from "@/lib/notify";
import { AuthProvider } from "@/context/AuthContext";
import i18n from "@/lib/i18n";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
      <I18nextProvider i18n={i18n}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
          {children}
          <ToastProvider />
        </AuthProvider>
        </ThemeProvider>
      </I18nextProvider>
  );
}