"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ProfileForgotBlockedScreen from "@/app/profile/forgot-password/ProfileForgotBlockedScreen";
import type { AuthBlockState } from "@/types/auth/auth-blocked.types";
import { getDeviceBlockState } from "@/app/actions/auth-block-state";
import { checkForgotBlockStatus } from "@/app/actions/forgot-auth";
import ForgotPasswordSkeleton from "@/components/skeleton/ForgotPasswordSkeleton";

type ProfileBlockWithMeta = AuthBlockState & {
  blockedUntil?: string | null;
};

export default function ProfileForgotBlockGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isProfileForgotRoute =
    pathname === "/profile/forgot-password" ||
    pathname.startsWith("/profile/forgot-password/");

  const [block, setBlock] = useState<ProfileBlockWithMeta | null>(null);
  const [checkedForPath, setCheckedForPath] = useState<string | null>(null);

  const loadBlockState = useCallback(async () => {
    if (!isProfileForgotRoute) return;

    try {
      const deviceBlock = await getDeviceBlockState();
      if (deviceBlock) {
        setBlock(deviceBlock);
        setCheckedForPath(pathname);
        return;
      }

      const forgotStatus = await checkForgotBlockStatus();
      if (forgotStatus.blocked) {
        setBlock({
          target: forgotStatus.target ?? "device",
          mode:
            forgotStatus.reason === "manual_admin" ? "permanent" : "temporary",
          blockedUntil: forgotStatus.blockedUntil ?? null,
        });
      } else {
        setBlock(null);
      }
    } catch {
      setBlock(null);
    } finally {
      setCheckedForPath(pathname);
    }
  }, [isProfileForgotRoute, pathname]);

  useEffect(() => {
    if (!isProfileForgotRoute) {
      return;
    }

    let active = true;

    (async () => {
      await loadBlockState();
      if (!active) return;
    })();

    const onBlocked = (e: Event) => {
      const customEvent = e as CustomEvent<ProfileBlockWithMeta | null>;
      if (!active) return;
      setBlock(customEvent.detail ?? null);
      setCheckedForPath(pathname);
    };

    window.addEventListener("auth:blocked", onBlocked);
    return () => {
      active = false;
      window.removeEventListener("auth:blocked", onBlocked);
    };
  }, [isProfileForgotRoute, loadBlockState, pathname]);

  if (!isProfileForgotRoute) {
    return <>{children}</>;
  }

  if (checkedForPath !== pathname) {
    return <ForgotPasswordSkeleton />;
  }

  if (block) {
    return (
      <ProfileForgotBlockedScreen
        block={block}
        backHref="/profile"
        onResetFlow={() => {
          setCheckedForPath(null);
          void loadBlockState();
        }}
      />
    );
  }

  return <>{children}</>;
}