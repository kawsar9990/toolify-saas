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

export interface UseFindAndReplaceTextOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_SAMPLE_TEXT =
  "Hello world! Welcome to Toolify. Replace old words fast in your browser.";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSearchRegex(
  findQuery: string,
  options: {
    matchCase: boolean;
    wholeWord: boolean;
    useRegex: boolean;
    global: boolean;
  }
): { regex: RegExp | null; error: string } {
  if (!findQuery) {
    return { regex: null, error: "" };
  }

  let pattern = options.useRegex ? findQuery : escapeRegex(findQuery);

  if (options.wholeWord) {
    pattern = `\\b${pattern}\\b`;
  }

  const flags = `${options.global ? "g" : ""}${options.matchCase ? "" : "i"}`;

  try {
    return { regex: new RegExp(pattern, flags), error: "" };
  } catch {
    return {
      regex: null,
      error: "Invalid regular expression pattern.",
    };
  }
}

export function useFindAndReplaceText(
  optionsOrBackHref:
    | UseFindAndReplaceTextOptions
    | string = "/category/daily-tools"
) {
  const normalized = useMemo<UseFindAndReplaceTextOptions>(() => {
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

  const [sourceText, setSourceText] = useState<string>(DEFAULT_SAMPLE_TEXT);
  const [findQuery, setFindQuery] = useState<string>("world");
  const [replaceWith, setReplaceWith] = useState<string>("Toolify");
  const [matchCase, setMatchCase] = useState<boolean>(false);
  const [wholeWord, setWholeWord] = useState<boolean>(false);
  const [useRegex, setUseRegex] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [statusError, setStatusError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveMatchCase = isPro ? matchCase : false;
  const effectiveWholeWord = isPro ? wholeWord : false;
  const effectiveUseRegex = isPro ? useRegex : false;

  const matchInfo = useMemo(() => {
    const { regex, error } = buildSearchRegex(findQuery, {
      matchCase: effectiveMatchCase,
      wholeWord: effectiveWholeWord,
      useRegex: effectiveUseRegex,
      global: true,
    });

    if (error) {
      return { count: 0, error };
    }
    if (!regex || !sourceText) {
      return { count: 0, error: "" };
    }

    const matches = sourceText.match(regex);
    return { count: matches ? matches.length : 0, error: "" };
  }, [
    sourceText,
    findQuery,
    effectiveMatchCase,
    effectiveWholeWord,
    effectiveUseRegex,
  ]);

  const handleToggleMatchCase = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setMatchCase((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleToggleWholeWord = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setWholeWord((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleToggleRegex = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setUseRegex((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleReplaceAll = useCallback(() => {
    setStatusError("");
    setStatusMessage("");

    if (!findQuery) {
      setStatusError("Enter text to find first.");
      return;
    }

    const { regex, error } = buildSearchRegex(findQuery, {
      matchCase: effectiveMatchCase,
      wholeWord: effectiveWholeWord,
      useRegex: effectiveUseRegex,
      global: true,
    });

    if (error || !regex) {
      setStatusError(error || "Could not build search pattern.");
      return;
    }

    const matches = sourceText.match(regex);
    const hitCount = matches ? matches.length : 0;
    if (hitCount === 0) {
      setStatusMessage("No matching text found.");
      return;
    }

    const updated = sourceText.replace(regex, replaceWith);
    setSourceText(updated);
    setStatusMessage(
      `Replaced ${hitCount} ${hitCount === 1 ? "match" : "matches"}.`
    );
  }, [
    findQuery,
    effectiveMatchCase,
    effectiveWholeWord,
    effectiveUseRegex,
    sourceText,
    replaceWith,
  ]);

  const handleReplaceFirst = useCallback(() => {
    setStatusError("");
    setStatusMessage("");

    if (!findQuery) {
      setStatusError("Enter text to find first.");
      return;
    }

    const { regex, error } = buildSearchRegex(findQuery, {
      matchCase: effectiveMatchCase,
      wholeWord: effectiveWholeWord,
      useRegex: effectiveUseRegex,
      global: false,
    });

    if (error || !regex) {
      setStatusError(error || "Could not build search pattern.");
      return;
    }

    if (!regex.test(sourceText)) {
      setStatusMessage("No matching text found.");
      return;
    }

    const updated = sourceText.replace(regex, replaceWith);
    setSourceText(updated);
    setStatusMessage("Replaced first match.");
  }, [
    findQuery,
    effectiveMatchCase,
    effectiveWholeWord,
    effectiveUseRegex,
    sourceText,
    replaceWith,
  ]);

  const handleCopyText = useCallback(async () => {
    if (!sourceText) return;
    try {
      await navigator.clipboard.writeText(sourceText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [sourceText]);

  const handleReset = useCallback(() => {
    setSourceText(DEFAULT_SAMPLE_TEXT);
    setFindQuery("world");
    setReplaceWith("Toolify");
    setMatchCase(false);
    setWholeWord(false);
    setUseRegex(false);
    setStatusMessage("");
    setStatusError("");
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
    sourceText,
    setSourceText,
    findQuery,
    setFindQuery,
    replaceWith,
    setReplaceWith,
    matchCase: effectiveMatchCase,
    wholeWord: effectiveWholeWord,
    useRegex: effectiveUseRegex,
    matchCount: matchInfo.count,
    patternError: matchInfo.error,
    statusMessage,
    statusError,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleToggleMatchCase,
    handleToggleWholeWord,
    handleToggleRegex,
    handleReplaceAll,
    handleReplaceFirst,
    handleCopyText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}