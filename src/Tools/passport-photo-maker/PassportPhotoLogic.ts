"use client";

import React, {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type PassportPresetKey = "35x45mm" | "2x2in" | "40x50mm";

export interface PassportPreset {
  key: PassportPresetKey;
  label: string;
  subLabel: string;
  aspectRatio: number;
  freeWidth: number;
  freeHeight: number;
  proWidth: number;
  proHeight: number;
  isProOnly?: boolean;
}

export const PASSPORT_PRESETS: PassportPreset[] = [
  {
    key: "35x45mm",
    label: "35 × 45 mm",
    subLabel: "Standard",
    aspectRatio: 35 / 45,
    freeWidth: 413,
    freeHeight: 531,
    proWidth: 827,
    proHeight: 1063,
    isProOnly: false,
  },
  {
    key: "2x2in",
    label: "2 × 2 inch",
    subLabel: "US / Visa Square",
    aspectRatio: 1,
    freeWidth: 400,
    freeHeight: 400,
    proWidth: 600,
    proHeight: 600,
    isProOnly: true,
  },
  {
    key: "40x50mm",
    label: "40 × 50 mm",
    subLabel: "ID / Custom Portrait",
    aspectRatio: 40 / 50,
    freeWidth: 400,
    freeHeight: 500,
    proWidth: 800,
    proHeight: 1000,
    isProOnly: true,
  },
];

export interface UsePassportPhotoOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

async function createFreePassportBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  const sourceBlob = await res.blob();

  if (typeof document === "undefined") {
    return sourceBlob;
  }

  const bitmap = await createImageBitmap(sourceBlob);
  const canvas = document.createElement("canvas");

  const freeScale = 0.6;
  canvas.width = Math.max(1, Math.round(bitmap.width * freeScale));
  canvas.height = Math.max(1, Math.round(bitmap.height * freeScale));

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return sourceBlob;
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to render free passport photo"));
    }, "image/png");
  });
}

async function createProPassportBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  const sourceBlob = await res.blob();

  if (typeof document === "undefined") {
    return sourceBlob;
  }

  const bitmap = await createImageBitmap(sourceBlob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return sourceBlob;
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to render Pro HD passport photo"));
    }, "image/png");
  });
}

export function usePassportPhoto(
  optionsOrBackHref: UsePassportPhotoOptions | string = "/categories/image-design"
) {
  const options: UsePassportPhotoOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/image-design";
  const propIsPro = options.isPro ?? false;

  const router = useRouter();
  const isPro = propIsPro;

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [imageSrc, setImageSrc] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [selectedPresetKey, setSelectedPresetKey] =
    useState<PassportPresetKey>("35x45mm");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSavedPreviewOpen, setIsSavedPreviewOpen] = useState<boolean>(false);
  const [generatedPreviewUrl, setGeneratedPreviewUrl] = useState<string>("");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const imgElementRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePreset =
    PASSPORT_PRESETS.find((p) => p.key === selectedPresetKey) ??
    PASSPORT_PRESETS[0];

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const openUploadPicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        setStatusMessage("Please select a valid image file (PNG, JPG, WEBP).");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        setImageSrc(result);
        setFileName(file.name);
        setSelectedPresetKey("35x45mm");
        setIsSavedPreviewOpen(false);
        setGeneratedPreviewUrl("");
        setIsDownloadMenuOpen(false);
        setPaidModalOpen(false);
        setStatusMessage("Photo uploaded. Click Generate to make passport size.");
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleSelectPreset = useCallback(
    (preset: PassportPreset) => {
      if (preset.isProOnly && !isPro) {
        setIsDownloadMenuOpen(false);
        if (options.onUpgradeClick) {
          options.onUpgradeClick();
          return;
        }
        setPaidModalOpen(true);
        return;
      }
      setSelectedPresetKey(preset.key);
      setIsSavedPreviewOpen(false);
      setGeneratedPreviewUrl("");
      setStatusMessage(`Preset set to ${preset.label}. Click Generate.`);
    },
    [isPro, options]
  );

  const handleResetImage = useCallback(() => {
    setImageSrc("");
    setFileName("");
    setSelectedPresetKey("35x45mm");
    setIsGenerating(false);
    setIsSavedPreviewOpen(false);
    setGeneratedPreviewUrl("");
    setIsDownloadMenuOpen(false);
    setPaidModalOpen(false);
    setStatusMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const buildPassportDataUrl = useCallback(async (): Promise<string> => {
    if (!imageSrc) return "";

    const res = await fetch(imageSrc);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);

    const targetWidth = isPro ? activePreset.proWidth : activePreset.freeWidth;
    const targetHeight = isPro ? activePreset.proHeight : activePreset.freeHeight;
    const targetRatio = targetWidth / targetHeight;

    const srcW = bitmap.width;
    const srcH = bitmap.height;
    const srcRatio = srcW / srcH;

    let cropW = srcW;
    let cropH = srcH;
    let cropX = 0;
    let cropY = 0;

    if (srcRatio > targetRatio) {
      cropW = srcH * targetRatio;
      cropX = (srcW - cropW) / 2;
    } else {
      cropH = srcW / targetRatio;
      cropY = Math.max(0, (srcH - cropH) * 0.25);
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return "";
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      bitmap,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      targetWidth,
      targetHeight
    );

    bitmap.close();
    return canvas.toDataURL("image/png");
  }, [activePreset, imageSrc, isPro]);

  const handleGeneratePassport = useCallback(async () => {
    if (!imageSrc || isGenerating) return;

    setIsGenerating(true);
    setStatusMessage("");
    setIsDownloadMenuOpen(false);

    try {
      const previewUrl = await buildPassportDataUrl();
      if (!previewUrl) {
        setStatusMessage("Could not generate passport size photo.");
        return;
      }
      setGeneratedPreviewUrl(previewUrl);
      setIsSavedPreviewOpen(true);
      setStatusMessage(
        `Passport photo (${activePreset.label}) generated. Ready to download.`
      );
    } catch {
      setStatusMessage("Failed to process image. Please try another photo.");
    } finally {
      setIsGenerating(false);
    }
  }, [activePreset.label, buildPassportDataUrl, imageSrc, isGenerating]);

  const toggleDownloadMenu = useCallback(() => {
    if (!imageSrc) return;
    setIsDownloadMenuOpen((prev) => !prev);
  }, [imageSrc]);

  const saveBlob = useCallback(
    (blob: Blob, suffix: string) => {
      const objectUrl = URL.createObjectURL(blob);
      const base = (fileName || "passport-photo")
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9-_]/g, "_")
        .slice(0, 24);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${base || "passport"}-${activePreset.key}-${suffix}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      setIsDownloadMenuOpen(false);
    },
    [activePreset.key, fileName]
  );

  const downloadFreePassport = useCallback(async () => {
    if (!imageSrc) return;
    const sourceDataUrl = generatedPreviewUrl || (await buildPassportDataUrl());
    if (!sourceDataUrl) return;

    setIsDownloading(true);
    setStatusMessage("");

    try {
      const freeBlob = await createFreePassportBlob(sourceDataUrl);
      saveBlob(freeBlob, "free-standard");
    } catch {
      setStatusMessage("Could not download free passport photo right now.");
    } finally {
      setIsDownloading(false);
    }
  }, [buildPassportDataUrl, generatedPreviewUrl, imageSrc, saveBlob]);

  const downloadProPassport = useCallback(async () => {
    if (!imageSrc) return;

    if (!isPro) {
      setIsDownloadMenuOpen(false);
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }

    const sourceDataUrl = generatedPreviewUrl || (await buildPassportDataUrl());
    if (!sourceDataUrl) return;

    setIsDownloading(true);
    setStatusMessage("");

    try {
      const proBlob = await createProPassportBlob(sourceDataUrl);
      saveBlob(proBlob, "pro-hd");
    } catch {
      setStatusMessage("Could not download Pro HD passport photo right now.");
    } finally {
      setIsDownloading(false);
    }
  }, [
    buildPassportDataUrl,
    generatedPreviewUrl,
    imageSrc,
    isPro,
    options,
    saveBlob,
  ]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    imageSrc,
    fileName,
    presets: PASSPORT_PRESETS,
    activePreset,
    selectedPresetKey,
    isGenerating,
    isSavedPreviewOpen,
    generatedPreviewUrl,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    paidModalOpen,
    statusMessage,
    imgElementRef,
    fileInputRef,
    handleBackClick,
    openUploadPicker,
    handleFileChange,
    handleSelectPreset,
    handleResetImage,
    handleGeneratePassport,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreePassport,
    downloadProPassport,
    goToMembership,
    closePaidModal,
  };
}