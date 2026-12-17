"use client";

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export interface ScannedBarcodeItem {
  id: string;
  value: string;
  format: string;
  engine: "BarcodeDetector" | "ZXing";
  fileName: string;
  scannedAt: string;
}

export interface UseBarcodeScannerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

interface NativeBarcodeResult {
  rawValue?: string;
  format?: string;
}

interface NativeBarcodeDetectorInstance {
  detect: (
    image: HTMLCanvasElement | HTMLImageElement | ImageBitmap
  ) => Promise<NativeBarcodeResult[]>;
}

interface NativeBarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): NativeBarcodeDetectorInstance;
}

function formatNowTime(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Just now";
  }
}

function normalizeFormatLabel(rawFormat?: string): string {
  if (!rawFormat) return "BARCODE";
  return rawFormat.replace(/_/g, "-").toUpperCase();
}

function renderBarcodeToWhiteCanvas(file: File): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image file."));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const naturalW = img.naturalWidth || 1;
        const naturalH = img.naturalHeight || 1;
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(naturalW, naturalH));

        const drawW = Math.max(1, Math.round(naturalW * scale));
        const drawH = Math.max(1, Math.round(naturalH * scale));
        const quietZone = Math.max(24, Math.round(Math.min(drawW, drawH) * 0.08));

        const canvas = document.createElement("canvas");
        canvas.width = drawW + quietZone * 2;
        canvas.height = drawH + quietZone * 2;

        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          reject(new Error("Could not initialize canvas context."));
          return;
        }


        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, quietZone, quietZone, drawW, drawH);

        resolve(canvas);
      };
      img.onerror = () => reject(new Error("Could not load image."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

async function tryNativeBarcodeDetector(
  canvas: HTMLCanvasElement
): Promise<{ value: string; format: string } | null> {
  if (typeof window === "undefined") return null;
  const DetectorCtor = (
    window as unknown as { BarcodeDetector?: NativeBarcodeDetectorConstructor }
  ).BarcodeDetector;
  if (!DetectorCtor) return null;

  try {
    const detector = new DetectorCtor({
      formats: [
        "ean_13",
        "ean_8",
        "upc_a",
        "upc_e",
        "code_128",
        "code_39",
        "code_93",
        "codabar",
        "itf",
      ],
    });
    const results = await detector.detect(canvas);
    const match = results.find(
      (item) => typeof item.rawValue === "string" && item.rawValue.trim().length > 0
    );
    if (!match || !match.rawValue) return null;
    return {
      value: match.rawValue.trim(),
      format: normalizeFormatLabel(match.format),
    };
  } catch {
    return null;
  }
}

async function tryZxingDecoder(
  canvas: HTMLCanvasElement
): Promise<{ value: string; format: string } | null> {
  try {
    const { BrowserMultiFormatReader } = await import("@zxing/library");
    const reader = new BrowserMultiFormatReader();
    const dataUrl = canvas.toDataURL("image/png");
    const result = await reader.decodeFromImageUrl(dataUrl);
    const text = result.getText()?.trim();
    if (!text) return null;

    const formatName =
      typeof result.getBarcodeFormat === "function"
        ? String(result.getBarcodeFormat())
        : "BARCODE";

    return {
      value: text,
      format: normalizeFormatLabel(formatName),
    };
  } catch {
    return null;
  }
}

async function decodeBarcodeFromFile(
  file: File
): Promise<{ value: string; format: string; engine: "BarcodeDetector" | "ZXing" } | null> {
  const canvas = await renderBarcodeToWhiteCanvas(file);

  const nativeResult = await tryNativeBarcodeDetector(canvas);
  if (nativeResult) {
    return {
      ...nativeResult,
      engine: "BarcodeDetector",
    };
  }

  const zxingResult = await tryZxingDecoder(canvas);
  if (zxingResult) {
    return {
      ...zxingResult,
      engine: "ZXing",
    };
  }

  return null;
}

export function useBarcodeScanner(
  optionsOrBackHref: UseBarcodeScannerOptions | string = "/categories/qr-scanner"
) {
  const normalizedOptions = useMemo<UseBarcodeScannerOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return {
        backHref: optionsOrBackHref,
        isPro: false,
      };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/qr-scanner",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalizedOptions.backHref ?? "/categories/qr-scanner";
  const isPro = normalizedOptions.isPro ?? false;
  const onUpgradeClick = normalizedOptions.onUpgradeClick;

  const router = useRouter();

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDecoding, setIsDecoding] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [latestResult, setLatestResult] = useState<ScannedBarcodeItem | null>(
    null
  );
  const [history, setHistory] = useState<ScannedBarcodeItem[]>([]);
  const [copiedId, setCopiedId] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith("image/")
      );

      if (files.length === 0) {
        setError("Please select a valid barcode image (PNG, JPG, WEBP, SVG).");
        return;
      }

      if (!isPro && files.length > 1) {
        setError(
          "Free mode scans 1 image at a time. Upgrade to Pro for batch multi-image barcode scanning."
        );
      } else {
        setError("");
      }

      const targetFiles = isPro ? files : [files[0]];
      setIsDecoding(true);

      let decodedCount = 0;

      for (const file of targetFiles) {
        try {
          const decoded = await decodeBarcodeFromFile(file);
          if (decoded) {
            const entry: ScannedBarcodeItem = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              value: decoded.value,
              format: decoded.format,
              engine: decoded.engine,
              fileName: file.name,
              scannedAt: formatNowTime(),
            };
            setLatestResult(entry);
            if (isPro) {
              setHistory((prev) => [entry, ...prev].slice(0, 25));
            }
            decodedCount += 1;
          }
        } catch {
        }
      }

      setIsDecoding(false);

      if (decodedCount === 0) {
        setError(
          "Could not read a barcode from this image. Make sure the barcode lines are sharp and clear."
        );
      }
    },
    [isPro]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        void processFiles(e.target.files);
      }
      e.target.value = "";
    },
    [processFiles]
  );

  const handleDropFiles = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        void processFiles(e.dataTransfer.files);
      }
    },
    [processFiles]
  );

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleCopyValue = useCallback(async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? "" : curr));
      }, 1800);
    } catch {
    }
  }, []);

  const handleClearLatest = useCallback(() => {
    setLatestResult(null);
    setError("");
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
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
    fileInputRef,
    isDecoding,
    error,
    latestResult,
    history,
    copiedId,
    isPro,
    paidModalOpen,
    handleFileSelect,
    handleDropFiles,
    triggerFilePicker,
    handleCopyValue,
    handleClearLatest,
    handleClearHistory,
    handleBackClick,
    openUpgradePrompt,
    goToMembership,
    closePaidModal,
  };
}