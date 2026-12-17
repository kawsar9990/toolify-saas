"use client";

import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type SecurityCheckStatus = "pass" | "warn" | "info";

export interface SecurityCheckItem {
  id: string;
  title: string;
  status: SecurityCheckStatus;
  detail: string;
  proOnly?: boolean;
}

export interface WebsiteSecurityReport {
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  reachabilityText: string;
  latencyMs: number | null;
  checks: SecurityCheckItem[];
  scannedAt: string;
}

export interface UseWebsiteSecurityScannerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function normalizeTargetUrl(raw: string): {
  valid: boolean;
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: "",
      hostname: "",
      protocol: "",
      error: "Please enter a website URL or domain (e.g. example.com).",
    };
  }

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return {
        valid: false,
        normalizedUrl: "",
        hostname: "",
        protocol: parsed.protocol,
        error: "Only HTTP and HTTPS URLs are supported.",
      };
    }

    const host = parsed.hostname.trim().toLowerCase();
    if (!host || (!host.includes(".") && host !== "localhost")) {
      return {
        valid: false,
        normalizedUrl: "",
        hostname: host,
        protocol: parsed.protocol,
        error: "Enter a valid domain name or URL (e.g. example.com).",
      };
    }

    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      hostname: host,
      protocol: parsed.protocol.replace(":", "").toUpperCase(),
    };
  } catch {
    return {
      valid: false,
      normalizedUrl: "",
      hostname: "",
      protocol: "",
      error: "Invalid URL format. Check spelling and try again.",
    };
  }
}

async function verifyDomainAndEndpoint(
  hostname: string,
  targetUrl: string
): Promise<{
  reachabilityText: string;
  latencyMs: number | null;
  dnsSummary: string;
  domainExists: boolean;
}> {
  if (typeof window === "undefined") {
    return {
      reachabilityText: "Unavailable",
      latencyMs: null,
      dnsSummary: "Client unavailable",
      domainExists: false,
    };
  }

  const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  let domainExists = isIpv4 || hostname === "localhost";
  let dnsSummary = isIpv4
    ? "IP literal (skipped DNS A lookup)"
    : hostname === "localhost"
      ? "Localhost"
      : "DNS check inconclusive";

  if (!isIpv4 && hostname !== "localhost") {
    const dnsController = new AbortController();
    const dnsTimer = window.setTimeout(() => dnsController.abort(), 4500);
    try {
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(hostname)}&type=A`,
        { cache: "no-store", signal: dnsController.signal }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          Status?: number;
          Answer?: { data?: string; type?: number }[];
        };
        const ips = (data.Answer ?? [])
          .filter((a) => a.type === 1 && a.data)
          .map((a) => a.data as string);

        if (data.Status === 3) {
          domainExists = false;
          dnsSummary = "NXDOMAIN (Domain does not exist)";
        } else if (ips.length > 0) {
          domainExists = true;
          dnsSummary = `Resolved (${ips.slice(0, 2).join(", ")})`;
        } else if (data.Status === 0) {
          domainExists = true;
          dnsSummary = "NOERROR (No A record, may use AAAA/CNAME)";
        } else {
          domainExists = false;
          dnsSummary = `DNS Status ${data.Status ?? "Unknown"}`;
        }
      }
    } catch {
      dnsSummary = "DNS lookup blocked or offline";
    } finally {
      window.clearTimeout(dnsTimer);
    }
  }

  const httpController = new AbortController();
  const httpTimer = window.setTimeout(() => httpController.abort(), 4500);
  const start = performance.now();
  let httpOk = false;
  let latencyMs: number | null = null;

  try {
    await fetch(targetUrl, {
      method: "HEAD",
      mode: "no-cors",
      cache: "no-store",
      signal: httpController.signal,
    });
    latencyMs = Math.max(1, Math.round(performance.now() - start));
    httpOk = true;
  } catch {
    latencyMs = null;
    httpOk = false;
  } finally {
    window.clearTimeout(httpTimer);
  }

  if (!domainExists && !httpOk) {
    return {
      reachabilityText: "Unreachable / Invalid Domain",
      latencyMs: null,
      dnsSummary,
      domainExists: false,
    };
  }

  if (!domainExists && httpOk) {
    return {
      reachabilityText: "DNS Not Found (Check URL)",
      latencyMs,
      dnsSummary,
      domainExists: false,
    };
  }

  if (domainExists && httpOk) {
    return {
      reachabilityText: "DNS Active · HTTP Responded",
      latencyMs,
      dnsSummary,
      domainExists: true,
    };
  }

  return {
    reachabilityText: "DNS Active · HTTP Blocked/Timeout",
    latencyMs: null,
    dnsSummary,
    domainExists: true,
  };
}

function buildSecurityChecks(
  parsed: ReturnType<typeof normalizeTargetUrl>,
  probe: Awaited<ReturnType<typeof verifyDomainAndEndpoint>>
): SecurityCheckItem[] {
  const isHttps = parsed.protocol === "HTTPS";
  const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname);
  const urlObj = new URL(parsed.normalizedUrl);
  const hasSensitiveParams =
    /[?&](token|key|secret|password|auth|session)=/i.test(urlObj.search);
  const hasPort = Boolean(urlObj.port);

  return [
    {
      id: "dns-existence",
      title: "Domain Existence (DNS)",
      status: probe.domainExists ? "pass" : "warn",
      detail: probe.dnsSummary,
    },
    {
      id: "https-transport",
      title: "HTTPS Transport",
      status: isHttps ? "pass" : "warn",
      detail: isHttps
        ? "Uses HTTPS encryption scheme."
        : "Uses plain HTTP; traffic is unencrypted.",
    },
    {
      id: "endpoint-probe",
      title: "Browser HTTP Probe",
      status: probe.latencyMs !== null ? "pass" : "info",
      detail:
        probe.latencyMs !== null
          ? `Response timing ~${probe.latencyMs} ms (exact HTTP status code & headers are hidden by browser CORS).`
          : "No direct browser response or request timed out.",
    },
    {
      id: "host-type",
      title: "Hostname Format",
      status: isIpv4 ? "warn" : "pass",
      detail: isIpv4
        ? "Raw IP address used instead of a domain name."
        : `Domain host (${parsed.hostname}) detected.`,
      proOnly: true,
    },
    {
      id: "query-hygiene",
      title: "URL Query Parameters",
      status: hasSensitiveParams ? "warn" : "pass",
      detail: hasSensitiveParams
        ? "Sensitive-looking query key found in URL; avoid secrets in query strings."
        : "No obvious secret/token query parameters in URL.",
      proOnly: true,
    },
    {
      id: "custom-port",
      title: "Port & Security Headers Note",
      status: hasPort ? "info" : "pass",
      detail: hasPort
        ? `Custom port :${urlObj.port} specified. Full CSP/HSTS/X-Frame headers require a server-side scanner.`
        : "Default port used. Full CSP/HSTS/X-Frame headers require a server-side scanner.",
      proOnly: true,
    },
  ];
}

export function useWebsiteSecurityScanner(
  optionsOrBackHref:
    | UseWebsiteSecurityScannerOptions
    | string = "/categories/security-utilities"
) {
  const normalized = useMemo<UseWebsiteSecurityScannerOptions>(() => {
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

  const [urlInput, setUrlInput] = useState<string>("https://example.com");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [report, setReport] = useState<WebsiteSecurityReport | null>(null);
  const [scanning, setScanning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const runSecurityScan = useCallback(
    async (customInput?: string) => {
      const targetRaw = customInput ?? urlInput;
      const parsed = normalizeTargetUrl(targetRaw);

      if (!parsed.valid) {
        setErrorMessage(parsed.error || "Invalid URL");
        return;
      }

      setErrorMessage("");
      setScanning(true);

      try {
        const probe = await verifyDomainAndEndpoint(
          parsed.hostname,
          parsed.normalizedUrl
        );
        const checks = buildSecurityChecks(parsed, probe);

        setReport({
          normalizedUrl: parsed.normalizedUrl,
          hostname: parsed.hostname,
          protocol: parsed.protocol,
          reachabilityText: probe.reachabilityText,
          latencyMs: probe.latencyMs,
          checks,
          scannedAt: new Date().toLocaleTimeString(),
        });
      } finally {
        setScanning(false);
      }
    },
    [urlInput]
  );

  const handleReset = useCallback(() => {
    setUrlInput("");
    setErrorMessage("");
    setReport(null);
    setCopied(false);
  }, []);

  const handleCopyReport = useCallback(async () => {
    if (!report) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const lines = [
      "Website Security Scan Summary",
      `- URL: ${report.normalizedUrl}`,
      `- Hostname: ${report.hostname}`,
      `- Protocol: ${report.protocol}`,
      `- Reachability: ${report.reachabilityText}`,
      `- Latency: ${report.latencyMs !== null ? `${report.latencyMs} ms` : "N/A"}`,
      "",
      "[Checks]",
      ...report.checks.map(
        (c) => `- ${c.title} [${c.status.toUpperCase()}]: ${c.detail}`
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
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
    urlInput,
    setUrlInput,
    errorMessage,
    report,
    scanning,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    runSecurityScan,
    handleReset,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}