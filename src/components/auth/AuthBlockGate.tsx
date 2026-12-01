"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AuthBlockedScreen, {
  type AuthBlockState,
} from "@/app/(auth)/blockdeviceview/BlockedDeviceView";
import { getDeviceBlockState } from "@/app/actions/auth-block-state";
import { checkForgotBlockStatus } from "@/app/actions/forgot-auth";
import AuthFormSkeleton from "../skeleton/AuthFormSkeleton";

const GUARDED_ROUTES = new Set(["/login", "/signup", "/forgot-password"]);

export default function AuthBlockGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isGuardedRoute = GUARDED_ROUTES.has(pathname);

  const [block, setBlock] = useState<AuthBlockState | null>(null);
  const [checkedForPath, setCheckedForPath] = useState<string | null>(null);

  useEffect(() => {
    if (!isGuardedRoute) {
      return;
    }

    let active = true;

    async function loadBlockState() {
      try {
        const deviceBlock = await getDeviceBlockState();
        if (!active) return;

        if (deviceBlock) {
          setBlock(deviceBlock);
          setCheckedForPath(pathname);
          return;
        }

        if (pathname === "/forgot-password") {
          const forgotStatus = await checkForgotBlockStatus();
          if (!active) return;

          if (forgotStatus.blocked) {
            const nextBlock: AuthBlockState = {
              target: forgotStatus.target ?? "device",
              mode: forgotStatus.reason === "manual_admin" ? "permanent" : "temporary",
            };
            setBlock(nextBlock);
          } else {
            setBlock(null);
          }
        } else {
          setBlock(null);
        }
      } catch {
        if (active) setBlock(null);
      } finally {
        if (active) setCheckedForPath(pathname);
      }
    }

    void loadBlockState();

    const onBlocked = (e: Event) => {
      const customEvent = e as CustomEvent<AuthBlockState | null>;
      if (!active) return;
      setBlock(customEvent.detail ?? null);
      setCheckedForPath(pathname);
    };

    window.addEventListener("auth:blocked", onBlocked);

    return () => {
      active = false;
      window.removeEventListener("auth:blocked", onBlocked);
    };
  }, [pathname, isGuardedRoute]);

  if (!isGuardedRoute) {
    return <>{children}</>;
  }

  if (checkedForPath !== pathname) {
    return <AuthFormSkeleton />;
  }

  if (block) {
    return <AuthBlockedScreen block={block} />;
  }

  return <>{children}</>;
}