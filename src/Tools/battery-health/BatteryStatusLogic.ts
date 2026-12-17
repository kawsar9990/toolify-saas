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

interface BatteryManagerLike extends EventTarget {
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  level: number;
}

export interface BatterySnapshot {
  supported: boolean;
  levelPercent: number | null;
  charging: boolean | null;
  chargingTimeText: string;
  dischargingTimeText: string;
  statusNote: string;
}

export interface UseBatteryStatusOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "Not available";
  }
  const mins = Math.round(seconds / 60);
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours <= 0) return `${remMins}m`;
  return `${hours}h ${remMins}m`;
}

export function useBatteryStatus(
  optionsOrBackHref: UseBatteryStatusOptions | string = "/categories/device-tools"
) {
  const normalized = useMemo<UseBatteryStatusOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/device-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/device-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [battery, setBattery] = useState<BatterySnapshot>({
    supported: false,
    levelPercent: null,
    charging: null,
    chargingTimeText: "Not available",
    dischargingTimeText: "Not available",
    statusNote: "Checking battery status...",
  });
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const readBatteryFromManager = useCallback((mgr: BatteryManagerLike) => {
    const pct = Math.max(0, Math.min(100, Math.round(mgr.level * 100)));
    setBattery({
      supported: true,
      levelPercent: pct,
      charging: Boolean(mgr.charging),
      chargingTimeText: formatDurationSeconds(mgr.chargingTime),
      dischargingTimeText: formatDurationSeconds(mgr.dischargingTime),
      statusNote: mgr.charging
        ? "Power adapter connected"
        : "Running on battery power",
    });
  }, []);

  const refreshBattery = useCallback(async () => {
    if (typeof navigator === "undefined") return;
    const navWithBattery = navigator as Navigator & {
      getBattery?: () => Promise<BatteryManagerLike>;
    };

    if (typeof navWithBattery.getBattery !== "function") {
      setBattery({
        supported: false,
        levelPercent: null,
        charging: null,
        chargingTimeText: "Not available",
        dischargingTimeText: "Not available",
        statusNote:
          "This browser does not expose the Battery Status API.",
      });
      return;
    }

    try {
      const mgr = await navWithBattery.getBattery();
      readBatteryFromManager(mgr);
    } catch {
      setBattery((prev) => ({
        ...prev,
        supported: false,
        statusNote: "Unable to read battery status in this browser.",
      }));
    }
  }, [readBatteryFromManager]);

  useEffect(() => {
    if (!mounted || typeof navigator === "undefined") return;

    const navWithBattery = navigator as Navigator & {
      getBattery?: () => Promise<BatteryManagerLike>;
    };

    if (typeof navWithBattery.getBattery !== "function") {
      queueMicrotask(() => {
        setBattery({
          supported: false,
          levelPercent: null,
          charging: null,
          chargingTimeText: "Not available",
          dischargingTimeText: "Not available",
          statusNote:
            "This browser does not expose the Battery Status API.",
        });
      });
      return;
    }

    let activeManager: BatteryManagerLike | null = null;
    const onChange = () => {
      if (activeManager) {
        readBatteryFromManager(activeManager);
      }
    };

    navWithBattery
      .getBattery()
      .then((mgr) => {
        activeManager = mgr;
        readBatteryFromManager(mgr);
        mgr.addEventListener("levelchange", onChange);
        mgr.addEventListener("chargingchange", onChange);
        mgr.addEventListener("chargingtimechange", onChange);
        mgr.addEventListener("dischargingtimechange", onChange);
      })
      .catch(() => {
        setBattery({
          supported: false,
          levelPercent: null,
          charging: null,
          chargingTimeText: "Not available",
          dischargingTimeText: "Not available",
          statusNote: "Unable to read battery status in this browser.",
        });
      });

    return () => {
      if (activeManager) {
        activeManager.removeEventListener("levelchange", onChange);
        activeManager.removeEventListener("chargingchange", onChange);
        activeManager.removeEventListener("chargingtimechange", onChange);
        activeManager.removeEventListener("dischargingtimechange", onChange);
      }
    };
  }, [mounted, readBatteryFromManager]);

  const handleCopySummary = useCallback(async () => {
    if (!battery.supported || battery.levelPercent === null) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const lines = [
      `Battery Level: ${battery.levelPercent}%`,
      `Charging: ${battery.charging ? "Yes" : "No"}`,
      `Est. Charge Time: ${battery.chargingTimeText}`,
      `Est. Remaining Time: ${battery.dischargingTimeText}`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [battery, isPro, openUpgradePrompt]);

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
    battery,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    refreshBattery,
    handleCopySummary,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}