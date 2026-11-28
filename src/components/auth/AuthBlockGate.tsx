"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AuthBlockedScreen, { type AuthBlockState }  from "@/app/(auth)/blockdeviceview/BlockedDeviceView";
import { getDeviceBlockState } from "@/app/actions/auth-block-state";
import AuthFormSkeleton from "../skeleton/AuthFormSkeleton";

export default function AuthBlockGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [block, setBlock] = useState<AuthBlockState | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;

    getDeviceBlockState()
      .then((res) => {
        if (active && res) setBlock(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecked(true);
      });

    const onBlocked = (e: Event) => {
      setBlock((e as CustomEvent<AuthBlockState>).detail);
      setChecked(true);
    };
    window.addEventListener("auth:blocked", onBlocked);

    return () => {
      active = false;
      window.removeEventListener("auth:blocked", onBlocked);
    };
  }, []);

  if (pathname !== "/login" && pathname !== "/signup") return <>{children}</>;
  if (!checked) return <AuthFormSkeleton />;
  if (block) return <AuthBlockedScreen block={block} />;
  return <>{children}</>;
}