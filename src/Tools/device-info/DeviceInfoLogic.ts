"use client";

import  {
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

export type DeviceInfoSectionKey =
  | "device"
  | "ram"
  | "storage"
  | "cpu"
  | "temperature"
  | "os";

export interface SectionRowItem {
  label: string;
  value: string;
  proOnly?: boolean;
}

export interface DeviceInfoReport {
  device: SectionRowItem[];
  ram: SectionRowItem[];
  storage: SectionRowItem[];
  cpu: SectionRowItem[];
  temperature: SectionRowItem[];
  os: SectionRowItem[];
  lastUpdated: string;
}

export interface UseDeviceInfoOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

interface NavigatorExtended extends Navigator {
  deviceMemory?: number;
  userAgentData?: {
    platform?: string;
    mobile?: boolean;
    brands?: { brand: string; version: string }[];
    getHighEntropyValues?: (
      hints: string[]
    ) => Promise<{ model?: string; platformVersion?: string; architecture?: string }>;
  };
}

interface PerformanceMemoryExtended {
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
}

function formatBytesToReadable(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

function detectOsLabel(ua: string, platformHint?: string): {
  osName: string;
  versionNote: string;
} {
  const lower = ua.toLowerCase();
  if (lower.includes("windows nt 10.0")) {
    return { osName: "Windows 10 / 11", versionNote: "NT 10.0" };
  }
  if (lower.includes("windows")) {
    return { osName: "Windows", versionNote: platformHint || "Desktop OS" };
  }
  if (lower.includes("android")) {
    const match = ua.match(/Android\s+([0-9.]+)/i);
    return {
      osName: "Android",
      versionNote: match ? `Android ${match[1]}` : "Mobile OS",
    };
  }
  if (lower.includes("iphone") || lower.includes("ipad")) {
    const match = ua.match(/OS\s+([0-9_]+)/i);
    const ver = match ? match[1].replace(/_/g, ".") : "iOS";
    return { osName: "iOS / iPadOS", versionNote: ver };
  }
  if (lower.includes("mac os x") || lower.includes("macintosh")) {
    return { osName: "macOS", versionNote: platformHint || "Apple OS" };
  }
  if (lower.includes("linux")) {
    return { osName: "Linux", versionNote: platformHint || "Unix-like OS" };
  }
  return {
    osName: platformHint || "Unknown OS",
    versionNote: "Standard Browser Environment",
  };
}

async function collectDeviceInfoReport(): Promise<DeviceInfoReport> {
  const nav = navigator as NavigatorExtended;
  const ua = nav.userAgent || "";
  const screenObj = typeof window !== "undefined" ? window.screen : undefined;

  const width = screenObj?.width ?? 0;
  const height = screenObj?.height ?? 0;
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const touchPoints = nav.maxTouchPoints ?? 0;
  const isMobile =
    nav.userAgentData?.mobile ??
    (/android|iphone|ipad|ipod|mobile/i.test(ua) || touchPoints > 0);

  let modelText = isMobile ? "Mobile / Touch Device" : "Desktop / Laptop";
  let archText = nav.userAgentData?.platform || nav.platform || "Standard";

  if (nav.userAgentData?.getHighEntropyValues) {
    try {
      const high = await nav.userAgentData.getHighEntropyValues([
        "model",
        "platformVersion",
        "architecture",
      ]);
      if (high.model && high.model.trim().length > 0) {
        modelText = high.model.trim();
      }
      if (high.architecture && high.architecture.trim().length > 0) {
        archText = high.architecture.trim();
      }
    } catch {

    }
  }


  const approxDeviceMemGb =
    typeof nav.deviceMemory === "number" && nav.deviceMemory > 0
      ? `${nav.deviceMemory} GB (Browser Hint)`
      : "Restricted by Browser";

  const perfMem = (
    performance as Performance & { memory?: PerformanceMemoryExtended }
  ).memory;

  const heapInfoText = perfMem
    ? `${formatBytesToReadable(perfMem.usedJSHeapSize)} / ${formatBytesToReadable(perfMem.jsHeapSizeLimit)}`
    : "Not exposed in this browser";


  let quotaText = "Not available";
  let usageText = "Not available";
  let freeEstimateText = "Not available";

  if (nav.storage && typeof nav.storage.estimate === "function") {
    try {
      const est = await nav.storage.estimate();
      if (typeof est.quota === "number" && est.quota > 0) {
        quotaText = formatBytesToReadable(est.quota);
      }
      if (typeof est.usage === "number" && est.usage >= 0) {
        usageText = formatBytesToReadable(est.usage);
      }
      if (
        typeof est.quota === "number" &&
        typeof est.usage === "number" &&
        est.quota >= est.usage
      ) {
        freeEstimateText = formatBytesToReadable(est.quota - est.usage);
      }
    } catch {
      quotaText = "Restricted by browser";
    }
  }


  const cores =
    typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency > 0
      ? `${nav.hardwareConcurrency} Logical Cores`
      : "Not exposed";


  const tempSensorAvailable =
    typeof window !== "undefined" && "ThermalSensor" in window;

  const osDetected = detectOsLabel(ua, nav.userAgentData?.platform);

  return {
    device: [
      { label: "Device Type", value: isMobile ? "Mobile / Tablet" : "PC / Laptop" },
      { label: "Model / Hint", value: modelText },
      {
        label: "Screen Resolution",
        value: width && height ? `${width} × ${height} px` : "Unknown",
      },
      { label: "Pixel Ratio", value: `${dpr}x` },
      { label: "Online Status", value: nav.onLine ? "Online" : "Offline" },
    ],
    ram: [
      {
        label: "Device Memory Hint",
        value: approxDeviceMemGb,
        proOnly: true,
      },
      {
        label: "JS Heap (Used / Limit)",
        value: heapInfoText,
        proOnly: true,
      },
    ],
    storage: [
      {
        label: "Browser Storage Quota",
        value: quotaText,
        proOnly: true,
      },
      {
        label: "Storage Used",
        value: usageText,
        proOnly: true,
      },
      {
        label: "Estimated Available",
        value: freeEstimateText,
        proOnly: true,
      },
    ],
    cpu: [
      { label: "Processor Cores", value: cores },
      { label: "Architecture", value: archText },
      {
        label: "Touch Points",
        value: `${touchPoints}`,
      },
    ],
    temperature: [
      {
        label: "Thermal Sensor API",
        value: tempSensorAvailable ? "Detected" : "Not Exposed by Browser",
        proOnly: true,
      },
      {
        label: "Hardware Temp Reading",
        value: "Blocked for Privacy (Web Sandbox)",
        proOnly: true,
      },
    ],
    os: [
      { label: "Operating System", value: osDetected.osName },
      { label: "Platform / Version", value: osDetected.versionNote },
      { label: "Language", value: nav.language || "en-US" },
    ],
    lastUpdated: new Date().toLocaleTimeString(),
  };
}

export function useDeviceInfo(
  optionsOrBackHref: UseDeviceInfoOptions | string = "/categories/device-tools"
) {
  const normalized = useMemo<UseDeviceInfoOptions>(() => {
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

  const [activeTab, setActiveTab] = useState<"all" | DeviceInfoSectionKey>("all");
  const [report, setReport] = useState<DeviceInfoReport | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const refreshReport = useCallback(async () => {
    if (typeof window === "undefined") return;
    setLoading(true);
    try {
      const data = await collectDeviceInfoReport();
      setReport(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const timeoutId = window.setTimeout(() => {
      void refreshReport();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [mounted, refreshReport]);

  const handleCopyReport = useCallback(async () => {
    if (!report) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const formatSection = (title: string, rows: SectionRowItem[]) =>
      [`[${title}]`, ...rows.map((r) => `- ${r.label}: ${r.value}`)].join("\n");

    const fullText = [
      formatSection("Device Information", report.device),
      formatSection("RAM Information", report.ram),
      formatSection("Storage Information", report.storage),
      formatSection("CPU Information", report.cpu),
      formatSection("Device Temperature", report.temperature),
      formatSection("Operating System Info", report.os),
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [report, isPro, openUpgradePrompt]);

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
    activeTab,
    setActiveTab,
    report,
    loading,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    refreshReport,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}