"use client";

import { useState } from "react";
import {
  ALWAYS_FREE_SLUGS,
  getToolAccessRule,
} from "@/config/tool-access.config";
import ToolAdModal from "./ToolAdModal";
import type { ToolEnterAdGuardProps } from "@/types/Popup/tool-ads";

export default function ToolEnterAdGuard({
  slug,
  isPro,
}: ToolEnterAdGuardProps) {
  const normalizedSlug = slug.trim().toLowerCase();
  const isAlwaysFree = (ALWAYS_FREE_SLUGS as readonly string[]).includes(
    normalizedSlug
  );
  const rule = getToolAccessRule(normalizedSlug);
  const shouldShowOnEnter = !isPro && !isAlwaysFree && !rule.adFreeForAll;
  const [dismissedSlug, setDismissedSlug] = useState<string | null>(null);

  const isOpen = shouldShowOnEnter && dismissedSlug !== normalizedSlug;

  if (!isOpen) {
    return null;
  }

  const handleDismiss = () => {
    setDismissedSlug(normalizedSlug);
  };

  return (
    <ToolAdModal
      key={normalizedSlug}
      open={isOpen}
      isPro={isPro}
      title={`Opening ${rule.title}`}
      subtitle="Skip ads anytime with Pro"
      actionLabel="Continue to Tool"
      countdownSeconds={5}
      onClose={handleDismiss}
      onComplete={handleDismiss}
    />
  );
}