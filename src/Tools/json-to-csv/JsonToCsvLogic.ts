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

const SAMPLE_JSON = `[
  {
    "name": "Alice",
    "age": 30
  },
  {
    "name": "Bob",
    "age": 25
  }
]`;

export interface UseJsonToCsvOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function flattenObject(
  value: unknown,
  prefix = "",
  target: Record<string, unknown> = {}
): Record<string, unknown> {
  if (value === null || value === undefined) {
    if (prefix) target[prefix] = "";
    return target;
  }

  if (Array.isArray(value)) {
    if (prefix) {
      target[prefix] = value.every(
        (item) => typeof item !== "object" || item === null
      )
        ? value.join(" | ")
        : JSON.stringify(value);
    }
    return target;
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0 && prefix) {
      target[prefix] = "{}";
      return target;
    }
    for (const [k, v] of entries) {
      const nextKey = prefix ? `${prefix}.${k}` : k;
      if (v !== null && typeof v === "object" && !Array.isArray(v)) {
        flattenObject(v, nextKey, target);
      } else {
        target[nextKey] = v;
      }
    }
    return target;
  }

  if (prefix) target[prefix] = value;
  return target;
}

function escapeCsvCell(val: unknown, delimiter: string): string {
  const str =
    val === null || val === undefined
      ? ""
      : typeof val === "object"
        ? JSON.stringify(val)
        : String(val);

  const needsQuotes =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r");

  if (!needsQuotes) return str;
  return `"${str.replace(/"/g, '""')}"`;
}

export function useJsonToCsv(
  optionsOrBackHref: UseJsonToCsvOptions | string = "/categories/daily-tools"
) {
  const options: UseJsonToCsvOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/daily-tools";
  const propIsPro = options.isPro ?? false;
  const router = useRouter();
  const isPro = propIsPro;
  

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [jsonText, setJsonText] = useState<string>(SAMPLE_JSON);
  const [flattenNested, setFlattenNested] = useState<boolean>(false);
  const [semicolonDelimiter, setSemicolonDelimiter] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const conversion = useMemo(() => {
    const trimmed = jsonText.trim();
    if (!trimmed) {
      return {
        csvOutput: "",
        rowCount: 0,
        error: "",
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return {
        csvOutput: "",
        rowCount: 0,
        error: "Invalid JSON syntax. Please check brackets, quotes, and commas.",
      };
    }

    const list = Array.isArray(parsed)
      ? parsed
      : typeof parsed === "object" && parsed !== null
        ? [parsed]
        : null;

    if (!list || list.length === 0) {
      return {
        csvOutput: "",
        rowCount: 0,
        error: "Provide a non-empty JSON array of objects or a single object.",
      };
    }

    const delimiter = isPro && semicolonDelimiter ? ";" : ",";
    const preparedRows: Record<string, unknown>[] = list.map((item) => {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
        return { value: item };
      }
      if (isPro && flattenNested) {
        return flattenObject(item);
      }
      return item as Record<string, unknown>;
    });

    const headerSet = new Set<string>();
    for (const row of preparedRows) {
      Object.keys(row).forEach((key) => headerSet.add(key));
    }

    const headers = Array.from(headerSet);
    if (headers.length === 0) {
      return {
        csvOutput: "",
        rowCount: 0,
        error: "No object keys found to build CSV columns.",
      };
    }

    const lines: string[] = [
      headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
    ];

    for (const row of preparedRows) {
      const line = headers
        .map((h) => escapeCsvCell(row[h], delimiter))
        .join(delimiter);
      lines.push(line);
    }

    return {
      csvOutput: lines.join("\n"),
      rowCount: preparedRows.length,
      error: "",
    };
  }, [flattenNested, isPro, jsonText, semicolonDelimiter]);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const handleJsonChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setJsonText(e.target.value);
      setCopied(false);
    },
    []
  );

  const handleLoadSample = useCallback(() => {
    setJsonText(SAMPLE_JSON);
    setCopied(false);
  }, []);

  const handleClearJson = useCallback(() => {
    setJsonText("");
    setCopied(false);
  }, []);

  const handleToggleFlatten = useCallback(() => {
    if (!isPro) {
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }
    setFlattenNested((prev) => !prev);
  }, [isPro, options]);

  const handleToggleDelimiter = useCallback(() => {
    if (!isPro) {
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }
    setSemicolonDelimiter((prev) => !prev);
  }, [isPro, options]);

  const handleCopyCsv = useCallback(async () => {
    if (!conversion.csvOutput) return;
    try {
      await navigator.clipboard.writeText(conversion.csvOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [conversion.csvOutput]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    jsonText,
    csvOutput: conversion.csvOutput,
    rowCount: conversion.rowCount,
    error: conversion.error,
    flattenNested: isPro && flattenNested,
    semicolonDelimiter: isPro && semicolonDelimiter,
    copied,
    isPro,
    paidModalOpen,
    handleBackClick,
    handleJsonChange,
    handleLoadSample,
    handleClearJson,
    handleToggleFlatten,
    handleToggleDelimiter,
    handleCopyCsv,
    goToMembership,
    closePaidModal,
  };
}