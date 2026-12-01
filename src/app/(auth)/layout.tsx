"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Zap } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_AUTH } from "@/data/auth/auth.fallback";
import AuthBlockGate from "@/components/auth/AuthBlockGate";
import { notFound } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";


const NS = "auth";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { text } = useAppTranslation(NS);
  const { user, loading } = useAuth();

  if (!loading && user) {
    notFound();
  }

  if (loading) {
    return <ToolLoader label="Checking session..." size="md" fullScreen />;
  }

  return (
    <div data-hide-shell="true" className="min-h-screen w-full bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#0B0F19] dark:text-slate-100">
      <div className="min-h-screen lg:grid lg:grid-cols-2">
        <aside className="relative hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:min-h-screen lg:flex-col lg:justify-between lg:overflow-hidden lg:p-12 xl:p-16 2xl:p-20 bg-[#0F1322] text-white border-r border-white/10">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-violet-600/30 blur-[120px]" />

            <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-indigo-500/20 blur-[110px]" />

            <div className="absolute -bottom-32 -right-24 w-[480px] h-[480px] rounded-full bg-emerald-500/25 blur-[120px]" />

            <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-2xl" />
          </div>

          <div className="relative z-10">
            <Link
              href="/"
              className="inline-flex items-center w-fit shrink-0"
            >
              <Image
                src="/logo/Header.png"
                alt={text("logoAlt", FALLBACK_AUTH.logoAlt)}
                width={220}
                height={60}
                className="h-11 xl:h-12 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          <div className="relative z-10 w-full max-w-lg space-y-3.5">
            <h1 className="text-3xl xl:text-4xl 2xl:text-5xl font-extrabold leading-[1.15] tracking-tight text-white">
              {text("headline", FALLBACK_AUTH.headline)}
            </h1>

            <p className="text-sm xl:text-base 2xl:text-lg text-slate-300 leading-relaxed">
              {text("description", FALLBACK_AUTH.description)}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-300/90">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>
                {text(
                  "features.encryptedSession",
                  FALLBACK_AUTH.features.encryptedSession
                )}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-400" />
              <span>
                {text(
                  "features.instantCloudSync",
                  FALLBACK_AUTH.features.instantCloudSync
                )}
              </span>
            </div>
          </div>
        </aside>

        <main className="flex min-h-screen min-w-0 flex-col justify-center px-5 py-10 sm:px-10 md:px-16 lg:px-10 xl:px-14 2xl:px-20">
          <div className="w-full max-w-[800px] mx-auto">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center w-fit shrink-0"
              >
                <Image
                  src="/logo/Header.png"
                  alt={text("logoAlt", FALLBACK_AUTH.logoAlt)}
                  width={180}
                  height={48}
                  className="h-8 sm:h-9 md:h-10 w-auto object-contain"
                  priority
                />
              </Link>
            </div>

            <AuthBlockGate>{children}</AuthBlockGate>
          </div>
        </main>
      </div>
    </div>
  );
}