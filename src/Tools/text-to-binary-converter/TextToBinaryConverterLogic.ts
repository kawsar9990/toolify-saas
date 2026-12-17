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

export type BinaryMode = "encode" | "decode";
export type BinarySeparator = "space" | "newline" | "none";
export type BitWidthOption = 8 | 16;

export interface UseTextToBinaryConverterOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_SAMPLE_TEXT = "Hello Toolify!";

function getSeparatorChars(sep: BinarySeparator): string {
  if (sep === "newline") return "\n";
  if (sep === "none") return "";
  return " ";
}

export function encodeTextToBinary(
  input: string,
  separator: BinarySeparator = "space",
  bitWidth: BitWidthOption = 8
): string {
  if (!input) return "";
  const sep = getSeparatorChars(separator);

  if (bitWidth === 16) {
    const units: string[] = [];
    for (let i = 0; i < input.length; i += 1) {
      units.push(input.charCodeAt(i).toString(2).padStart(16, "0"));
    }
    return units.join(sep);
  }

  const encoder = new TextEncoder();
  const bytes = encoder.encode(input);
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += 1) {
    parts.push(bytes[i].toString(2).padStart(8, "0"));
  }
  return parts.join(sep);
}

export function decodeBinaryToText(
  binaryInput: string,
  bitWidth: BitWidthOption = 8
): { text: string; error: string } {
  const cleaned = binaryInput.trim();
  if (!cleaned) {
    return { text: "", error: "" };
  }

  const tokens = cleaned.split(/[\s,]+/).filter(Boolean);


  let chunks: string[] = tokens;
  if (tokens.length === 1 && tokens[0].length >= bitWidth) {
    const raw = tokens[0];
    if (raw.length % bitWidth !== 0) {
      return {
        text: "",
        error: `Binary string length must be a multiple of ${bitWidth} bits.`,
      };
    }
    chunks = [];
    for (let i = 0; i < raw.length; i += bitWidth) {
      chunks.push(raw.slice(i, i + bitWidth));
    }
  }

  for (const chunk of chunks) {
    if (!/^[01]+$/.test(chunk)) {
      return {
        text: "",
        error: "Invalid binary token found. Use only 0 and 1 digits.",
      };
    }
  }

  try {
    if (bitWidth === 16) {
      const charCodes = chunks.map((bin) => {
        const val = parseInt(bin, 2);
        if (!Number.isFinite(val) || val > 0xffff) {
          throw new Error("16-bit value out of range");
        }
        return val;
      });
      return { text: String.fromCharCode(...charCodes), error: "" };
    }

    const bytes = new Uint8Array(chunks.length);
    for (let i = 0; i < chunks.length; i += 1) {
      const val = parseInt(chunks[i], 2);
      if (!Number.isFinite(val) || val > 255) {
        return {
          text: "",
          error: "8-bit byte value must be between 0 and 255.",
        };
      }
      bytes[i] = val;
    }

    const decoder = new TextDecoder("utf-8", { fatal: false });
    return { text: decoder.decode(bytes), error: "" };
  } catch {
    return {
      text: "",
      error: "Could not decode binary sequence.",
    };
  }
}

export function useTextToBinaryConverter(
  optionsOrBackHref:
    | UseTextToBinaryConverterOptions
    | string = "/category/device-tools"
) {
  const normalized = useMemo<UseTextToBinaryConverterOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/device-tools",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/device-tools";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [mode, setMode] = useState<BinaryMode>("encode");
  const [sourceText, setSourceText] = useState<string>(DEFAULT_SAMPLE_TEXT);
  const [separator, setSeparator] = useState<BinarySeparator>("space");
  const [bitWidth, setBitWidth] = useState<BitWidthOption>(8);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveMode: BinaryMode = !isPro && mode === "decode" ? "encode" : mode;
  const effectiveSeparator: BinarySeparator = isPro ? separator : "space";
  const effectiveBitWidth: BitWidthOption = isPro ? bitWidth : 8;

  const handleModeChange = useCallback(
    (nextMode: BinaryMode) => {
      if (!isPro && nextMode === "decode") {
        openUpgradePrompt();
        return;
      }
      if (nextMode === effectiveMode) return;

      if (nextMode === "decode") {
        const encoded = encodeTextToBinary(
          sourceText,
          effectiveSeparator,
          effectiveBitWidth
        );
        setSourceText(encoded);
      } else {
        const decoded = decodeBinaryToText(sourceText, effectiveBitWidth);
        if (!decoded.error && decoded.text) {
          setSourceText(decoded.text);
        }
      }
      setMode(nextMode);
    },
    [isPro, openUpgradePrompt, effectiveMode, sourceText, effectiveSeparator, effectiveBitWidth]
  );

  const handleSeparatorChange = useCallback(
    (nextSep: BinarySeparator) => {
      if (!isPro && nextSep !== "space") {
        openUpgradePrompt();
        return;
      }
      setSeparator(nextSep);
    },
    [isPro, openUpgradePrompt]
  );

  const handleBitWidthChange = useCallback(
    (nextWidth: BitWidthOption) => {
      if (!isPro && nextWidth !== 8) {
        openUpgradePrompt();
        return;
      }
      setBitWidth(nextWidth);
    },
    [isPro, openUpgradePrompt]
  );

  const conversionOutput = useMemo(() => {
    if (effectiveMode === "decode") {
      const res = decodeBinaryToText(sourceText, effectiveBitWidth);
      return { output: res.text, error: res.error };
    }
    return {
      output: encodeTextToBinary(
        sourceText,
        effectiveSeparator,
        effectiveBitWidth
      ),
      error: "",
    };
  }, [effectiveMode, sourceText, effectiveSeparator, effectiveBitWidth]);

  const bitCount = useMemo(() => {
    const textToMeasure =
      effectiveMode === "encode" ? conversionOutput.output : sourceText;
    return textToMeasure.replace(/[^01]/g, "").length;
  }, [effectiveMode, conversionOutput.output, sourceText]);

  const handleCopyOutput = useCallback(async () => {
    if (!conversionOutput.output) return;
    try {
      await navigator.clipboard.writeText(conversionOutput.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [conversionOutput.output]);

  const handleReset = useCallback(() => {
    setMode("encode");
    setSourceText(DEFAULT_SAMPLE_TEXT);
    setSeparator("space");
    setBitWidth(8);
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
    mode: effectiveMode,
    sourceText,
    setSourceText,
    output: conversionOutput.output,
    error: conversionOutput.error,
    bitCount,
    separator: effectiveSeparator,
    bitWidth: effectiveBitWidth,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleModeChange,
    handleSeparatorChange,
    handleBitWidthChange,
    handleCopyOutput,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}