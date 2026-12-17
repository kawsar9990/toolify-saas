"use client";

import{
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export interface UseColorPickerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function normalizeHex(raw: string): string {
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const [r, g, b] = cleaned.toLowerCase().split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return "#e11d48";
}

function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

function rgbToHsl({ r, g, b }: RgbColor): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) {
      h = ((gn - bn) / delta) % 6;
    } else if (max === gn) {
      h = (bn - rn) / delta + 2;
    } else {
      h = (rn - gn) / delta + 4;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function relativeLuminance({ r, g, b }: RgbColor): number {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatioAgainstWhite(rgb: RgbColor): string {
  const lum = relativeLuminance(rgb);
  const ratio = 1.05 / (lum + 0.05);
  return `${ratio.toFixed(2)}:1`;
}

const PRESET_COLORS = [
  "#e11d48",
  "#4f46e5",
  "#0284c7",
  "#0d9488",
  "#059669",
  "#2563eb",
];

export function useColorPicker(
  optionsOrBackHref: UseColorPickerOptions | string = "/categories/ai-coding"
) {
  const normalized = useMemo<UseColorPickerOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/ai-coding",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/ai-coding";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [hex, setHex] = useState<string>("#e11d48");
  const [hexInput, setHexInput] = useState<string>("#e11d48");
  const [savedSwatches, setSavedSwatches] = useState<string[]>([
    "#e11d48",
    "#4f46e5",
  ]);
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslString = useMemo(() => rgbToHsl(rgb), [rgb]);
  const whiteContrast = useMemo(() => contrastRatioAgainstWhite(rgb), [rgb]);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handlePickerChange = useCallback((nextHex: string) => {
    const clean = normalizeHex(nextHex);
    setHex(clean);
    setHexInput(clean);
  }, []);

  const handleHexTextChange = useCallback((raw: string) => {
    const withHash = raw.startsWith("#") ? raw : `#${raw}`;
    setHexInput(withHash);
    const cleaned = withHash.replace(/^#/, "");
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      setHex(`#${cleaned.toLowerCase()}`);
    }
  }, []);

  const handleHexBlur = useCallback(() => {
    const clean = normalizeHex(hexInput);
    setHex(clean);
    setHexInput(clean);
  }, [hexInput]);

  const handleCopyValue = useCallback(
    async (val: string, key: string, requiresPro = false) => {
      if (requiresPro && !isPro) {
        openUpgradePrompt();
        return;
      }
      try {
        await navigator.clipboard.writeText(val);
        setCopiedKey(key);
        window.setTimeout(() => {
          setCopiedKey((curr) => (curr === key ? "" : curr));
        }, 1500);
      } catch {

      }
    },
    [isPro, openUpgradePrompt]
  );

  const handleSaveSwatch = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setSavedSwatches((prev) => {
      if (prev.includes(hex)) return prev;
      return [hex, ...prev].slice(0, 8);
    });
  }, [isPro, openUpgradePrompt, hex]);

  const handleReset = useCallback(() => {
    setHex("#e11d48");
    setHexInput("#e11d48");
    setCopiedKey("");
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
    hex,
    hexInput,
    rgbString,
    hslString,
    whiteContrast,
    presets: PRESET_COLORS,
    savedSwatches,
    copiedKey,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handlePickerChange,
    handleHexTextChange,
    handleHexBlur,
    handleCopyValue,
    handleSaveSwatch,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}