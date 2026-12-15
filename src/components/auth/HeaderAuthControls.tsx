"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Crown,
  LogIn,
  LogOut,
  Settings,
  User,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_HEADER_AUTH } from "@/data/profile/headerAuth.fallback";
import type { HeaderAuthControlsProps } from "@/types/profile/header-auth.types";

const NS = "headerauth";

type ExtendedHeaderAuthProps = HeaderAuthControlsProps & {
  onDropdownOpen?: () => void;
  forceClose?: boolean;
};

export default function HeaderAuthControls({
  slot,
  onNavigate,
  onDropdownOpen,
  forceClose,
}: ExtendedHeaderAuthProps) {
  const { text } = useAppTranslation(NS);
  const authText = FALLBACK_HEADER_AUTH.headerAuth;

  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [failedAvatarKey, setFailedAvatarKey] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!forceClose) return;

    const frameId = window.requestAnimationFrame(() => {
      setDropdownOpen(false);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [forceClose]);

  const toggleDropdown = () => {
    const next = !dropdownOpen;
    setDropdownOpen(next);
    if (next) {
      onDropdownOpen?.();
    }
  };

  const myAccountLabel = text("headerAuth.myAccount", authText.myAccount);
  const settingsLabel = text("headerAuth.settings", authText.settings);
  const membershipLabel = text("headerAuth.membership", authText.membership);
  const logoutLabel = text("headerAuth.logout", authText.logout);
  const loggingOutLabel = text("headerAuth.loggingOut", authText.loggingOut);
  const loginLabel = text("headerAuth.login", authText.login);
  const signupLabel = text("headerAuth.signup", authText.signup);
  const fallbackName = text(
    "headerAuth.profileFallbackName",
    authText.profileFallbackName
  );

  const avatarUrl =
    (typeof user?.user_metadata?.avatar_url === "string" &&
      user.user_metadata.avatar_url) ||
    (typeof user?.user_metadata?.picture === "string" &&
      user.user_metadata.picture) ||
    "";

  const avatarKey = `${user?.id ?? ""}:${avatarUrl}`;
  const imgError = failedAvatarKey === avatarKey;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setDropdownOpen(false);
    onNavigate?.();
    try {
      await logout("/");
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    fallbackName;

  const renderAvatar = (sizeClass: string, iconSize: number) => {
    if (avatarUrl && !imgError) {
      return (
        <img
          src={avatarUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={() => setFailedAvatarKey(avatarKey)}
          className={`${sizeClass} shrink-0 rounded-full object-cover ring-1 ring-indigo-300/60 dark:ring-indigo-400/40`}
        />
      );
    }

    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full bg-indigo-600/15 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-300`}
      >
        <User size={iconSize} />
      </span>
    );
  };

  const renderDropdownMenu = (positionClass: string) => {
    if (!dropdownOpen || !user) return null;

    return (
      <div
        className={`${positionClass} z-[70] w-60 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#131a2b] dark:shadow-black/50`}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
          {renderAvatar("h-9 w-9", 17)}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {user.email}
            </p>
          </div>
        </div>

        <div className="p-1.5 space-y-0.5">
          <Link
            href="/profile"
            onClick={() => {
              setDropdownOpen(false);
              onNavigate?.();
            }}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
          >
            <User size={16} className="shrink-0 text-indigo-500" />
            <span>{myAccountLabel}</span>
          </Link>

          <Link
            href="/profile/manage-account"
            onClick={() => {
              setDropdownOpen(false);
              onNavigate?.();
            }}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Settings size={16} className="shrink-0 text-slate-500 dark:text-slate-400" />
            <span>{settingsLabel}</span>
          </Link>

          <Link
            href="/membership"
            onClick={() => {
              setDropdownOpen(false);
              onNavigate?.();
            }}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-amber-50 hover:text-amber-700 dark:text-slate-200 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
          >
            <Crown size={16} className="shrink-0 text-amber-500" />
            <span>{membershipLabel}</span>
          </Link>
        </div>

        <div className="border-t border-slate-100 p-1.5 dark:border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={16} className="shrink-0" />
            <span>{loggingOut ? loggingOutLabel : logoutLabel}</span>
          </button>
        </div>
      </div>
    );
  };

  if (slot === "desktop") {
    if (loading) {
      return (
        <div className="h-10 w-32 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
      );
    }

    if (!user) {
      return (
        <>
          <Link
            href="/login"
            className="inline-flex h-9 w-24 shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-gray-300 px-3 text-xs font-semibold text-gray-800 transition-colors duration-200 hover:border-indigo-500 hover:text-indigo-600 dark:border-gray-600 dark:text-gray-100 dark:hover:border-indigo-400 dark:hover:text-indigo-400 xl:h-10 xl:w-28 xl:text-sm"
          >
            <span className="truncate">{loginLabel}</span>
          </Link>
          <Link
            href="/signup"
            className="inline-flex h-9 w-24 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-indigo-600 px-3 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 transition-colors duration-200 hover:bg-indigo-700 xl:h-10 xl:w-28 xl:text-sm"
          >
            <span className="truncate">{signupLabel}</span>
          </Link>
        </>
      );
    }

    return (
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setDropdownOpen((v) => !v)}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-indigo-200/90 bg-indigo-50/80 pl-1.5 pr-3.5 text-xs font-semibold text-indigo-800 shadow-xs transition-all hover:border-indigo-300 hover:bg-indigo-100/90 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25 xl:text-sm"
        >
          {renderAvatar("h-7 w-7", 15)}
          <span className="max-w-[130px] truncate">{displayName}</span>
          <ChevronDown
            size={15}
            className={`shrink-0 transition-transform duration-200 ${
              dropdownOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {renderDropdownMenu("absolute right-0 mt-2")}
      </div>
    );
  }

  if (slot === "mobile-top") {
    if (!user) {
      return (
        <Link
          href="/login"
          onClick={onNavigate}
          aria-label={myAccountLabel}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md transition active:scale-95"
        >
          <User size={18} />
        </Link>
      );
    }

    return (
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={toggleDropdown}
          aria-label={myAccountLabel}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-indigo-600 text-white shadow-md transition active:scale-95"
        >
          {avatarUrl && !imgError ? (
            <img
              src={avatarUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setFailedAvatarKey(avatarKey)}
              className="h-full w-full object-cover"
            />
          ) : (
            <User size={18} />
          )}
        </button>

        {renderDropdownMenu("absolute right-0 top-11")}
      </div>
    );
  }

  if (slot === "mobile-drawer") {
    if (loading || user) return null;

    return (
      <div className="grid w-full grid-cols-2 gap-3">
        <Link
          href="/login"
          onClick={onNavigate}
          className="flex h-11 w-full min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-gray-300 px-3 text-sm font-semibold text-gray-800 transition-colors dark:border-gray-600 dark:text-gray-100"
        >
          <LogIn size={16} className="shrink-0" />
          <span className="truncate">{loginLabel}</span>
        </Link>
        <Link
          href="/signup"
          onClick={onNavigate}
          className="flex h-11 w-full min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-indigo-600 px-3 text-sm font-semibold text-white transition-colors"
        >
          <UserPlus size={16} className="shrink-0" />
          <span className="truncate">{signupLabel}</span>
        </Link>
      </div>
    );
  }

  const href = user ? "/profile" : "/login";
  const Icon = user ? User : LogIn;
  const label = user ? myAccountLabel : loginLabel;
  const isActive = pathname === href;

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className={`flex h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
          isActive
            ? "text-indigo-600 dark:text-indigo-400"
            : "text-gray-500 dark:text-gray-400"
        }`}
      >
        <span
          className={`flex h-7 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
            isActive ? "bg-indigo-100 dark:bg-indigo-500/20" : ""
          }`}
        >
          {user && avatarUrl && !imgError ? (
            <img
              src={avatarUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setFailedAvatarKey(avatarKey)}
              className="h-6 w-6 rounded-full object-cover"
            />
          ) : (
            <Icon size={20} />
          )}
        </span>
        <span className="max-w-full truncate">{label}</span>
      </Link>
    </li>
  );
}