"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type OutputFormat = "image/jpeg" | "image/webp";
export type MaxDimensionOption = "original" | "1920" | "1280" | "800";

export interface CompressedImageResult {
  fileName: string;
  baseName: string;
  originalBytes: number;
  compressedBytes: number;
  originalSizeLabel: string;
  compressedSizeLabel: string;
  savedPercent: number;
  width: number;
  height: number;
  mimeType: OutputFormat;
  extension: "jpg" | "webp";
  blob: Blob;
  previewUrl: string;
}

export interface UseImageCompressorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function readImageDimensions(
  source: Blob
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 0,
        height: img.naturalHeight || 0,
      });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image dimensions."));
    };
    img.src = url;
  });
}

export function useImageCompressor(
  optionsOrBackHref: UseImageCompressorOptions | string = "/category/image-design"
) {
  const normalized = useMemo<UseImageCompressorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/image-design",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/image-design";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [qualityPercent, setQualityPercent] = useState<number>(75);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [maxDimension, setMaxDimension] = useState<MaxDimensionOption>("original");
  const [customName, setCustomName] = useState<string>("");
  const [result, setResult] = useState<CompressedImageResult | null>(null);
  const [compressing, setCompressing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const sourceFileRef = useRef<File | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const clearPreviewUrl = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPreviewUrl();
    };
  }, [clearPreviewUrl]);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const runCompression = useCallback(
    async (
      file: File,
      nextQuality: number,
      nextFormat: OutputFormat,
      nextDimension: MaxDimensionOption
    ) => {
      setErrorMessage("");
      setCompressing(true);

      try {
        const activeQuality = isPro
          ? Math.max(20, Math.min(95, nextQuality))
          : Math.max(50, Math.min(90, nextQuality));

        const effectiveDimension: MaxDimensionOption = isPro
          ? nextDimension
          : "original";

        const maxWidthOrHeight =
          effectiveDimension === "original"
            ? undefined
            : Number(effectiveDimension);

        const compressedBlob = await imageCompression(file, {
          useWebWorker: true,
          initialQuality: activeQuality / 100,
          fileType: nextFormat,
          ...(maxWidthOrHeight ? { maxWidthOrHeight } : {}),
        });

        const dims = await readImageDimensions(compressedBlob);
        const baseName =
          file.name.replace(/\.[^.]+$/i, "").trim() || "compressed-image";
        const extension: "jpg" | "webp" =
          nextFormat === "image/webp" ? "webp" : "jpg";

        clearPreviewUrl();
        const previewUrl = URL.createObjectURL(compressedBlob);
        previewUrlRef.current = previewUrl;

        const originalBytes = file.size;
        const compressedBytes = compressedBlob.size;
        const savedPercent =
          originalBytes > 0
            ? Math.max(
                0,
                Math.round(((originalBytes - compressedBytes) / originalBytes) * 100)
              )
            : 0;

        setCustomName((prev) => prev || `${baseName}-compressed`);
        setResult({
          fileName: file.name,
          baseName,
          originalBytes,
          compressedBytes,
          originalSizeLabel: formatBytes(originalBytes),
          compressedSizeLabel: formatBytes(compressedBytes),
          savedPercent,
          width: dims.width,
          height: dims.height,
          mimeType: nextFormat,
          extension,
          blob: compressedBlob,
          previewUrl,
        });
      } catch {
        setErrorMessage(
          "Could not compress this image. Please try a valid PNG, JPG, or WebP file."
        );
      } finally {
        setCompressing(false);
      }
    },
    [isPro, clearPreviewUrl]
  );

  const handleFileSelect = useCallback(
    async (file: File | null | undefined) => {
      if (!file) {
        setErrorMessage("Please choose an image file.");
        return;
      }

      if (!file.type.startsWith("image/")) {
        setErrorMessage("Please select a valid image file (JPG, PNG, WebP).");
        return;
      }

      sourceFileRef.current = file;
      setCustomName("");
      await runCompression(file, qualityPercent, format, maxDimension);
    },
    [runCompression, qualityPercent, format, maxDimension]
  );

  const handleQualityChange = useCallback(
    async (value: number) => {
      setQualityPercent(value);
      if (sourceFileRef.current) {
        await runCompression(
          sourceFileRef.current,
          value,
          format,
          maxDimension
        );
      }
    },
    [runCompression, format, maxDimension]
  );

  const handleFormatChange = useCallback(
    async (nextFormat: OutputFormat) => {
      setFormat(nextFormat);
      if (sourceFileRef.current) {
        await runCompression(
          sourceFileRef.current,
          qualityPercent,
          nextFormat,
          maxDimension
        );
      }
    },
    [runCompression, qualityPercent, maxDimension]
  );

  const handleDimensionChange = useCallback(
    async (nextDim: MaxDimensionOption) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setMaxDimension(nextDim);
      if (sourceFileRef.current) {
        await runCompression(
          sourceFileRef.current,
          qualityPercent,
          format,
          nextDim
        );
      }
    },
    [isPro, openUpgradePrompt, runCompression, qualityPercent, format]
  );

  const handleDownload = useCallback(() => {
    if (!result || typeof document === "undefined") return;

    const rawName =
      isPro && customName.trim()
        ? customName.trim()
        : `${result.baseName}-compressed`;
    const safeName =
      rawName.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "compressed-image";

    const url = URL.createObjectURL(result.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeName}.${result.extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [result, isPro, customName]);

  const handleCopySummary = useCallback(async () => {
    if (!result) return;
    const summary = `${result.fileName} -> ${result.compressedSizeLabel} (Saved ${result.savedPercent}% from ${result.originalSizeLabel}, ${result.width}x${result.height}px)`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result]);

  const handleReset = useCallback(() => {
    clearPreviewUrl();
    sourceFileRef.current = null;
    setResult(null);
    setCustomName("");
    setQualityPercent(75);
    setFormat("image/jpeg");
    setMaxDimension("original");
    setErrorMessage("");
    setCopied(false);
  }, [clearPreviewUrl]);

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
    qualityPercent,
    format,
    maxDimension,
    customName,
    setCustomName,
    result,
    compressing,
    errorMessage,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleFileSelect,
    handleQualityChange,
    handleFormatChange,
    handleDimensionChange,
    handleDownload,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}