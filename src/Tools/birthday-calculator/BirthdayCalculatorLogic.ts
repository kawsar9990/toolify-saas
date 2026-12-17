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

export interface AgeBreakdownResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  daysUntilNextBirthday: number;
}

export interface UseBirthdayCalculatorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function daysInMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(year, monthIndexZeroBased + 1, 0).getDate();
}

function parseIsoDateLocal(isoDate: string): Date | null {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  const dt = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function calculateAgeFromBirthDate(
  birthIso: string,
  referenceNow: Date = new Date()
): AgeBreakdownResult | null {
  const birth = parseIsoDateLocal(birthIso);
  if (!birth) return null;

  const todayStart = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate(),
    0,
    0,
    0,
    0
  );

  if (birth.getTime() > todayStart.getTime()) {
    return null;
  }

  let years = todayStart.getFullYear() - birth.getFullYear();
  let months = todayStart.getMonth() - birth.getMonth();
  let days = todayStart.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthYear =
      todayStart.getMonth() === 0
        ? todayStart.getFullYear() - 1
        : todayStart.getFullYear();
    const prevMonthIdx =
      todayStart.getMonth() === 0 ? 11 : todayStart.getMonth() - 1;
    days += daysInMonth(prevMonthYear, prevMonthIdx);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const msPerDay = 86_400_000;
  const totalDays = Math.max(
    0,
    Math.floor((todayStart.getTime() - birth.getTime()) / msPerDay)
  );
  const totalWeeks = Math.floor(totalDays / 7);
  const totalHours = totalDays * 24;

  let nextBday = new Date(
    todayStart.getFullYear(),
    birth.getMonth(),
    birth.getDate(),
    0,
    0,
    0,
    0
  );
  if (
    birth.getMonth() === 1 &&
    birth.getDate() === 29 &&
    !Number.isFinite(nextBday.getTime())
  ) {
    nextBday = new Date(todayStart.getFullYear(), 1, 28, 0, 0, 0, 0);
  }
  if (nextBday.getTime() < todayStart.getTime()) {
    nextBday = new Date(
      todayStart.getFullYear() + 1,
      birth.getMonth(),
      birth.getDate(),
      0,
      0,
      0,
      0
    );
  }
  const daysUntilNextBirthday = Math.max(
    0,
    Math.round((nextBday.getTime() - todayStart.getTime()) / msPerDay)
  );

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    totalDays,
    totalWeeks,
    totalHours,
    daysUntilNextBirthday,
  };
}

export function useBirthdayCalculator(
  optionsOrBackHref:
    | UseBirthdayCalculatorOptions
    | string = "/categories/calculation-converter"
) {
  const normalized = useMemo<UseBirthdayCalculatorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/calculation-converter",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/calculation-converter";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [birthDate, setBirthDate] = useState<string>("1999-12-31");
  const [result, setResult] = useState<AgeBreakdownResult | null>(null);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleCalculate = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      setError("");
      setCopied(false);

      if (!birthDate) {
        setResult(null);
        setError("Please select a birth date.");
        return;
      }

      const computed = calculateAgeFromBirthDate(birthDate, new Date());
      if (!computed) {
        setResult(null);
        setError("Enter a valid past or today's birth date.");
        return;
      }

      setResult(computed);
    },
    [birthDate]
  );

  const handleCopySummary = useCallback(async () => {
    if (!result) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const text = [
      `Age: ${result.years} Years, ${result.months} Months, ${result.days} Days`,
      `Total Days: ${result.totalDays.toLocaleString()}`,
      `Total Weeks: ${result.totalWeeks.toLocaleString()}`,
      `Total Hours: ${result.totalHours.toLocaleString()}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result, isPro, openUpgradePrompt]);

  const handleReset = useCallback(() => {
    setBirthDate("");
    setResult(null);
    setError("");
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
    birthDate,
    setBirthDate,
    result,
    error,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleCalculate,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}