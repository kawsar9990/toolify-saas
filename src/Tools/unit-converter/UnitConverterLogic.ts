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

export type UnitCategory = "length" | "storage" | "weight" | "temperature";

export interface UnitOption {
  value: string;
  label: string;
}

export interface UseUnitConverterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export const UNIT_OPTIONS_BY_CATEGORY: Record<UnitCategory, UnitOption[]> = {
  length: [
    { value: "m", label: "Meters (m)" },
    { value: "km", label: "Kilometers (km)" },
    { value: "cm", label: "Centimeters (cm)" },
    { value: "ft", label: "Feet (ft)" },
    { value: "in", label: "Inches (in)" },
  ],
  storage: [
    { value: "B", label: "Bytes (B)" },
    { value: "KB", label: "Kilobytes (KB)" },
    { value: "MB", label: "Megabytes (MB)" },
    { value: "GB", label: "Gigabytes (GB)" },
  ],
  weight: [
    { value: "kg", label: "Kilograms (kg)" },
    { value: "g", label: "Grams (g)" },
    { value: "lb", label: "Pounds (lb)" },
  ],
  temperature: [
    { value: "C", label: "Celsius (°C)" },
    { value: "F", label: "Fahrenheit (°F)" },
    { value: "K", label: "Kelvin (K)" },
  ],
};

const LENGTH_TO_METERS: Record<string, number> = {
  m: 1,
  km: 1000,
  cm: 0.01,
  ft: 0.3048,
  in: 0.0254,
};

const STORAGE_TO_BYTES: Record<string, number> = {
  B: 1,
  KB: 1024,
  MB: 1024 * 1024,
  GB: 1024 * 1024 * 1024,
};

const WEIGHT_TO_GRAMS: Record<string, number> = {
  g: 1,
  kg: 1000,
  lb: 453.59237,
};

function formatConvertedNumber(num: number): string {
  if (!Number.isFinite(num)) return "0";
  if (Math.abs(num) > 0 && Math.abs(num) < 0.0001) {
    return num.toExponential(4);
  }
  return String(Number(num.toFixed(6)));
}

export function convertUnitValue(
  category: UnitCategory,
  rawValue: string,
  fromUnit: string,
  toUnit: string
): string | null {
  const num = Number(rawValue);
  if (rawValue.trim() === "" || !Number.isFinite(num)) {
    return null;
  }

  if (fromUnit === toUnit) {
    return formatConvertedNumber(num);
  }

  if (category === "length") {
    const fromFactor = LENGTH_TO_METERS[fromUnit];
    const toFactor = LENGTH_TO_METERS[toUnit];
    if (!fromFactor || !toFactor) return null;
    const meters = num * fromFactor;
    return formatConvertedNumber(meters / toFactor);
  }

  if (category === "storage") {
    const fromFactor = STORAGE_TO_BYTES[fromUnit];
    const toFactor = STORAGE_TO_BYTES[toUnit];
    if (!fromFactor || !toFactor) return null;
    const bytes = num * fromFactor;
    return formatConvertedNumber(bytes / toFactor);
  }

  if (category === "weight") {
    const fromFactor = WEIGHT_TO_GRAMS[fromUnit];
    const toFactor = WEIGHT_TO_GRAMS[toUnit];
    if (!fromFactor || !toFactor) return null;
    const grams = num * fromFactor;
    return formatConvertedNumber(grams / toFactor);
  }


  let celsius = num;
  if (fromUnit === "F") {
    celsius = ((num - 32) * 5) / 9;
  } else if (fromUnit === "K") {
    celsius = num - 273.15;
  }

  if (toUnit === "C") {
    return formatConvertedNumber(celsius);
  }
  if (toUnit === "F") {
    return formatConvertedNumber((celsius * 9) / 5 + 32);
  }
  if (toUnit === "K") {
    return formatConvertedNumber(celsius + 273.15);
  }

  return null;
}

export function useUnitConverter(
  optionsOrBackHref:
    | UseUnitConverterOptions
    | string = "/categories/calculation-converter"
) {
  const normalized = useMemo<UseUnitConverterOptions>(() => {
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

  const [category, setCategory] = useState<UnitCategory>("length");
  const [inputValue, setInputValue] = useState<string>("100");
  const [fromUnit, setFromUnit] = useState<string>("m");
  const [toUnit, setToUnit] = useState<string>("ft");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleCategoryChange = useCallback(
    (nextCat: UnitCategory) => {
      const proCategories: UnitCategory[] = ["weight", "temperature"];
      if (proCategories.includes(nextCat) && !isPro) {
        openUpgradePrompt();
        return;
      }
      setCategory(nextCat);
      const opts = UNIT_OPTIONS_BY_CATEGORY[nextCat];
      setFromUnit(opts[0]?.value ?? "");
      setToUnit(opts[1]?.value ?? opts[0]?.value ?? "");
      setCopied(false);
    },
    [isPro, openUpgradePrompt]
  );

  const handleSwapUnits = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setCopied(false);
  }, [isPro, openUpgradePrompt, fromUnit, toUnit]);

  const activeCategory: UnitCategory =
    (category === "weight" || category === "temperature") && !isPro
      ? "length"
      : category;

  const unitOptions = UNIT_OPTIONS_BY_CATEGORY[activeCategory];

  const effectiveFrom = unitOptions.some((u) => u.value === fromUnit)
    ? fromUnit
    : unitOptions[0]?.value ?? "m";

  const effectiveTo = unitOptions.some((u) => u.value === toUnit)
    ? toUnit
    : unitOptions[1]?.value ?? unitOptions[0]?.value ?? "ft";

  const convertedValue = useMemo(
    () =>
      convertUnitValue(
        activeCategory,
        inputValue,
        effectiveFrom,
        effectiveTo
      ),
    [activeCategory, inputValue, effectiveFrom, effectiveTo]
  );

  const handleCopy = useCallback(async () => {
    if (!convertedValue) return;
    try {
      await navigator.clipboard.writeText(convertedValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [convertedValue]);

  const handleReset = useCallback(() => {
    setCategory("length");
    setInputValue("100");
    setFromUnit("m");
    setToUnit("ft");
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
    category: activeCategory,
    unitOptions,
    inputValue,
    setInputValue,
    fromUnit: effectiveFrom,
    setFromUnit,
    toUnit: effectiveTo,
    setToUnit,
    convertedValue,
    copied,
    isPro,
    paidModalOpen,
    handleCategoryChange,
    handleSwapUnits,
    handleCopy,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}