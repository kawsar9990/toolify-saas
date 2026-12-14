"use client";

import { I18nextProvider } from "react-i18next";
import { ThemeProvider } from "next-themes";
import { ToastProvider } from "@/lib/notify";
import { AuthProvider } from "@/context/AuthContext";
import { SwalProvider } from "@/context/SwalContext";
import CookieConsent from "@/components/Popup/CookieConsent";
import { PwaRegister } from "@/components/PWA/PwaRegister";
import ThemeColorSync from "@/components/layout/ThemeColorSync";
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
          <SwalProvider>
          <PwaRegister />
          <CookieConsent privacyUrl="/privacy-policy"/>
          <ThemeColorSync />
          {children}
          <ToastProvider />
          </SwalProvider> 
        </AuthProvider>
        </ThemeProvider>
      </I18nextProvider>
  );
}