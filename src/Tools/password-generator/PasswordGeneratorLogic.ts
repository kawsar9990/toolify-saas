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

export type GeneratorMode = "random" | "ai-hardened";

export interface UsePasswordGeneratorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/~";
const AMBIGUOUS = new Set(["0", "O", "1", "l", "I"]);

const SYLLABLE_HEADS = [
  "kvr",
  "zln",
  "trx",
  "qmp",
  "vbr",
  "ndr",
  "skv",
  "plx",
  "grz",
  "wnt",
  "chm",
  "fdr",
];

const SYLLABLE_CORES = [
  "a",
  "e",
  "i",
  "o",
  "u",
  "ae",
  "io",
  "ua",
];

const SYLLABLE_TAILS = [
  "nx",
  "rt",
  "zp",
  "mk",
  "vl",
  "qs",
  "bt",
  "nd",
  "kr",
  "px",
];

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 0) return 0;
  const maxValid = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  const buf = new Uint32Array(1);
  let val = 0xffffffff;
  while (val >= maxValid) {
    crypto.getRandomValues(buf);
    val = buf[0];
  }
  return val % maxExclusive;
}

function pickChar(charset: string): string {
  return charset[randomInt(charset.length)];
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildAiHardenedSeed(targetLen: number): string {
  const parts: string[] = [];
  while (parts.join("-").length < targetLen) {
    const head = SYLLABLE_HEADS[randomInt(SYLLABLE_HEADS.length)];
    const core = SYLLABLE_CORES[randomInt(SYLLABLE_CORES.length)];
    const tail = SYLLABLE_TAILS[randomInt(SYLLABLE_TAILS.length)];
    const num = randomInt(90) + 10;
    const sym = SYMBOLS[randomInt(SYMBOLS.length)];
    const chunk = `${head.charAt(0).toUpperCase()}${head.slice(1)}${core}${tail}${sym}${num}`;
    parts.push(chunk);
  }
  return parts.join("-").slice(0, targetLen);
}

export function estimateStrength(password: string): {
  label: "Weak" | "Strong" | "Ultra Hard";
  score: number;
  entropyBits: number;
} {
  if (!password) {
    return { label: "Weak", score: 0, entropyBits: 0 };
  }

  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 24;

  const safePool = Math.max(2, pool);
  const entropyBits = Math.round(password.length * Math.log2(safePool));

  if (entropyBits >= 95 && password.length >= 16) {
    return { label: "Ultra Hard", score: 100, entropyBits };
  }
  if (entropyBits >= 60 && password.length >= 10) {
    return { label: "Strong", score: 68, entropyBits };
  }
  return { label: "Weak", score: 32, entropyBits };
}

export function usePasswordGenerator(
  optionsOrBackHref:
    | UsePasswordGeneratorOptions
    | string = "/categories/device-tools"
) {
  const normalized = useMemo<UsePasswordGeneratorOptions>(() => {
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

  const [mode, setMode] = useState<GeneratorMode>("random");
  const [length, setLength] = useState<number>(18);
  const [includeUpper, setIncludeUpper] = useState<boolean>(true);
  const [includeLower, setIncludeLower] = useState<boolean>(true);
  const [includeDigits, setIncludeDigits] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const maxAllowedLength = isPro ? 64 : 20;

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const generateSingle = useCallback(
    (
      activeMode: GeneratorMode,
      activeLen: number,
      upper: boolean,
      lower: boolean,
      digits: boolean,
      symbols: boolean,
      noAmbiguous: boolean
    ): string => {
      if (activeMode === "ai-hardened") {
        let seed = buildAiHardenedSeed(activeLen);
        if (noAmbiguous) {
          seed = seed
            .split("")
            .map((ch) => (AMBIGUOUS.has(ch) ? "x" : ch))
            .join("");
        }
        return seed;
      }

      const pools: string[] = [];
      const filterChars = (str: string) =>
        noAmbiguous
          ? str
              .split("")
              .filter((c) => !AMBIGUOUS.has(c))
              .join("")
          : str;

      if (upper) {
        const p = filterChars(UPPER);
        if (p.length) pools.push(p);
      }
      if (lower) {
        const p = filterChars(LOWER);
        if (p.length) pools.push(p);
      }
      if (digits) {
        const p = filterChars(DIGITS);
        if (p.length) pools.push(p);
      }
      if (symbols) {
        const p = filterChars(SYMBOLS);
        if (p.length) pools.push(p);
      }

      if (pools.length === 0) {
        throw new Error("Select at least one character type.");
      }

      const combined = pools.join("");
      const chars: string[] = [];

      for (const p of pools) {
        chars.push(pickChar(p));
      }

      while (chars.length < activeLen) {
        chars.push(pickChar(combined));
      }

      return shuffleInPlace(chars.slice(0, activeLen)).join("");
    },
    []
  );

  const handleGenerate = useCallback(
    (bulk = false) => {
      setError("");
      setCopiedIndex(null);

      if (bulk && !isPro) {
        openUpgradePrompt();
        return;
      }

      const safeLen = Math.min(maxAllowedLength, Math.max(8, length));
      const effectiveMode: GeneratorMode =
        mode === "ai-hardened" && !isPro ? "random" : mode;
      const effectiveNoAmb = isPro ? excludeAmbiguous : false;
      const count = bulk && isPro ? 5 : 1;

      try {
        const nextList: string[] = [];
        for (let i = 0; i < count; i += 1) {
          nextList.push(
            generateSingle(
              effectiveMode,
              safeLen,
              includeUpper,
              includeLower,
              includeDigits,
              includeSymbols,
              effectiveNoAmb
            )
          );
        }
        setPasswords(nextList);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not generate password."
        );
      }
    },
    [
      isPro,
      openUpgradePrompt,
      maxAllowedLength,
      length,
      mode,
      excludeAmbiguous,
      generateSingle,
      includeUpper,
      includeLower,
      includeDigits,
      includeSymbols,
    ]
  );

  const handleModeSelect = useCallback(
    (nextMode: GeneratorMode) => {
      if (nextMode === "ai-hardened" && !isPro) {
        openUpgradePrompt();
        return;
      }
      setMode(nextMode);
    },
    [isPro, openUpgradePrompt]
  );

  const handleLengthChange = useCallback(
    (nextVal: number) => {
      if (!isPro && nextVal > 20) {
        openUpgradePrompt();
        setLength(20);
        return;
      }
      setLength(Math.min(maxAllowedLength, Math.max(8, nextVal)));
    },
    [isPro, openUpgradePrompt, maxAllowedLength]
  );

  const handleToggleAmbiguous = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setExcludeAmbiguous((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleCopy = useCallback(async (value: string, index: number) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((curr) => (curr === index ? null : curr));
      }, 1600);
    } catch {
      setError("Clipboard copy failed in this browser.");
    }
  }, []);

  const handleReset = useCallback(() => {
    setMode("random");
    setLength(18);
    setIncludeUpper(true);
    setIncludeLower(true);
    setIncludeDigits(true);
    setIncludeSymbols(true);
    setExcludeAmbiguous(false);
    setPasswords([]);
    setCopiedIndex(null);
    setError("");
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

  const primaryPassword = passwords[0] ?? "";
  const strength = useMemo(
    () => estimateStrength(primaryPassword),
    [primaryPassword]
  );

  return {
    mounted,
    mode,
    length,
    maxAllowedLength,
    includeUpper,
    includeLower,
    includeDigits,
    includeSymbols,
    excludeAmbiguous,
    passwords,
    strength,
    copiedIndex,
    error,
    isPro,
    paidModalOpen,
    handleModeSelect,
    handleLengthChange,
    setIncludeUpper,
    setIncludeLower,
    setIncludeDigits,
    setIncludeSymbols,
    handleToggleAmbiguous,
    handleGenerate,
    handleCopy,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}