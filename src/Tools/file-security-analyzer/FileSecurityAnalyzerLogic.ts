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

export type FileRiskLevel = "low" | "medium" | "high";

export interface FileSecurityFinding {
  id: string;
  label: string;
  status: "pass" | "warn" | "info";
  detail: string;
  proOnly?: boolean;
}

export interface FileSecurityReport {
  fileName: string;
  extension: string;
  sizeLabel: string;
  mimeType: string;
  detectedSignature: string;
  sha256Hex: string;
  riskLevel: FileRiskLevel;
  riskSummary: string;
  findings: FileSecurityFinding[];
  analyzedAt: string;
}

export interface UseFileSecurityAnalyzerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const HIGH_RISK_EXTENSIONS = new Set([
  "exe",
  "dll",
  "scr",
  "bat",
  "cmd",
  "com",
  "msi",
  "vbs",
  "vbe",
  "jse",
  "wsf",
  "ps1",
  "psm1",
  "hta",
  "jar",
  "reg",
]);

const MEDIUM_RISK_EXTENSIONS = new Set([
  "js",
  "mjs",
  "cjs",
  "ts",
  "sh",
  "bash",
  "py",
  "php",
  "svg",
  "html",
  "htm",
  "iso",
  "img",
  "dmg",
]);

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function detectMagicSignature(headerBytes: Uint8Array): {
  label: string;
  expectedExts: string[];
} {
  const hasPrefix = (sig: number[]) =>
    sig.every((byte, i) => headerBytes[i] === byte);

  if (hasPrefix([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { label: "PNG Image", expectedExts: ["png"] };
  }
  if (hasPrefix([0xff, 0xd8, 0xff])) {
    return { label: "JPEG Image", expectedExts: ["jpg", "jpeg"] };
  }
  if (hasPrefix([0x47, 0x49, 0x46, 0x38])) {
    return { label: "GIF Image", expectedExts: ["gif"] };
  }
  if (hasPrefix([0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { label: "PDF Document", expectedExts: ["pdf"] };
  }
  if (hasPrefix([0x50, 0x4b, 0x03, 0x04]) || hasPrefix([0x50, 0x4b, 0x05, 0x06])) {
    return {
      label: "ZIP / Office Archive",
      expectedExts: ["zip", "docx", "xlsx", "pptx", "apk", "jar"],
    };
  }
  if (hasPrefix([0x4d, 0x5a])) {
    return {
      label: "Windows PE / Executable (MZ)",
      expectedExts: ["exe", "dll", "scr", "ocx", "sys"],
    };
  }
  if (hasPrefix([0x7f, 0x45, 0x4c, 0x46])) {
    return { label: "Linux ELF Binary", expectedExts: ["elf", "bin", "so"] };
  }
  if (hasPrefix([0x1f, 0x8b])) {
    return { label: "GZIP Archive", expectedExts: ["gz", "tgz"] };
  }

  return { label: "Generic / Text / Unmapped Binary", expectedExts: [] };
}

async function computeSha256Hex(file: File): Promise<string> {
  if (
    typeof crypto === "undefined" ||
    !crypto.subtle ||
    typeof crypto.subtle.digest !== "function"
  ) {
    return "Unavailable in non-HTTPS context";
  }
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  const bytes = new Uint8Array(digest);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function useFileSecurityAnalyzer(
  optionsOrBackHref:
    | UseFileSecurityAnalyzerOptions
    | string = "/categories/security-utilities"
) {
  const normalized = useMemo<UseFileSecurityAnalyzerOptions>(() => {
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

  const [report, setReport] = useState<FileSecurityReport | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const analyzeFile = useCallback(async (file: File | null | undefined) => {
    if (!file) {
      setErrorMessage("Please select a file to inspect.");
      return;
    }

    setErrorMessage("");
    setAnalyzing(true);

    try {
      const parts = file.name.split(".");
      const ext =
        parts.length > 1 ? parts[parts.length - 1].trim().toLowerCase() : "";
      const hasDoubleExt =
        parts.length >= 3 &&
        (HIGH_RISK_EXTENSIONS.has(ext) ||
          MEDIUM_RISK_EXTENSIONS.has(ext) ||
          ["pdf", "jpg", "jpeg", "png", "doc", "docx"].includes(
            parts[parts.length - 2].toLowerCase()
          ));

      const slice = file.slice(0, 32);
      const headerBuf = new Uint8Array(await slice.arrayBuffer());
      const sig = detectMagicSignature(headerBuf);
      const sha256Hex = await computeSha256Hex(file);

      const hasKnownMismatch =
        sig.expectedExts.length > 0 &&
        ext.length > 0 &&
        !sig.expectedExts.includes(ext);

      let riskLevel: FileRiskLevel = "low";
      if (HIGH_RISK_EXTENSIONS.has(ext) || hasKnownMismatch) {
        riskLevel = "high";
      } else if (
        MEDIUM_RISK_EXTENSIONS.has(ext) ||
        hasDoubleExt ||
        file.size === 0
      ) {
        riskLevel = "medium";
      }

      const riskSummary =
        riskLevel === "high"
          ? "High risk: executable/script extension or header mismatch detected."
          : riskLevel === "medium"
            ? "Medium risk: script/active format, empty file, or multi-dot filename."
            : "Low risk: standard file attributes with no obvious header mismatch.";

      const findings: FileSecurityFinding[] = [
        {
          id: "ext-check",
          label: "Extension & Type Risk",
          status:
            riskLevel === "high"
              ? "warn"
              : riskLevel === "medium"
                ? "info"
                : "pass",
          detail: ext
            ? `Extension ".${ext}" · Size ${formatBytes(file.size)}`
            : `No file extension detected · Size ${formatBytes(file.size)}`,
        },
        {
          id: "magic-header",
          label: "Header Signature vs Extension",
          status: hasKnownMismatch ? "warn" : "pass",
          detail: hasKnownMismatch
            ? `Header looks like ${sig.label}, which does not match ".${ext}".`
            : `Detected signature: ${sig.label}.`,
          proOnly: true,
        },
        {
          id: "double-ext",
          label: "Filename Structure Check",
          status: hasDoubleExt ? "warn" : "pass",
          detail: hasDoubleExt
            ? "Multiple dots in filename found; verify sender/source carefully."
            : "Standard single-extension filename pattern.",
          proOnly: true,
        },
        {
          id: "sha-256",
          label: "SHA-256 Fingerprint",
          status: "info",
          detail: sha256Hex,
          proOnly: true,
        },
      ];

      setReport({
        fileName: file.name,
        extension: ext ? `.${ext}` : "None",
        sizeLabel: formatBytes(file.size),
        mimeType: file.type || "application/octet-stream",
        detectedSignature: sig.label,
        sha256Hex,
        riskLevel,
        riskSummary,
        findings,
        analyzedAt: new Date().toLocaleTimeString(),
      });
    } catch {
      setErrorMessage("Could not read file in browser.");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setReport(null);
    setErrorMessage("");
    setCopied(false);
  }, []);

  const handleCopyReport = useCallback(async () => {
    if (!report) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const lines = [
      "File Security Analysis Report",
      `- File Name: ${report.fileName}`,
      `- Extension: ${report.extension}`,
      `- Size: ${report.sizeLabel}`,
      `- MIME Type: ${report.mimeType}`,
      `- Signature: ${report.detectedSignature}`,
      `- Risk Level: ${report.riskLevel.toUpperCase()}`,
      `- Summary: ${report.riskSummary}`,
      `- SHA-256: ${report.sha256Hex}`,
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
    report,
    analyzing,
    errorMessage,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    analyzeFile,
    handleReset,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}