"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Mail,
  Phone,
  Globe,
  VenusAndMars,
  PencilLine,
  Crown,
} from "lucide-react";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import {
  fetchProfileInfoAction,
  type RealProfileData,
} from "@/app/actions/profile";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_PROFILE_VIEW } from "@/data/profile/profileView.fallback";

const NS = "profileView";

const DEFAULT_PROFILE: RealProfileData = {
  fullName: "None",
  email: "None",
  phone: "None",
  nationality: "None",
  gender: "None",
  avatarUrl: null,
  planTier: "free",
  planCycle: null,
  proExpiresAt: null,
};

export default function ProfilePage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_PROFILE_VIEW.profilePage;

  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] =
    useState<RealProfileData>(DEFAULT_PROFILE);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const res = await fetchProfileInfoAction();
      if (mounted) {
        setProfileData(res.data);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleGoEdit = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsNavigating(true);
    setTimeout(() => {
      router.push("/profile/profile-edit");
    }, 180);
  };

  const loadingLabel = text("profilePage.loadingText", pageText.loadingText);
  const noneLabel = text("profilePage.noneFallback", pageText.noneFallback);

  const formatFieldValue = (val: string | null | undefined) => {
    if (loading) return loadingLabel;
    if (!val || val === "None") return noneLabel;
    return val;
  };

  const avatarLetter =
    profileData.fullName && profileData.fullName !== "None"
      ? profileData.fullName.charAt(0).toUpperCase()
      : profileData.email && profileData.email !== "None"
        ? profileData.email.charAt(0).toUpperCase()
        : "N";

  const isPro = profileData.planTier === "pro";

  return (
    <div className="space-y-5">
      {isNavigating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-xs dark:bg-slate-950/80">
          <ToolLoader
            fullScreen={false}
            size="sm"
            label={text(
              "profilePage.openingEditLabel",
              pageText.openingEditLabel
            )}
          />
        </div>
      )}

     
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4 min-w-0">
          {profileData.avatarUrl ? (
            <img
              src={profileData.avatarUrl}
              alt={profileData.fullName}
              className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover dark:border-slate-700 sm:h-20 sm:w-20"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-xl font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 sm:h-20 sm:w-20 sm:text-2xl">
              {avatarLetter}
            </div>
          )}
          
                    
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
                {formatFieldValue(profileData.fullName)}
              </h2>
                  
              {!loading &&
                (isPro ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                    <Crown className="h-3 w-3" />
                    PRO
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    FREE
                  </span>
                ))}
            </div>
              
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {formatFieldValue(profileData.email)}
            </p>
          </div>

        </div>

        <Link
          href="/profile/edit-profile"
          onClick={handleGoEdit}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 sm:w-auto"
        >
          <PencilLine className="h-4 w-4" />
          <span>
            {text("profilePage.editProfileButton", pageText.editProfileButton)}
          </span>
        </Link>
      </div>

      
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {text("profilePage.sectionTitle", pageText.sectionTitle)}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {text("profilePage.sectionSubtitle", pageText.sectionSubtitle)}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <UserRound className="h-3.5 w-3.5" />
              <span>
                {text("profilePage.fields.fullName", pageText.fields.fullName)}
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {formatFieldValue(profileData.fullName)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5" />
              <span>
                {text("profilePage.fields.email", pageText.fields.email)}
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {formatFieldValue(profileData.email)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Phone className="h-3.5 w-3.5" />
              <span>
                {text("profilePage.fields.phone", pageText.fields.phone)}
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {formatFieldValue(profileData.phone)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Globe className="h-3.5 w-3.5" />
              <span>
                {text(
                  "profilePage.fields.nationality",
                  pageText.fields.nationality
                )}
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {formatFieldValue(profileData.nationality)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60 sm:col-span-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <VenusAndMars className="h-3.5 w-3.5" />
              <span>
                {text("profilePage.fields.gender", pageText.fields.gender)}
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {formatFieldValue(profileData.gender)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}