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

function formatSmartNumber(num: number): string {
  if (!Number.isFinite(num)) return "0";
  return String(Number(num.toFixed(4)));
}

export function usePercentageCalculator(
  backHref = "/categories/calculation-converter"
) {
  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [valueInput, setValueInput] = useState<string>("100");
  const [percentInput, setPercentInput] = useState<string>("10");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  const handleCalculate = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      setError("");
      setCopied(false);

      const val = Number(valueInput);
      const pct = Number(percentInput);

      if (
        valueInput.trim() === "" ||
        percentInput.trim() === "" ||
        !Number.isFinite(val) ||
        !Number.isFinite(pct)
      ) {
        setResult(null);
        setError("Enter valid numbers in both fields.");
        return;
      }

      const calculated = (val * pct) / 100;
      setResult(formatSmartNumber(calculated));
    },
    [valueInput, percentInput]
  );

  const handleCopy = useCallback(async () => {
    if (result === null) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result]);

  const handleReset = useCallback(() => {
    setValueInput("");
    setPercentInput("");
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

  const summaryText = useMemo(() => {
    if (result === null) return "";
    return `${percentInput}% of ${valueInput} = ${result}`;
  }, [result, percentInput, valueInput]);

  return {
    mounted,
    valueInput,
    setValueInput,
    percentInput,
    setPercentInput,
    result,
    summaryText,
    error,
    copied,
    handleCalculate,
    handleCopy,
    handleReset,
    handleBackClick,
  };
}