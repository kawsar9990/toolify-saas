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

export type PdfOrientation = "portrait" | "landscape";

export interface SelectedPdfImage {
  id: string;
  name: string;
  previewUrl: string;
  width: number;
  height: number;
  sizeLabel: string;
}

export interface UseImageToPdfOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function sanitizePdfBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^.]+$/i, "").trim();
  const safe = withoutExt
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return safe || "images-to-pdf";
}

function readImageDimensions(
  dataUrl: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 1,
        height: img.naturalHeight || 1,
      });
    };
    img.onerror = () => reject(new Error("Could not read image dimensions."));
    img.src = dataUrl;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid file data."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export function useImageToPdf(
  optionsOrBackHref: UseImageToPdfOptions | string = "/categories/pdf-document"
) {
  const normalizedOptions = useMemo<UseImageToPdfOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return {
        backHref: optionsOrBackHref,
        isPro: false,
      };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/pdf-document",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalizedOptions.backHref ?? "/categories/pdf-document";
  const isPro = normalizedOptions.isPro ?? false;
  const onUpgradeClick = normalizedOptions.onUpgradeClick;

  const router = useRouter();

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [images, setImages] = useState<SelectedPdfImage[]>([]);
  const [orientation, setOrientation] = useState<PdfOrientation>("portrait");
  const [highQuality, setHighQuality] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const activeHighQuality = isPro && highQuality;
  const freeImageLimit = 3;

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((file) =>
        file.type.startsWith("image/")
      );

      if (files.length === 0) {
        setError("Please select valid image files (PNG, JPG, WEBP).");
        return;
      }

      setError("");

      const allowedCount = isPro
        ? files.length
        : Math.max(0, freeImageLimit - images.length);

      if (!isPro && allowedCount === 0) {
        setError(
          `Free mode previews up to ${freeImageLimit} images. Upgrade to Pro for unlimited images & PDF download.`
        );
        openUpgradePrompt();
        return;
      }

      const targetFiles = isPro ? files : files.slice(0, allowedCount);
      const nextItems: SelectedPdfImage[] = [];

      for (let i = 0; i < targetFiles.length; i++) {
        const file = targetFiles[i];
        try {
          const dataUrl = await readFileAsDataUrl(file);
          const dims = await readImageDimensions(dataUrl);
          nextItems.push({
            id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            previewUrl: dataUrl,
            width: dims.width,
            height: dims.height,
            sizeLabel: formatBytes(file.size),
          });
        } catch {
        }
      }

      setImages((prev) => {
        const combined = [...prev, ...nextItems];
        return isPro ? combined : combined.slice(0, freeImageLimit);
      });

      if (!isPro && files.length > targetFiles.length) {
        setError(
          `Free preview shows up to ${freeImageLimit} images. Upgrade to Pro to unlock PDF download & unlimited pages.`
        );
      }
    },
    [images.length, isPro, openUpgradePrompt]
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

  const handleRemoveImage = useCallback((id: string) => {
    setImages((prev) => prev.filter((item) => item.id !== id));
    setError("");
  }, []);

  const handleMoveImage = useCallback((index: number, direction: -1 | 1) => {
    setImages((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }, []);

  const handleToggleOrientation = useCallback(() => {
    setOrientation((prev) => (prev === "portrait" ? "landscape" : "portrait"));
  }, []);

  const handleToggleHighQuality = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setHighQuality((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const handleGenerateAndDownloadPdf = useCallback(async () => {
    if (images.length === 0) {
      setError("Please add at least one image first.");
      return;
    }

  
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    setError("");
    setIsGenerating(true);

    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation,
        unit: "pt",
        format: "a4",
        compress: !activeHighQuality,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 24;
      const usableWidth = Math.max(100, pageWidth - margin * 2);
      const usableHeight = Math.max(100, pageHeight - margin * 2);

      for (let i = 0; i < images.length; i++) {
        if (i > 0) {
          doc.addPage("a4", orientation);
        }

        const item = images[i];
        const ratio = Math.min(
          usableWidth / item.width,
          usableHeight / item.height
        );
        const drawWidth = item.width * ratio;
        const drawHeight = item.height * ratio;
        const offsetX = (pageWidth - drawWidth) / 2;
        const offsetY = (pageHeight - drawHeight) / 2;

        const imgFormat = item.previewUrl.startsWith("data:image/jpeg")
          ? "JPEG"
          : item.previewUrl.startsWith("data:image/webp")
            ? "WEBP"
            : "PNG";

        doc.addImage(
          item.previewUrl,
          imgFormat,
          offsetX,
          offsetY,
          drawWidth,
          drawHeight,
          undefined,
          activeHighQuality ? "SLOW" : "MEDIUM"
        );
      }

      const baseName = sanitizePdfBaseName(images[0]?.name ?? "images-to-pdf");
      doc.save(`${baseName}.pdf`);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? `PDF generation error: ${err.message}`
          : "Could not generate PDF. Please try again.";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  }, [activeHighQuality, images, isPro, openUpgradePrompt, orientation]);

  const handleResetAll = useCallback(() => {
    setImages([]);
    setError("");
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
    images,
    orientation,
    highQuality: activeHighQuality,
    isGenerating,
    error,
    isPro,
    freeImageLimit,
    paidModalOpen,
    handleFileSelect,
    handleDropFiles,
    triggerFilePicker,
    handleRemoveImage,
    handleMoveImage,
    handleToggleOrientation,
    handleToggleHighQuality,
    handleGenerateAndDownloadPdf,
    handleResetAll,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}