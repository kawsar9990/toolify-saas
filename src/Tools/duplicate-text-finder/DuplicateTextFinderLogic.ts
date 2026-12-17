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

export interface DuplicateLineItem {
  line: string;
  count: number;
  lineNumbers: number[];
}

export interface DuplicateAnalysisResult {
  totalLines: number;
  nonEmptyLines: number;
  uniqueLines: number;
  duplicateLineCount: number;
  duplicates: DuplicateLineItem[];
  deduplicatedText: string;
}

export interface UseDuplicateTextFinderOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function normalizeLine(raw: string, trimLines: boolean, ignoreCase: boolean): string {
  let value = trimLines ? raw.trim() : raw;
  if (ignoreCase) {
    value = value.toLowerCase();
  }
  return value;
}

export function useDuplicateTextFinder(
  optionsOrBackHref: UseDuplicateTextFinderOptions | string = "/category/daily-tools"
) {
  const normalized = useMemo<UseDuplicateTextFinderOptions>(() => {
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
  const [ignoreCase, setIgnoreCase] = useState<boolean>(false);
  const [trimLines, setTrimLines] = useState<boolean>(true);
  const [copiedDuplicates, setCopiedDuplicates] = useState<boolean>(false);
  const [copiedClean, setCopiedClean] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleToggleIgnoreCase = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setIgnoreCase((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleToggleTrimLines = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setTrimLines((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const analysis = useMemo<DuplicateAnalysisResult>(() => {
    const effectiveIgnoreCase = isPro ? ignoreCase : false;
    const effectiveTrimLines = isPro ? trimLines : true;

    const rawLines = inputText.split(/\r?\n/);
    const nonEmptyRaw = rawLines.filter((l) => l.trim().length > 0);

    const seenMap = new Map<
      string,
      { displayLine: string; count: number; lineNumbers: number[] }
    >();
    const cleanLines: string[] = [];

    rawLines.forEach((line, idx) => {
      const prepared = effectiveTrimLines ? line.trim() : line;
      if (prepared.length === 0) return;

      const key = normalizeLine(line, effectiveTrimLines, effectiveIgnoreCase);
      const existing = seenMap.get(key);

      if (existing) {
        existing.count += 1;
        existing.lineNumbers.push(idx + 1);
      } else {
        seenMap.set(key, {
          displayLine: prepared,
          count: 1,
          lineNumbers: [idx + 1],
        });
        cleanLines.push(prepared);
      }
    });

    const duplicates: DuplicateLineItem[] = [];
    for (const item of seenMap.values()) {
      if (item.count > 1) {
        duplicates.push({
          line: item.displayLine,
          count: item.count,
          lineNumbers: item.lineNumbers,
        });
      }
    }

    const duplicateOccurrences = duplicates.reduce(
      (sum, item) => sum + (item.count - 1),
      0
    );

    return {
      totalLines: inputText.length === 0 ? 0 : rawLines.length,
      nonEmptyLines: nonEmptyRaw.length,
      uniqueLines: seenMap.size,
      duplicateLineCount: duplicateOccurrences,
      duplicates,
      deduplicatedText: cleanLines.join("\n"),
    };
  }, [inputText, isPro, ignoreCase, trimLines]);

  const handleCopyDuplicates = useCallback(async () => {
    if (analysis.duplicates.length === 0) return;
    const text = analysis.duplicates
      .map((d) => `${d.line} (${d.count}x · lines ${d.lineNumbers.join(", ")})`)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedDuplicates(true);
      window.setTimeout(() => setCopiedDuplicates(false), 1500);
    } catch {
    }
  }, [analysis.duplicates]);

  const handleCopyCleanText = useCallback(async () => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    if (!analysis.deduplicatedText) return;

    try {
      await navigator.clipboard.writeText(analysis.deduplicatedText);
      setCopiedClean(true);
      window.setTimeout(() => setCopiedClean(false), 1500);
    } catch {
    }
  }, [isPro, openUpgradePrompt, analysis.deduplicatedText]);

  const handleReset = useCallback(() => {
    setInputText("");
    setIgnoreCase(false);
    setTrimLines(true);
    setCopiedDuplicates(false);
    setCopiedClean(false);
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
    ignoreCase: isPro ? ignoreCase : false,
    trimLines: isPro ? trimLines : true,
    analysis,
    copiedDuplicates,
    copiedClean,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleToggleIgnoreCase,
    handleToggleTrimLines,
    handleCopyDuplicates,
    handleCopyCleanText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}