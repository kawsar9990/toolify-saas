"use client";

import React, {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type EncodeFormat = "base64" | "url" | "hex" | "html";
export type OperationMode = "encode" | "decode";

export interface FormatOption {
  id: EncodeFormat;
  label: string;
  isProOnly?: boolean;
}

export const FORMAT_OPTIONS: FormatOption[] = [
  { id: "base64", label: "Base64" },
  { id: "url", label: "URL" },
  { id: "hex", label: "Hex", isProOnly: true },
  { id: "html", label: "HTML Entities", isProOnly: true },
];

export interface UseEncodeDecodeOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(base64: string): string {
  const cleaned = base64.replace(/\s+/g, "");
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function encodeHexUtf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(" ");
}

function decodeHexUtf8(hex: string): string {
  const tokens = hex
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (tokens.length === 0) return "";
  const bytes = new Uint8Array(tokens.length);
  for (let i = 0; i < tokens.length; i += 1) {
    const clean = tokens[i].replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]{2}$/.test(clean)) {
      throw new Error("Invalid hex byte");
    }
    bytes[i] = parseInt(clean, 16);
  }
  return new TextDecoder().decode(bytes);
}

function encodeHtmlEntities(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_m, dec: string) =>
      String.fromCharCode(Number(dec))
    )
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/&amp;/g, "&");
}

function processCodec(
  input: string,
  format: EncodeFormat,
  mode: OperationMode
): string {
  if (!input) return "";

  if (mode === "encode") {
    switch (format) {
      case "base64":
        return encodeBase64Utf8(input);
      case "url":
        return encodeURIComponent(input);
      case "hex":
        return encodeHexUtf8(input);
      case "html":
        return encodeHtmlEntities(input);
      default:
        return input;
    }
  }

  switch (format) {
    case "base64":
      return decodeBase64Utf8(input);
    case "url":
      return decodeURIComponent(input);
    case "hex":
      return decodeHexUtf8(input);
    case "html":
      return decodeHtmlEntities(input);
    default:
      return input;
  }
}

export function useEncodeDecode(
  optionsOrBackHref:
    | UseEncodeDecodeOptions
    | string = "/category/daily-tools"
) {
  const normalized = useMemo<UseEncodeDecodeOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/daily-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/daily-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [inputText, setInputText] = useState<string>("");
  const [selectedFormat, setSelectedFormat] = useState<EncodeFormat>("base64");
  const [mode, setMode] = useState<OperationMode>("encode");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const activeFormat: EncodeFormat = useMemo(() => {
    const option = FORMAT_OPTIONS.find((f) => f.id === selectedFormat);
    if (option?.isProOnly && !isPro) {
      return "base64";
    }
    return selectedFormat;
  }, [selectedFormat, isPro]);

  const handleSelectFormat = useCallback(
    (option: FormatOption) => {
      if (option.isProOnly && !isPro) {
        openUpgradePrompt();
        return;
      }
      setSelectedFormat(option.id);
    },
    [isPro, openUpgradePrompt]
  );

  const handleToggleMode = useCallback(() => {
    setMode((prev) => (prev === "encode" ? "decode" : "encode"));
  }, []);

  const computed = useMemo(() => {
    if (!inputText.trim()) {
      return { output: "", error: "" };
    }
    try {
      const output = processCodec(inputText, activeFormat, mode);
      return { output, error: "" };
    } catch {
      return {
        output: "",
        error:
          mode === "decode"
            ? `Invalid ${activeFormat.toUpperCase()} input for decoding.`
            : "Could not encode the entered text.",
      };
    }
  }, [inputText, activeFormat, mode]);

  const handleSwapWithOutput = useCallback(() => {
    if (!computed.output) return;
    setInputText(computed.output);
    setMode((prev) => (prev === "encode" ? "decode" : "encode"));
  }, [computed.output]);

  const handleCopyOutput = useCallback(async () => {
    if (!computed.output) return;
    try {
      await navigator.clipboard.writeText(computed.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [computed.output]);

  const handleReset = useCallback(() => {
    setInputText("");
    setSelectedFormat("base64");
    setMode("encode");
    setCopied(false);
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
    inputText,
    setInputText,
    selectedFormat: activeFormat,
    handleSelectFormat,
    mode,
    setMode,
    handleToggleMode,
    handleSwapWithOutput,
    outputText: computed.output,
    errorMessage: computed.error,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleCopyOutput,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}