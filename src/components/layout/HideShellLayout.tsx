"use client";

import { useEffect } from "react";
import { useLayout } from "@/context/LayoutContext";

export default function HideShellLayout() {
  const { setHideLayout } = useLayout();

  useEffect(() => {
    setHideLayout(true);

    return () => {
      setHideLayout(false);
    };
  }, [setHideLayout]);

  return null;
}