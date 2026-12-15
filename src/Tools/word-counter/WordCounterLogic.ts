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

export interface TopWordItem {
  word: string;
  count: number;
}

export interface UseWordCounterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "are",
  "but",
  "not",
  "you",
  "all",
  "can",
  "her",
  "was",
  "one",
  "our",
  "out",
  "with",
  "from",
  "that",
  "this",
  "have",
  "they",
  "will",
  "your",
  "into",
  "each",
  "every",
  "to",
  "of",
  "in",
  "on",
  "at",
  "by",
  "is",
  "it",
  "as",
  "be",
  "or",
  "an",
]);

export function useWordCounter(
  optionsOrBackHref: UseWordCounterOptions | string = "/categories/student-academic"
) {
  const options: UseWordCounterOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/student-academic";
  const propIsPro = options.isPro ?? false;
  const router = useRouter();
  const isPro = propIsPro;
  

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [text, setText] = useState<string>("");
  const [showInsights, setShowInsights] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const trimmed = text.trim();
    const wordsList = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const words = wordsList.length;
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s+/g, "").length;

    const sentences = trimmed
      ? text
          .split(/[.!?]+/)
          .map((s) => s.trim())
          .filter(Boolean).length
      : 0;

    const paragraphs = trimmed
      ? text
          .split(/\n\s*\n|\n/)
          .map((p) => p.trim())
          .filter(Boolean).length
      : 0;

    const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
    const speakingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 130));

    const freqMap = new Map<string, number>();
    for (const rawWord of wordsList) {
      const cleaned = rawWord.toLowerCase().replace(/[^a-z0-9'-]/g, "");
      if (cleaned.length < 2 || STOP_WORDS.has(cleaned)) continue;
      freqMap.set(cleaned, (freqMap.get(cleaned) ?? 0) + 1);
    }

    const topWords: TopWordItem[] = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));

    return {
      words,
      charsWithSpaces,
      charsNoSpaces,
      sentences,
      paragraphs,
      readingMinutes,
      speakingMinutes,
      topWords,
    };
  }, [text]);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const handleTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setText(e.target.value);
      setCopied(false);
    },
    []
  );

  const handleLoadSample = useCallback(() => {
    setText("");
    setCopied(false);
  }, []);

  const handleClearText = useCallback(() => {
    setText("");
    setCopied(false);
  }, []);

  const handleToggleInsights = useCallback(() => {
    if (!isPro) {
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }
    setShowInsights((prev) => !prev);
  }, [isPro, options]);

  const handleCopyText = useCallback(async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [text]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    text,
    metrics,
    showInsights: isPro && showInsights,
    copied,
    isPro,
    paidModalOpen,
    handleBackClick,
    handleTextChange,
    handleLoadSample,
    handleClearText,
    handleToggleInsights,
    handleCopyText,
    goToMembership,
    closePaidModal,
  };
}