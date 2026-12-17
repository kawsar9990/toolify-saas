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

export interface GrammarIssue {
  id: string;
  title: string;
  message: string;
  suggestion: string;
  severity: "spelling" | "grammar" | "style";
}

export interface GrammarCheckResult {
  issues: GrammarIssue[];
  fixedText: string;
  wordCount: number;
  sentenceCount: number;
}

export interface UseGrammarCheckerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function analyzeGrammar(rawText: string): GrammarCheckResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      issues: [],
      fixedText: "",
      wordCount: 0,
      sentenceCount: 0,
    };
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const sentenceMatches = trimmed.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g);
  const sentenceCount = sentenceMatches ? sentenceMatches.length : 1;

  const issues: GrammarIssue[] = [];
  let working = rawText;


  if (/ {2,}/.test(working)) {
    issues.push({
      id: "extra-spaces",
      title: "Extra Spaces",
      message: "Found multiple consecutive spaces.",
      suggestion: "Use a single space between words.",
      severity: "style",
    });
    working = working.replace(/ {2,}/g, " ");
  }


  if (/\s+([,.;!?])/.test(working)) {
    issues.push({
      id: "space-before-punct",
      title: "Space Before Punctuation",
      message: "Unnecessary space placed before punctuation mark.",
      suggestion: "Remove space before commas, periods, or question marks.",
      severity: "style",
    });
    working = working.replace(/\s+([,.;!?])/g, "$1");
  }


  if (/(^|[\s([{"'])i(?=$|[\s)\]}.!?,;:'"])/g.test(working)) {
    issues.push({
      id: "lowercase-i",
      title: "Capitalize 'I'",
      message: "Standalone pronoun 'i' should be capitalized.",
      suggestion: "Replace standalone 'i' with 'I'.",
      severity: "grammar",
    });
    working = working.replace(
      /(^|[\s([{"'])i(?=$|[\s)\]}.!?,;:'"])/g,
      "$1I"
    );
  }


  if (/(^|[.!?]\s+)([a-z])/.test(working)) {
    issues.push({
      id: "sentence-cap",
      title: "Sentence Capitalization",
      message: "Sentence starts with a lowercase letter.",
      suggestion: "Capitalize the first letter of each sentence.",
      severity: "grammar",
    });
    working = working.replace(/(^|[.!?]\s+)([a-z])/g, (_m, prefix: string, ch: string) =>
      `${prefix}${ch.toUpperCase()}`
    );
  }


  if (/\b([a-zA-Z']+)\s+\1\b/i.test(working)) {
    issues.push({
      id: "repeated-word",
      title: "Repeated Word",
      message: "Duplicate consecutive word detected.",
      suggestion: "Remove the repeated word.",
      severity: "grammar",
    });
    working = working.replace(/\b([a-zA-Z']+)\s+\1\b/gi, "$1");
  }

  const contractionPairs: Array<[RegExp, string, string]> = [
    [/\bdont\b/gi, "don't", "Use apostrophe in contraction 'don't'."],
    [/\bcant\b/gi, "can't", "Use apostrophe in contraction 'can't'."],
    [/\bwont\b/gi, "won't", "Use apostrophe in contraction 'won't'."],
    [/\bdidnt\b/gi, "didn't", "Use apostrophe in contraction 'didn't'."],
    [/\bisnt\b/gi, "isn't", "Use apostrophe in contraction 'isn't'."],
    [/\barent\b/gi, "aren't", "Use apostrophe in contraction 'aren't'."],
    [/\bim\b/gi, "I'm", "Use capitalized contraction 'I'm'."],
    [/\bive\b/gi, "I've", "Use capitalized contraction 'I've'."],
    [/\bill\b/gi, "I'll", "Use capitalized contraction 'I'll'."],
  ];

  for (const [pattern, replacement, tip] of contractionPairs) {
    if (pattern.test(working)) {
      issues.push({
        id: `contraction-${replacement}`,
        title: `Missing Apostrophe (${replacement})`,
        message: tip,
        suggestion: `Change to '${replacement}'.`,
        severity: "spelling",
      });
      working = working.replace(pattern, replacement);
    }
  }


  if (/\ba\s+[aeiouAEIOU][a-zA-Z]+\b/.test(working)) {
    issues.push({
      id: "article-an",
      title: "Article Usage ('a' vs 'an')",
      message: "Found 'a' before a word starting with a vowel letter.",
      suggestion: "Check if 'an' fits the pronunciation (e.g., 'an apple').",
      severity: "grammar",
    });
  }

  if (wordCount >= 4 && !/[.!?]["')\]]*$/.test(working.trim())) {
    issues.push({
      id: "missing-period",
      title: "Missing End Punctuation",
      message: "Text does not end with a period, question mark, or exclamation.",
      suggestion: "Add a period '.' at the end.",
      severity: "style",
    });
    working = `${working.trim()}.`;
  }

  return {
    issues,
    fixedText: working,
    wordCount,
    sentenceCount,
  };
}

export function useGrammarChecker(
  optionsOrBackHref:
    | UseGrammarCheckerOptions
    | string = "/category/student-academic"
) {
  const normalized = useMemo<UseGrammarCheckerOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/student-academic",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/student-academic";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [inputText, setInputText] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const checkResult = useMemo(() => analyzeGrammar(inputText), [inputText]);

  const handleApplyFixes = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    if (!checkResult.fixedText) return;
    setInputText(checkResult.fixedText);
  }, [isPro, openUpgradePrompt, checkResult.fixedText]);

  const handleCopyText = useCallback(async () => {
    const textToCopy = isPro && checkResult.fixedText ? checkResult.fixedText : inputText;
    if (!textToCopy.trim()) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [isPro, checkResult.fixedText, inputText]);

  const handleReset = useCallback(() => {
    setInputText("");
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
    checkResult,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleApplyFixes,
    handleCopyText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}