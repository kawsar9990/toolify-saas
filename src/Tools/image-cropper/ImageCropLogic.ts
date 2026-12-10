"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getUserQuotaStatus } from "@/app/actions/quota";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type DragMode =
  | "move"
  | "resize-br"
  | "resize-tl"
  | "resize-tr"
  | "resize-bl"
  | null;

export interface UseImageCropperOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

async function createBlurredFreeCropBlob(dataUrl: string): Promise<Blob> {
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
  ctx.filter = "blur(2.2px)";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to render free cropped image"));
    }, "image/png");
  });
}

async function createSharpProCropBlob(dataUrl: string): Promise<Blob> {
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

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to render Pro cropped image"));
    }, "image/png");
  });
}

export function useImageCropper(
  optionsOrBackHref: UseImageCropperOptions | string = "/categories/image-tools"
) {
  const options: UseImageCropperOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/image-tools";
  const propIsPro = options.isPro ?? false;

  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [syncedProStatus, setSyncedProStatus] = useState<{
    user: typeof user;
    isPro: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function syncProStatus() {
      if (authLoading) return;

      if (!user) return;

      try {
        const status = await getUserQuotaStatus();
        if (active) {
          setSyncedProStatus({ user, isPro: Boolean(status.isPro) });
        }
      } catch {
      }
    }

    syncProStatus();
    return () => {
      active = false;
    };
  }, [user, authLoading, propIsPro]);

  const isPro = authLoading
    ? propIsPro
    : !user
      ? false
      : syncedProStatus?.user === user
        ? syncedProStatus.isPro
        : propIsPro;

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [imageSrc, setImageSrc] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [cropRect, setCropRect] = useState<CropRect>({
    x: 30,
    y: 30,
    width: 180,
    height: 140,
  });

  const [isSavedPreviewOpen, setIsSavedPreviewOpen] = useState<boolean>(false);
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string>("");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const dragModeRef = useRef<DragMode>(null);
  const startPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const startRectRef = useRef<CropRect>({ x: 30, y: 30, width: 180, height: 140 });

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

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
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
      setIsSavedPreviewOpen(false);
      setCroppedPreviewUrl("");
      setIsDownloadMenuOpen(false);
      setPaidModalOpen(false);
      setStatusMessage("");
      setCropRect({
        x: 32,
        y: 32,
        width: 180,
        height: 140,
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleResetImage = useCallback(() => {
    setImageSrc("");
    setFileName("");
    setIsSavedPreviewOpen(false);
    setCroppedPreviewUrl("");
    setIsDownloadMenuOpen(false);
    setPaidModalOpen(false);
    setStatusMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const getPointerPosition = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    },
    []
  );

  const startInteraction = useCallback(
    (mode: DragMode, clientX: number, clientY: number) => {
      if (!imageSrc) return;
      dragModeRef.current = mode;
      startPointerRef.current = getPointerPosition(clientX, clientY);
      startRectRef.current = { ...cropRect };
    },
    [cropRect, getPointerPosition, imageSrc]
  );

  const moveInteraction = useCallback(
    (clientX: number, clientY: number) => {
      const mode = dragModeRef.current;
      if (!mode || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const maxW = containerRect.width;
      const maxH = containerRect.height;
      const minSize = 48;

      const current = getPointerPosition(clientX, clientY);
      const dx = current.x - startPointerRef.current.x;
      const dy = current.y - startPointerRef.current.y;
      const init = startRectRef.current;

      if (mode === "move") {
        const nextX = Math.max(0, Math.min(maxW - init.width, init.x + dx));
        const nextY = Math.max(0, Math.min(maxH - init.height, init.y + dy));
        setCropRect({
          x: nextX,
          y: nextY,
          width: init.width,
          height: init.height,
        });
        return;
      }

      if (mode === "resize-br") {
        const nextW = Math.max(minSize, Math.min(maxW - init.x, init.width + dx));
        const nextH = Math.max(minSize, Math.min(maxH - init.y, init.height + dy));
        setCropRect({ ...init, width: nextW, height: nextH });
        return;
      }

      if (mode === "resize-tl") {
        const clampedX = Math.max(
          0,
          Math.min(init.x + init.width - minSize, init.x + dx)
        );
        const clampedY = Math.max(
          0,
          Math.min(init.y + init.height - minSize, init.y + dy)
        );
        setCropRect({
          x: clampedX,
          y: clampedY,
          width: init.x + init.width - clampedX,
          height: init.y + init.height - clampedY,
        });
        return;
      }

      if (mode === "resize-tr") {
        const clampedY = Math.max(
          0,
          Math.min(init.y + init.height - minSize, init.y + dy)
        );
        const nextW = Math.max(minSize, Math.min(maxW - init.x, init.width + dx));
        setCropRect({
          x: init.x,
          y: clampedY,
          width: nextW,
          height: init.y + init.height - clampedY,
        });
        return;
      }

      if (mode === "resize-bl") {
        const clampedX = Math.max(
          0,
          Math.min(init.x + init.width - minSize, init.x + dx)
        );
        const nextH = Math.max(minSize, Math.min(maxH - init.y, init.height + dy));
        setCropRect({
          x: clampedX,
          y: init.y,
          width: init.x + init.width - clampedX,
          height: nextH,
        });
      }
    },
    [getPointerPosition]
  );

  const endInteraction = useCallback(() => {
    dragModeRef.current = null;
  }, []);

  const buildCroppedDataUrl = useCallback((): string => {
    const img = imgRef.current;
    const container = containerRef.current;
    if (!img || !container) return "";

    const containerRect = container.getBoundingClientRect();
    const scaleX = img.naturalWidth / containerRect.width;
    const scaleY = img.naturalHeight / containerRect.height;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(cropRect.width * scaleX));
    canvas.height = Math.max(1, Math.round(cropRect.height * scaleY));

    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    ctx.drawImage(
      img,
      cropRect.x * scaleX,
      cropRect.y * scaleY,
      cropRect.width * scaleX,
      cropRect.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL("image/png");
  }, [cropRect]);

  const handleSaveCrop = useCallback(() => {
    if (!imageSrc) return;
    const preview = buildCroppedDataUrl();
    if (!preview) {
      setStatusMessage("Could not save cropped image. Please try again.");
      return;
    }
    setCroppedPreviewUrl(preview);
    setIsSavedPreviewOpen(true);
    setStatusMessage("Crop saved! Ready to download.");
  }, [buildCroppedDataUrl, imageSrc]);

  const toggleDownloadMenu = useCallback(() => {
    if (!imageSrc) return;
    setIsDownloadMenuOpen((prev) => !prev);
  }, [imageSrc]);

  const saveBlob = useCallback(
    (blob: Blob, suffix: string) => {
      const objectUrl = URL.createObjectURL(blob);
      const base = (fileName || "cropped-image")
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9-_]/g, "_")
        .slice(0, 24);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${base || "crop"}-${suffix}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      setIsDownloadMenuOpen(false);
    },
    [fileName]
  );

  const downloadFreeCrop = useCallback(async () => {
    if (!imageSrc) return;
    const sourceDataUrl = croppedPreviewUrl || buildCroppedDataUrl();
    if (!sourceDataUrl) return;

    setIsDownloading(true);
    setStatusMessage("");

    try {
      const blurredBlob = await createBlurredFreeCropBlob(sourceDataUrl);
      saveBlob(blurredBlob, "free-standard");
    } catch {
      setStatusMessage("Could not download cropped image right now.");
    } finally {
      setIsDownloading(false);
    }
  }, [imageSrc, croppedPreviewUrl, buildCroppedDataUrl, saveBlob]);

  const downloadProCrop = useCallback(async () => {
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

    const sourceDataUrl = croppedPreviewUrl || buildCroppedDataUrl();
    if (!sourceDataUrl) return;

    setIsDownloading(true);
    setStatusMessage("");

    try {
      const sharpBlob = await createSharpProCropBlob(sourceDataUrl);
      saveBlob(sharpBlob, "pro-hd");
    } catch {
      setStatusMessage("Could not download HD cropped image right now.");
    } finally {
      setIsDownloading(false);
    }
  }, [
    imageSrc,
    isPro,
    options,
    croppedPreviewUrl,
    buildCroppedDataUrl,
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
    cropRect,
    isSavedPreviewOpen,
    croppedPreviewUrl,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    paidModalOpen,
    statusMessage,
    containerRef,
    imgRef,
    fileInputRef,
    handleBackClick,
    openUploadPicker,
    handleFileChange,
    handleResetImage,
    startInteraction,
    moveInteraction,
    endInteraction,
    handleSaveCrop,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeCrop,
    downloadProCrop,
    goToMembership,
    closePaidModal,
  };
}