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

export type NetworkSectionKey =
  | "connection"
  | "latency"
  | "ping"
  | "ip"
  | "public-ip"
  | "dns";

export interface NetworkRowItem {
  label: string;
  value: string;
  proOnly?: boolean;
}

export interface NetworkDiagnosticReport {
  connection: NetworkRowItem[];
  latency: NetworkRowItem[];
  ping: NetworkRowItem[];
  ip: NetworkRowItem[];
  publicIp: NetworkRowItem[];
  dns: NetworkRowItem[];
  lastUpdated: string;
}

export interface UseNetworkInfoOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

interface NetworkInformationExtended {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

async function measureHttpLatencyMs(url: string): Promise<number | null> {
  if (typeof window === "undefined") return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  const start = performance.now();

  try {
    await fetch(url, {
      method: "HEAD",
      mode: "no-cors",
      cache: "no-store",
      signal: controller.signal,
    });
    const elapsed = Math.round(performance.now() - start);
    return elapsed >= 0 ? elapsed : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchPublicIpDetails(): Promise<{
  ip: string;
  city: string;
  region: string;
  country: string;
  org: string;
}> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch("https://ipapi.co/json/", {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error("Failed IP lookup");
    }
    const data = (await res.json()) as {
      ip?: string;
      city?: string;
      region?: string;
      country_name?: string;
      org?: string;
    };

    return {
      ip: data.ip || "Unavailable",
      city: data.city || "Unknown",
      region: data.region || "Unknown",
      country: data.country_name || "Unknown",
      org: data.org || "Unknown ISP",
    };
  } catch {
    try {
      const fallbackRes = await fetch("https://api.ipify.org?format=json", {
        cache: "no-store",
      });
      if (fallbackRes.ok) {
        const fb = (await fallbackRes.json()) as { ip?: string };
        return {
          ip: fb.ip || "Unavailable",
          city: "Restricted / Blocked",
          region: "Restricted / Blocked",
          country: "Restricted / Blocked",
          org: "Restricted / Blocked",
        };
      }
    } catch {
    }
    return {
      ip: "Blocked / Offline",
      city: "Unavailable",
      region: "Unavailable",
      country: "Unavailable",
      org: "Unavailable",
    };
  } finally {
    window.clearTimeout(timer);
  }
}

async function lookupDnsRecords(domainInput: string): Promise<{
  domain: string;
  status: string;
  answers: string;
}> {
  const cleaned = domainInput
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "");
  const targetDomain = cleaned || "example.com";

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);

  try {
    const url = `https://dns.google/resolve?name=${encodeURIComponent(targetDomain)}&type=A`;
    const res = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error("DNS query failed");
    }
    const data = (await res.json()) as {
      Status?: number;
      Answer?: { data?: string; type?: number }[];
    };

    const aRecords = (data.Answer ?? [])
      .filter((item) => item.type === 1 && item.data)
      .map((item) => item.data as string);

    return {
      domain: targetDomain,
      status: data.Status === 0 ? "NOERROR (Resolved)" : `Code ${data.Status ?? "N/A"}`,
      answers: aRecords.length > 0 ? aRecords.join(", ") : "No A record found",
    };
  } catch {
    return {
      domain: targetDomain,
      status: "Blocked / Unreachable",
      answers: "Browser/network restricted DNS query",
    };
  } finally {
    window.clearTimeout(timer);
  }
}

async function collectNetworkReport(
  domainQuery: string
): Promise<NetworkDiagnosticReport> {
  const online = typeof navigator !== "undefined" ? navigator.onLine : true;
  const conn =
    typeof navigator !== "undefined"
      ? (
          navigator as Navigator & {
            connection?: NetworkInformationExtended;
          }
        ).connection
      : undefined;

  const [latencyMs, pingMs, ipDetails, dnsInfo] = await Promise.all([
    measureHttpLatencyMs("https://www.google.com/generate_204"),
    measureHttpLatencyMs("https://1.1.1.1/cdn-cgi/trace"),
    fetchPublicIpDetails(),
    lookupDnsRecords(domainQuery),
  ]);

  const qualityLabel =
    latencyMs === null
      ? online
        ? "Timed Out / Blocked"
        : "Offline"
      : latencyMs < 120
        ? "Fast"
        : latencyMs < 300
          ? "Moderate"
          : "Slow";

  return {
    connection: [
      { label: "Online Status", value: online ? "Connected (Online)" : "Disconnected (Offline)" },
      { label: "Effective Type", value: conn?.effectiveType?.toUpperCase() || "Standard" },
      {
        label: "Downlink Estimate",
        value: typeof conn?.downlink === "number" ? `${conn.downlink} Mbps` : "Not exposed",
      },
      { label: "Data Saver", value: conn?.saveData ? "Enabled" : "Off" },
    ],
    latency: [
      {
        label: "HTTP Round-Trip",
        value: latencyMs !== null ? `${latencyMs} ms` : "Unavailable",
      },
      { label: "Latency Quality", value: qualityLabel },
      {
        label: "Navigator RTT Hint",
        value: typeof conn?.rtt === "number" ? `${conn.rtt} ms` : "Not exposed",
      },
    ],
    ping: [
      {
        label: "Endpoint Probe",
        value: pingMs !== null ? `Reachable (${pingMs} ms)` : "Blocked / Timed Out",
      },
      { label: "Protocol Mode", value: "Browser HTTP Fetch (No Raw ICMP)" },
    ],
    ip: [
      { label: "Detected IP", value: ipDetails.ip, proOnly: true },
      { label: "Local LAN IP", value: "Hidden by Browser Sandbox", proOnly: true },
    ],
    publicIp: [
      { label: "ISP / Organization", value: ipDetails.org, proOnly: true },
      { label: "City / Region", value: `${ipDetails.city}, ${ipDetails.region}`, proOnly: true },
      { label: "Country", value: ipDetails.country, proOnly: true },
    ],
    dns: [
      { label: "Target Domain", value: dnsInfo.domain, proOnly: true },
      { label: "DNS Status", value: dnsInfo.status, proOnly: true },
      { label: "A Records", value: dnsInfo.answers, proOnly: true },
    ],
    lastUpdated: new Date().toLocaleTimeString(),
  };
}

export function useNetworkInfo(
  optionsOrBackHref:
    | UseNetworkInfoOptions
    | string = "/categories/ai-coding"
) {
  const normalized = useMemo<UseNetworkInfoOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/security-utilities",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/security-utilities";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [activeTab, setActiveTab] = useState<"all" | NetworkSectionKey>("all");
  const [domainInput, setDomainInput] = useState<string>("example.com");
  const [report, setReport] = useState<NetworkDiagnosticReport | null>(null);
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

  const runNetworkCheck = useCallback(
    async (customDomain?: string) => {
      if (typeof window === "undefined") return;
      setLoading(true);
      try {
        const target = customDomain ?? domainInput;
        const data = await collectNetworkReport(target);
        setReport(data);
      } finally {
        setLoading(false);
      }
    },
    [domainInput]
  );

  useEffect(() => {
    if (!mounted) return;

    const timeoutId = window.setTimeout(() => {
      void runNetworkCheck("example.com");
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [mounted, runNetworkCheck]);

  const handleCopyReport = useCallback(async () => {
    if (!report) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const formatBlock = (title: string, rows: NetworkRowItem[]) =>
      [`[${title}]`, ...rows.map((r) => `- ${r.label}: ${r.value}`)].join("\n");

    const text = [
      formatBlock("Connection Status", report.connection),
      formatBlock("Network Latency Test", report.latency),
      formatBlock("Ping Test", report.ping),
      formatBlock("IP Address Checker", report.ip),
      formatBlock("Public IP Information", report.publicIp),
      formatBlock("DNS Lookup", report.dns),
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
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
    domainInput,
    setDomainInput,
    report,
    loading,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    runNetworkCheck,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}