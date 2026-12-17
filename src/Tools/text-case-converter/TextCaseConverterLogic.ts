"use client";

import  {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type CaseMode =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "snake"
  | "kebab"
  | "constant";

export interface CaseOption {
  id: CaseMode;
  label: string;
  sample: string;
  isProOnly?: boolean;
}

export const CASE_OPTIONS: CaseOption[] = [
  { id: "upper", label: "UPPERCASE", sample: "HELLO WORLD" },
  { id: "lower", label: "lowercase", sample: "hello world" },
  { id: "title", label: "Title Case", sample: "Hello World" },
  { id: "sentence", label: "Sentence case", sample: "Hello world." },
  { id: "camel", label: "camelCase", sample: "helloWorld", isProOnly: true },
  { id: "snake", label: "snake_case", sample: "hello_world", isProOnly: true },
  { id: "kebab", label: "kebab-case", sample: "hello-world", isProOnly: true },
  {
    id: "constant",
    label: "CONSTANT_CASE",
    sample: "HELLO_WORLD",
    isProOnly: true,
  },
];

export interface UseTextCaseConverterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function splitWords(text: string): string[] {
  const cleaned = text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .trim();

  if (!cleaned) return [];
  return cleaned.split(/\s+/).filter(Boolean);
}

function toTitleCase(text: string): string {
  return text.replace(
    /([\p{L}\p{N}]+)([\p{L}\p{N}']*)/gu,
    (_match, first: string, rest: string) =>
      first.toLocaleUpperCase() + rest.toLocaleLowerCase()
  );
}

function toSentenceCase(text: string): string {
  const lower = text.toLocaleLowerCase();
  return lower.replace(
    /(^\s*[\p{L}\p{N}]|([.!?]+[\s\n]+)[\p{L}\p{N}])/gu,
    (match) => match.toLocaleUpperCase()
  );
}

function transformText(input: string, mode: CaseMode): string {
  if (!input) return "";

  switch (mode) {
    case "upper":
      return input.toLocaleUpperCase();
    case "lower":
      return input.toLocaleLowerCase();
    case "title":
      return toTitleCase(input);
    case "sentence":
      return toSentenceCase(input);
    case "camel": {
      const words = splitWords(input);
      if (words.length === 0) return "";
      return words
        .map((w, idx) => {
          const lower = w.toLocaleLowerCase();
          if (idx === 0) return lower;
          return (
            lower.charAt(0).toLocaleUpperCase() + lower.slice(1)
          );
        })
        .join("");
    }
    case "snake": {
      const words = splitWords(input);
      return words.map((w) => w.toLocaleLowerCase()).join("_");
    }
    case "kebab": {
      const words = splitWords(input);
      return words.map((w) => w.toLocaleLowerCase()).join("-");
    }
    case "constant": {
      const words = splitWords(input);
      return words.map((w) => w.toLocaleUpperCase()).join("_");
    }
    default:
      return input;
  }
}

export function useTextCaseConverter(
  optionsOrBackHref:
    | UseTextCaseConverterOptions
    | string = "/category/student-academic"
) {
  const normalized = useMemo<UseTextCaseConverterOptions>(() => {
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
  const [selectedMode, setSelectedMode] = useState<CaseMode>("upper");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleSelectMode = useCallback(
    (option: CaseOption) => {
      if (option.isProOnly && !isPro) {
        openUpgradePrompt();
        return;
      }
      setSelectedMode(option.id);
    },
    [isPro, openUpgradePrompt]
  );

  const activeMode: CaseMode = useMemo(() => {
    const found = CASE_OPTIONS.find((c) => c.id === selectedMode);
    if (found?.isProOnly && !isPro) {
      return "upper";
    }
    return selectedMode;
  }, [selectedMode, isPro]);

  const outputText = useMemo(
    () => transformText(inputText, activeMode),
    [inputText, activeMode]
  );

  const stats = useMemo(() => {
    const trimmed = inputText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = inputText.length;
    return { words, chars };
  }, [inputText]);

  const handleCopyOutput = useCallback(async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [outputText]);

  const handleReset = useCallback(() => {
    setInputText("");
    setSelectedMode("upper");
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
    selectedMode: activeMode,
    handleSelectMode,
    outputText,
    stats,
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