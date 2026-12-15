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

const SAMPLE_CSV = `name,age
Alice,30
Bob,25`;

export interface UseCsvToJsonOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function parseCsvRows(input: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  const normalized = input.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

function convertValue(raw: string, parseNumbers: boolean): string | number | boolean {
  const trimmed = raw.trim();
  if (!parseNumbers) return raw;

  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed !== "" && !Number.isNaN(Number(trimmed)) && Number.isFinite(Number(trimmed))) {
    return Number(trimmed);
  }
  return raw;
}

export function useCsvToJson(
  optionsOrBackHref: UseCsvToJsonOptions | string = "/categories/daily-tools"
) {
  const options: UseCsvToJsonOptions =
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

  const [csvText, setCsvText] = useState<string>(SAMPLE_CSV);
  const [parseNumbers, setParseNumbers] = useState<boolean>(false);
  const [minifyOutput, setMinifyOutput] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const conversion = useMemo(() => {
    const trimmedInput = csvText.trim();
    if (!trimmedInput) {
      return {
        jsonOutput: "[]",
        rowCount: 0,
        error: "",
      };
    }

    const rows = parseCsvRows(csvText);
    if (rows.length < 2) {
      return {
        jsonOutput: "[]",
        rowCount: 0,
        error: "Add a header row and at least one data row to convert.",
      };
    }

    const headers = rows[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
    const dataRows = rows.slice(1);

    const records = dataRows.map((cells) => {
      const obj: Record<string, string | number | boolean> = {};
      headers.forEach((header, idx) => {
        const val = cells[idx] ?? "";
        obj[header] = convertValue(val, isPro && parseNumbers);
      });
      return obj;
    });

    const formatted =
      isPro && minifyOutput
        ? JSON.stringify(records)
        : JSON.stringify(records, null, 2);

    return {
      jsonOutput: formatted,
      rowCount: records.length,
      error: "",
    };
  }, [csvText, isPro, minifyOutput, parseNumbers]);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const handleCsvChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCsvText(e.target.value);
      setCopied(false);
    },
    []
  );

  const handleLoadSample = useCallback(() => {
    setCsvText(SAMPLE_CSV);
    setCopied(false);
  }, []);

  const handleClearCsv = useCallback(() => {
    setCsvText("");
    setCopied(false);
  }, []);

  const handleToggleParseNumbers = useCallback(() => {
    if (!isPro) {
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }
    setParseNumbers((prev) => !prev);
  }, [isPro, options]);

  const handleToggleMinify = useCallback(() => {
    if (!isPro) {
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }
    setMinifyOutput((prev) => !prev);
  }, [isPro, options]);

  const handleCopyJson = useCallback(async () => {
    if (!conversion.jsonOutput) return;
    try {
      await navigator.clipboard.writeText(conversion.jsonOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [conversion.jsonOutput]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    csvText,
    jsonOutput: conversion.jsonOutput,
    rowCount: conversion.rowCount,
    error: conversion.error,
    parseNumbers: isPro && parseNumbers,
    minifyOutput: isPro && minifyOutput,
    copied,
    isPro,
    paidModalOpen,
    handleBackClick,
    handleCsvChange,
    handleLoadSample,
    handleClearCsv,
    handleToggleParseNumbers,
    handleToggleMinify,
    handleCopyJson,
    goToMembership,
    closePaidModal,
  };
}