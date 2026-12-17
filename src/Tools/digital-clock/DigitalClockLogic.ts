"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type TimeZonePresetId = "local" | "dhaka" | "london" | "ny" | "tokyo";

export interface TimeZonePreset {
  id: TimeZonePresetId;
  label: string;
  timeZone?: string;
  proOnly?: boolean;
}

export const TIMEZONE_PRESETS: TimeZonePreset[] = [
  { id: "local", label: "Local" },
  { id: "dhaka", label: "Dhaka (GMT+6)", timeZone: "Asia/Dhaka", proOnly: true },
  { id: "london", label: "London", timeZone: "Europe/London", proOnly: true },
  { id: "ny", label: "New York", timeZone: "America/New_York", proOnly: true },
  { id: "tokyo", label: "Tokyo", timeZone: "Asia/Tokyo", proOnly: true },
];

export interface UseDigitalClockOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function formatClockParts(
  date: Date,
  options: {
    use24Hour: boolean;
    showSeconds: boolean;
    timeZone?: string;
  }
): {
  timeString: string;
  period: string;
  dateString: string;
  zoneLabel: string;
} {
  const { use24Hour, showSeconds, timeZone } = options;

  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    ...(showSeconds ? { second: "2-digit" } : {}),
    hour12: !use24Hour,
    ...(timeZone ? { timeZone } : {}),
  });

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(timeZone ? { timeZone } : {}),
  });

  const parts = timeFormatter.formatToParts(date);
  const dayPeriodPart = parts.find((p) => p.type === "dayPeriod")?.value ?? "";
  const timeOnly = parts
    .filter((p) => p.type !== "dayPeriod")
    .map((p) => p.value)
    .join("")
    .trim();

  const resolvedZone =
    timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

  return {
    timeString: timeOnly,
    period: use24Hour ? "24H" : dayPeriodPart,
    dateString: dateFormatter.format(date),
    zoneLabel: resolvedZone,
  };
}

export function useDigitalClock(
  optionsOrBackHref:
    | UseDigitalClockOptions
    | string = "/category/device-tools"
) {
  const normalized = useMemo<UseDigitalClockOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/device-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/device-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [now, setNow] = useState<Date>(() => new Date());
  const [use24Hour, setUse24Hour] = useState<boolean>(false);
  const [showSeconds, setShowSeconds] = useState<boolean>(true);
  const [zoneId, setZoneId] = useState<TimeZonePresetId>("local");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  useEffect(() => {
    if (!mounted) return;
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 500);
    return () => window.clearInterval(intervalId);
  }, [mounted]);

  const effectiveUse24Hour = isPro ? use24Hour : false;
  const effectiveShowSeconds = isPro ? showSeconds : true;
  const effectiveZoneId: TimeZonePresetId = useMemo(() => {
    const preset = TIMEZONE_PRESETS.find((z) => z.id === zoneId);
    if (!isPro && preset?.proOnly) return "local";
    return zoneId;
  }, [zoneId, isPro]);

  const activePreset = useMemo(
    () =>
      TIMEZONE_PRESETS.find((z) => z.id === effectiveZoneId) ??
      TIMEZONE_PRESETS[0],
    [effectiveZoneId]
  );

  const clockDisplay = useMemo(
    () =>
      formatClockParts(now, {
        use24Hour: effectiveUse24Hour,
        showSeconds: effectiveShowSeconds,
        timeZone: activePreset.timeZone,
      }),
    [now, effectiveUse24Hour, effectiveShowSeconds, activePreset.timeZone]
  );

  const handleToggle24Hour = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setUse24Hour((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleToggleSeconds = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setShowSeconds((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleSelectZone = useCallback(
    (nextZone: TimeZonePresetId) => {
      const preset = TIMEZONE_PRESETS.find((z) => z.id === nextZone);
      if (!isPro && preset?.proOnly) {
        openUpgradePrompt();
        return;
      }
      setZoneId(nextZone);
    },
    [isPro, openUpgradePrompt]
  );

  const handleCopyTime = useCallback(async () => {
    const fullText = effectiveUse24Hour
      ? `${clockDisplay.timeString} — ${clockDisplay.dateString}`
      : `${clockDisplay.timeString} ${clockDisplay.period} — ${clockDisplay.dateString}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [effectiveUse24Hour, clockDisplay]);

  const handleReset = useCallback(() => {
    setUse24Hour(false);
    setShowSeconds(true);
    setZoneId("local");
    setCopied(false);
    setNow(new Date());
  }, []);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    timeString: clockDisplay.timeString,
    period: clockDisplay.period,
    dateString: clockDisplay.dateString,
    zoneLabel: clockDisplay.zoneLabel,
    zoneId: effectiveZoneId,
    use24Hour: effectiveUse24Hour,
    showSeconds: effectiveShowSeconds,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleToggle24Hour,
    handleToggleSeconds,
    handleSelectZone,
    handleCopyTime,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}