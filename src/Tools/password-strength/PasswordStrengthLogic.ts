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

export interface StrengthReport {
  rating: "Very Weak" | "Weak" | "Fair" | "Strong" | "Fortress";
  score: number;
  entropyBits: number;
  charsetSize: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  hasRepeatedChars: boolean;
  hasSequentialPattern: boolean;
  hasCommonWord: boolean;
  crackTimeLabel: string;
  suggestions: string[];
}

export interface CheckedPasswordLog {
  id: string;
  maskedValue: string;
  rating: StrengthReport["rating"];
  entropyBits: number;
  checkedAt: string;
}

export interface UsePasswordStrengthOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const COMMON_WEAK_TOKENS = [
  "password",
  "passw0rd",
  "admin",
  "qwerty",
  "abc123",
  "letmein",
  "welcome",
  "iloveyou",
  "123456",
  "12345678",
];

function hasSequentialRun(str: string): boolean {
  const lower = str.toLowerCase();
  for (let i = 0; i < lower.length - 2; i += 1) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    if (b - a === 1 && c - b === 1) return true;
    if (a - b === 1 && b - c === 1) return true;
  }
  return false;
}

function hasRepeatRun(str: string): boolean {
  return /(.)\1{2,}/.test(str);
}

function formatCrackTime(entropyBits: number): string {
  if (entropyBits <= 0) return "Instant";

  const guessesPerSec = 1e10;
  const log10Combinations = entropyBits * Math.log10(2);
  const log10Seconds = log10Combinations - Math.log10(guessesPerSec);

  if (log10Seconds < 0) return "Less than 1 second";
  if (log10Seconds < 1.78) return "A few seconds";
  if (log10Seconds < 3.55) return "A few minutes";
  if (log10Seconds < 4.93) return "A few hours";
  if (log10Seconds < 6.49) return "A few days";
  if (log10Seconds < 8.5) return "A few years";
  if (log10Seconds < 11.5) return "Centuries";
  return "Millions of years";
}

function maskPassword(pwd: string): string {
  if (pwd.length <= 2) return "*".repeat(pwd.length);
  return `${pwd.slice(0, 1)}${"•".repeat(Math.min(8, pwd.length - 2))}${pwd.slice(-1)}`;
}

function formatTimeShort(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Just now";
  }
}

export function analyzePassword(password: string): StrengthReport {
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 28;

  const lowerPwd = password.toLowerCase();
  const hasCommonWord = COMMON_WEAK_TOKENS.some((t) => lowerPwd.includes(t));
  const hasRepeatedChars = hasRepeatRun(password);
  const hasSequentialPattern = hasSequentialRun(password);

  const rawEntropy =
    password.length > 0 && charsetSize > 1
      ? password.length * Math.log2(charsetSize)
      : 0;

  let penalty = 0;
  if (hasCommonWord) penalty += 24;
  if (hasRepeatedChars) penalty += 10;
  if (hasSequentialPattern) penalty += 12;
  if (password.length > 0 && password.length < 8) penalty += 16;

  const entropyBits = Math.max(0, Math.round(rawEntropy - penalty));

  const suggestions: string[] = [];
  if (password.length < 14) {
    suggestions.push("Increase length to at least 14–18 characters.");
  }
  if (!hasUpper) {
    suggestions.push("Add uppercase letters (A–Z).");
  }
  if (!hasLower) {
    suggestions.push("Add lowercase letters (a–z).");
  }
  if (!hasDigit) {
    suggestions.push("Include numbers (0–9).");
  }
  if (!hasSymbol) {
    suggestions.push("Add special symbols (!@#$%^&*).");
  }
  if (hasCommonWord) {
    suggestions.push("Remove common words or predictable phrases.");
  }
  if (hasSequentialPattern || hasRepeatedChars) {
    suggestions.push("Avoid repeated characters (aaa) or sequences (123, abc).");
  }

  let score = 0;
  if (password.length > 0) {
    score = Math.min(100, Math.max(8, Math.round((entropyBits / 110) * 100)));
  }

  let rating: StrengthReport["rating"] = "Very Weak";
  if (!password) {
    rating = "Very Weak";
    score = 0;
  } else if (entropyBits >= 100 && suggestions.length === 0) {
    rating = "Fortress";
    score = 100;
  } else if (entropyBits >= 75) {
    rating = "Strong";
  } else if (entropyBits >= 50) {
    rating = "Fair";
  } else if (entropyBits >= 28) {
    rating = "Weak";
  }

  return {
    rating,
    score,
    entropyBits,
    charsetSize,
    hasLower,
    hasUpper,
    hasDigit,
    hasSymbol,
    hasRepeatedChars,
    hasSequentialPattern,
    hasCommonWord,
    crackTimeLabel: formatCrackTime(entropyBits),
    suggestions,
  };
}

export function usePasswordStrength(
  optionsOrBackHref:
    | UsePasswordStrengthOptions
    | string = "/categories/device-tools"
) {
  const normalized = useMemo<UsePasswordStrengthOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/device-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/device-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [password, setPassword] = useState<string>("");
  const [reveal, setReveal] = useState<boolean>(false);
  const [history, setHistory] = useState<CheckedPasswordLog[]>([]);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const report = useMemo(() => analyzePassword(password), [password]);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleSaveToHistory = useCallback(() => {
    if (!password) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const entry: CheckedPasswordLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      maskedValue: maskPassword(password),
      rating: report.rating,
      entropyBits: report.entropyBits,
      checkedAt: formatTimeShort(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 12));
  }, [password, isPro, openUpgradePrompt, report.rating, report.entropyBits]);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const handleReset = useCallback(() => {
    setPassword("");
    setReveal(false);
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
    password,
    setPassword,
    reveal,
    setReveal,
    report,
    history,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleSaveToHistory,
    handleClearHistory,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}