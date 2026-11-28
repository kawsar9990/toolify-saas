"use client";

import { useEffect, useState } from "react";
import AuthBlockedScreen, { type AuthBlockState } from "./BlockedDeviceView";
import { getInitialAuthBlockState } from "@/app/actions/auth-guard";

export default function Page({
  initialBlock = null,
  userId,
}: {
  initialBlock?: AuthBlockState | null;
  userId?: string;
}) {
  const [activeBlock, setActiveBlock] = useState<AuthBlockState | null>(
    initialBlock
  );

  useEffect(() => {
    let active = true;

    getInitialAuthBlockState(userId)
      .then((res) => {
        if (active && res) {
          setActiveBlock(res);
        }
      })
      .catch(() => {});

    const onBlocked = (e: Event) => {
      const customEvent = e as CustomEvent<AuthBlockState>;
      if (customEvent.detail?.target && customEvent.detail?.mode) {
        setActiveBlock(customEvent.detail);
      }
    };

    window.addEventListener("auth:blocked", onBlocked);
    return () => {
      active = false;
      window.removeEventListener("auth:blocked", onBlocked);
    };
  }, [userId]);

  if (!activeBlock) {
    return null;
  }

  return(
    <div data-hide-shell="true">
      <AuthBlockedScreen block={activeBlock} />
    </div>
  );
}