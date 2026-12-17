"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type CurrencyCode =
  | "BDT"
  | "USD"
  | "EUR"
  | "GBP"
  | "INR"
  | "AED"
  | "SAR"
  | "CAD"
  | "JPY"
  | "AUD"
  | "SGD"
  | "CNY"
  | "MYR"
  | "KWD";

export interface CurrencyMeta {
  code: CurrencyCode;
  name: string;
  symbol: string;
  proOnly?: boolean;
}

export interface UseCurrencyConverterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "AED", name: "UAE Dirham", symbol: "AED" },
  { code: "SAR", name: "Saudi Riyal", symbol: "SAR" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", proOnly: true },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", proOnly: true },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", proOnly: true },
  { code: "CNY", name: "Chinese Yuan", symbol: "CN¥", proOnly: true },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", proOnly: true },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "KD", proOnly: true },
];


const FALLBACK_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  BDT: 119.5,
  EUR: 0.92,
  GBP: 0.79,
  INR: 84.0,
  AED: 3.6725,
  SAR: 3.75,
  CAD: 1.38,
  JPY: 154.0,
  AUD: 1.53,
  SGD: 1.34,
  CNY: 7.22,
  MYR: 4.45,
  KWD: 0.307,
};

export const AMOUNT_PRESETS = [1, 10, 100, 1000];

function roundToDecimals(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(0, Math.min(6, Math.trunc(decimals)));
  const factor = Math.pow(10, clamped);
  return Math.round(value * factor) / factor;
}

export function useCurrencyConverter(
  optionsOrBackHref:
    | UseCurrencyConverterOptions
    | string = "/category/daily-tools"
) {
  const normalized = useMemo<UseCurrencyConverterOptions>(() => {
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

  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>("USD");
  const [toCurrency, setToCurrency] = useState<CurrencyCode>("BDT");
  const [rawAmount, setRawAmount] = useState<string>("100");
  const [decimals, setDecimals] = useState<number>(2);
  const [ratesFromUsd, setRatesFromUsd] = useState<Record<string, number>>(
    FALLBACK_RATES_FROM_USD
  );
  const [rateSourceLabel, setRateSourceLabel] = useState<string>("Reference rates");
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const fetchLiveRates = useCallback(async () => {
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD", {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("Rate fetch failed");
      }
      const data = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      if (data.result === "success" && data.rates) {
        setRatesFromUsd({
          ...FALLBACK_RATES_FROM_USD,
          ...data.rates,
          USD: 1,
        });
        setRateSourceLabel("Live rates");
      } else {
        setRateSourceLabel("Fallback rates");
      }
    } catch {
      setRateSourceLabel("Fallback rates");
    } finally {
      setIsLoadingRates(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchLiveRates();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchLiveRates]);

  const effectiveFrom: CurrencyCode = useMemo(() => {
    const meta = CURRENCIES.find((c) => c.code === fromCurrency);
    if (!isPro && meta?.proOnly) return "USD";
    return fromCurrency;
  }, [fromCurrency, isPro]);

  const effectiveTo: CurrencyCode = useMemo(() => {
    const meta = CURRENCIES.find((c) => c.code === toCurrency);
    if (!isPro && meta?.proOnly) return "BDT";
    return toCurrency;
  }, [toCurrency, isPro]);

  const effectiveDecimals = isPro ? decimals : 2;

  const numericAmount = useMemo(() => {
    const trimmed = rawAmount.trim();
    if (!trimmed || trimmed === "." || trimmed === "-") return 0;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return parsed;
  }, [rawAmount]);

  const unitRate = useMemo(() => {
    const fromRate = ratesFromUsd[effectiveFrom] ?? 1;
    const toRate = ratesFromUsd[effectiveTo] ?? 1;
    if (fromRate <= 0) return 1;
    return toRate / fromRate;
  }, [ratesFromUsd, effectiveFrom, effectiveTo]);

  const convertedAmount = useMemo(() => {
    return roundToDecimals(numericAmount * unitRate, effectiveDecimals);
  }, [numericAmount, unitRate, effectiveDecimals]);

  const displayedUnitRate = useMemo(() => {
    return roundToDecimals(unitRate, Math.max(2, effectiveDecimals));
  }, [unitRate, effectiveDecimals]);

  const handleFromChange = useCallback(
    (code: CurrencyCode) => {
      const meta = CURRENCIES.find((c) => c.code === code);
      if (!isPro && meta?.proOnly) {
        openUpgradePrompt();
        return;
      }
      if (code === effectiveTo) {
        setToCurrency(effectiveFrom);
      }
      setFromCurrency(code);
    },
    [isPro, openUpgradePrompt, effectiveTo, effectiveFrom]
  );

  const handleToChange = useCallback(
    (code: CurrencyCode) => {
      const meta = CURRENCIES.find((c) => c.code === code);
      if (!isPro && meta?.proOnly) {
        openUpgradePrompt();
        return;
      }
      if (code === effectiveFrom) {
        setFromCurrency(effectiveTo);
      }
      setToCurrency(code);
    },
    [isPro, openUpgradePrompt, effectiveFrom, effectiveTo]
  );

  const handleSwapCurrencies = useCallback(() => {
    setFromCurrency(effectiveTo);
    setToCurrency(effectiveFrom);
  }, [effectiveFrom, effectiveTo]);

  const handleAmountChange = useCallback((nextRaw: string) => {
    setRawAmount(nextRaw);
  }, []);

  const handleApplyPreset = useCallback((presetAmount: number) => {
    setRawAmount(String(presetAmount));
  }, []);

  const handleDecimalsChange = useCallback(
    (nextDec: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setDecimals(Math.max(0, Math.min(4, Math.trunc(nextDec))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleCopyResult = useCallback(async () => {
    const text = `${numericAmount} ${effectiveFrom} = ${convertedAmount} ${effectiveTo}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [numericAmount, effectiveFrom, convertedAmount, effectiveTo]);

  const handleReset = useCallback(() => {
    setFromCurrency("USD");
    setToCurrency("BDT");
    setRawAmount("100");
    setDecimals(2);
    setCopied(false);
    void fetchLiveRates();
  }, [fetchLiveRates]);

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
    fromCurrency: effectiveFrom,
    toCurrency: effectiveTo,
    rawAmount,
    numericAmount,
    convertedAmount,
    displayedUnitRate,
    decimals: effectiveDecimals,
    rateSourceLabel,
    isLoadingRates,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleFromChange,
    handleToChange,
    handleSwapCurrencies,
    handleAmountChange,
    handleApplyPreset,
    handleDecimalsChange,
    handleCopyResult,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}