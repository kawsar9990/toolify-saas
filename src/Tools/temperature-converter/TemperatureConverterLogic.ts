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

export type TemperatureUnit = "celsius" | "fahrenheit" | "kelvin";

export interface UseTemperatureConverterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export interface TempPreset {
  id: string;
  label: string;
  celsius: number;
}

export const TEMP_PRESETS: TempPreset[] = [
  { id: "freeze", label: "Freeze (0°C)", celsius: 0 },
  { id: "room", label: "Room (25°C)", celsius: 25 },
  { id: "body", label: "Body (37°C)", celsius: 37 },
  { id: "boil", label: "Boil (100°C)", celsius: 100 },
];

export function convertFromCelsius(
  celsius: number,
  decimals = 2
): { c: number; f: number; k: number } {
  const factor = Math.pow(10, Math.max(0, Math.min(6, decimals)));
  const round = (n: number) =>
    Number.isFinite(n) ? Math.round(n * factor) / factor : 0;

  const fRaw = (celsius * 9) / 5 + 32;
  const kRaw = celsius + 273.15;

  return {
    c: round(celsius),
    f: round(fRaw),
    k: round(kRaw),
  };
}

export function toCelsius(value: number, unit: TemperatureUnit): number {
  if (!Number.isFinite(value)) return 0;
  if (unit === "celsius") return value;
  if (unit === "fahrenheit") return ((value - 32) * 5) / 9;
  return value - 273.15;
}

export function useTemperatureConverter(
  optionsOrBackHref:
    | UseTemperatureConverterOptions
    | string = "/category/student-academic"
) {
  const normalized = useMemo<UseTemperatureConverterOptions>(() => {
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

  const [sourceUnit, setSourceUnit] = useState<TemperatureUnit>("celsius");
  const [rawInput, setRawInput] = useState<string>("25");
  const [decimals, setDecimals] = useState<number>(2);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveDecimals = isPro ? decimals : 2;

  const celsiusValue = useMemo(() => {
    const trimmed = rawInput.trim();
    if (!trimmed || trimmed === "-" || trimmed === "." || trimmed === "-.") {
      return 0;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) return 0;
    return toCelsius(parsed, sourceUnit);
  }, [rawInput, sourceUnit]);

  const converted = useMemo(
    () => convertFromCelsius(celsiusValue, effectiveDecimals),
    [celsiusValue, effectiveDecimals]
  );

  const conditionLabel = useMemo(() => {
    if (celsiusValue <= 0) return "Freezing / Ice";
    if (celsiusValue < 18) return "Cool";
    if (celsiusValue <= 28) return "Comfortable";
    if (celsiusValue <= 38) return "Warm";
    return "Hot";
  }, [celsiusValue]);

  const handleUnitChange = useCallback(
    (nextUnit: TemperatureUnit) => {
      if (nextUnit === sourceUnit) return;
      const currentVal =
        sourceUnit === "celsius"
          ? converted.c
          : sourceUnit === "fahrenheit"
            ? converted.f
            : converted.k;
      const nextVal =
        nextUnit === "celsius"
          ? converted.c
          : nextUnit === "fahrenheit"
            ? converted.f
            : converted.k;
      setSourceUnit(nextUnit);
      setRawInput(String(nextUnit === sourceUnit ? currentVal : nextVal));
    },
    [sourceUnit, converted]
  );

  const handleInputChange = useCallback((nextRaw: string) => {
    setRawInput(nextRaw);
  }, []);

  const handleApplyPreset = useCallback(
    (presetCelsius: number) => {
      const nextVals = convertFromCelsius(presetCelsius, effectiveDecimals);
      if (sourceUnit === "celsius") {
        setRawInput(String(nextVals.c));
      } else if (sourceUnit === "fahrenheit") {
        setRawInput(String(nextVals.f));
      } else {
        setRawInput(String(nextVals.k));
      }
    },
    [effectiveDecimals, sourceUnit]
  );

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

  const handleCopySummary = useCallback(async () => {
    const text = `${converted.c} °C = ${converted.f} °F = ${converted.k} K`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [converted]);

  const handleReset = useCallback(() => {
    setSourceUnit("celsius");
    setRawInput("25");
    setDecimals(2);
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
    sourceUnit,
    rawInput,
    converted,
    conditionLabel,
    decimals: effectiveDecimals,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleUnitChange,
    handleInputChange,
    handleApplyPreset,
    handleDecimalsChange,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}