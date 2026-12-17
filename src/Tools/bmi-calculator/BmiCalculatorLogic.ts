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

export type BmiUnitSystem = "metric" | "imperial";

export interface BmiCalculationResult {
  bmi: number;
  bmiFormatted: string;
  category: "Underweight" | "Normal" | "Overweight" | "Obese";
  idealWeightRangeText: string;
  summaryText: string;
}

export interface UseBmiCalculatorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function classifyBmi(bmi: number): BmiCalculationResult["category"] {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export function calculateBmiValue(
  unit: BmiUnitSystem,
  heightCmRaw: string,
  weightKgRaw: string,
  feetRaw: string,
  inchesRaw: string,
  lbsRaw: string
): BmiCalculationResult | null {
  let heightMeters = 0;
  let weightKg = 0;

  if (unit === "metric") {
    const cm = Number(heightCmRaw);
    const kg = Number(weightKgRaw);
    if (
      heightCmRaw.trim() === "" ||
      weightKgRaw.trim() === "" ||
      !Number.isFinite(cm) ||
      !Number.isFinite(kg) ||
      cm <= 0 ||
      kg <= 0
    ) {
      return null;
    }
    heightMeters = cm / 100;
    weightKg = kg;
  } else {
    const ft = Number(feetRaw || "0");
    const inch = Number(inchesRaw || "0");
    const lbs = Number(lbsRaw);
    const totalInches = ft * 12 + inch;
    if (
      lbsRaw.trim() === "" ||
      !Number.isFinite(ft) ||
      !Number.isFinite(inch) ||
      !Number.isFinite(lbs) ||
      totalInches <= 0 ||
      lbs <= 0
    ) {
      return null;
    }
    heightMeters = totalInches * 0.0254;
    weightKg = lbs * 0.45359237;
  }

  const bmi = weightKg / (heightMeters * heightMeters);
  if (!Number.isFinite(bmi) || bmi <= 0) {
    return null;
  }

  const bmiFormatted = bmi.toFixed(1);
  const category = classifyBmi(bmi);

  const minHealthyKg = 18.5 * heightMeters * heightMeters;
  const maxHealthyKg = 24.9 * heightMeters * heightMeters;

  const idealWeightRangeText =
    unit === "metric"
      ? `${minHealthyKg.toFixed(1)} – ${maxHealthyKg.toFixed(1)} kg`
      : `${(minHealthyKg * 2.20462).toFixed(1)} – ${(maxHealthyKg * 2.20462).toFixed(1)} lbs`;

  const summaryText = `BMI: ${bmiFormatted} (${category}) | Healthy range: ${idealWeightRangeText}`;

  return {
    bmi,
    bmiFormatted,
    category,
    idealWeightRangeText,
    summaryText,
  };
}

export function useBmiCalculator(
  optionsOrBackHref: UseBmiCalculatorOptions | string = "/categories/calculation-converter"
) {
  const normalized = useMemo<UseBmiCalculatorOptions>(() => {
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

  const [unit, setUnit] = useState<BmiUnitSystem>("metric");
  const [heightCm, setHeightCm] = useState<string>("170");
  const [weightKg, setWeightKg] = useState<string>("65");
  const [feet, setFeet] = useState<string>("5");
  const [inches, setInches] = useState<string>("7");
  const [lbs, setLbs] = useState<string>("143");

  const [result, setResult] = useState<BmiCalculationResult | null>(null);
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

      const computed = calculateBmiValue(
        unit,
        heightCm,
        weightKg,
        feet,
        inches,
        lbs
      );

      if (!computed) {
        setResult(null);
        setError("Enter valid positive height and weight values.");
        return;
      }

      setResult(computed);
    },
    [unit, heightCm, weightKg, feet, inches, lbs]
  );

  const handleCopySummary = useCallback(async () => {
    if (!result) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    try {
      await navigator.clipboard.writeText(result.summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result, isPro, openUpgradePrompt]);

  const handleReset = useCallback(() => {
    setResult(null);
    setError("");
    setCopied(false);
    if (unit === "metric") {
      setHeightCm("");
      setWeightKg("");
    } else {
      setFeet("");
      setInches("");
      setLbs("");
    }
  }, [unit]);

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
    unit,
    setUnit,
    heightCm,
    setHeightCm,
    weightKg,
    setWeightKg,
    feet,
    setFeet,
    inches,
    setInches,
    lbs,
    setLbs,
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