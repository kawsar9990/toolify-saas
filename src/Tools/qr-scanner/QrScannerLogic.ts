"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type ScanMode = "camera" | "upload";
export type CameraFacing = "environment" | "user";

export interface ScannedQrItem {
  id: string;
  text: string;
  isUrl: boolean;
  source: "Camera" | "Image";
  fileName?: string;
  scannedAt: string;
}

export interface UseQrScannerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function checkIsValidUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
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

function decodeQrFromImageFile(file: File): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image file."));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(
          1,
          maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
        );
        const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          reject(new Error("Canvas context unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "attemptBoth",
        });
        resolve(code?.data ? code.data.trim() : null);
      };
      img.onerror = () => reject(new Error("Could not load selected image."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function useQrScanner(
  optionsOrBackHref: UseQrScannerOptions | string = "/categories/qr-scanner"
) {
  const normalizedOptions = useMemo<UseQrScannerOptions>(() => {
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

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<ScanMode>("camera");
  const [facingMode, setFacingMode] = useState<CameraFacing>("environment");
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraStarting, setCameraStarting] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");
  const [isDecodingImage, setIsDecodingImage] = useState<boolean>(false);

  const [latestResult, setLatestResult] = useState<ScannedQrItem | null>(null);
  const [history, setHistory] = useState<ScannedQrItem[]>([]);
  const [copiedId, setCopiedId] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const recordDecodedItem = useCallback(
    (text: string, source: "Camera" | "Image", fileName?: string) => {
      const item: ScannedQrItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text,
        isUrl: checkIsValidUrl(text),
        source,
        fileName,
        scannedAt: formatNowTime(),
      };
      setLatestResult(item);
      if (isPro) {
        setHistory((prev) => [item, ...prev].slice(0, 20));
      }
    },
    [isPro]
  );

  const startCamera = useCallback(
    async (requestedFacing: CameraFacing = facingMode) => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraError(
          "Camera is not available on this device or browser. Switch to Upload Image mode to scan from a photo."
        );
        return;
      }

      stopCamera();
      setCameraError("");
      setCameraStarting(true);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        streamRef.current = stream;

        const videoEl = videoRef.current;
        if (!videoEl) {
          stopCamera();
          return;
        }

        videoEl.srcObject = stream;
        await videoEl.play();
        setCameraActive(true);
        setCameraStarting(false);

        const scanLoop = () => {
          const v = videoRef.current;
          if (!v || !streamRef.current) return;

          if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
            let canvas = scanCanvasRef.current;
            if (!canvas) {
              canvas = document.createElement("canvas");
              scanCanvasRef.current = canvas;
            }
            const targetW = Math.min(720, v.videoWidth);
            const scale = targetW / v.videoWidth;
            const targetH = Math.max(1, Math.round(v.videoHeight * scale));

            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, targetW, targetH);
              const imgData = ctx.getImageData(0, 0, targetW, targetH);
              const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: "dontInvert",
              });

              if (decoded?.data) {
                const value = decoded.data.trim();
                stopCamera();
                recordDecodedItem(value, "Camera");
                return;
              }
            }
          }

          rafRef.current = requestAnimationFrame(scanLoop);
        };

        rafRef.current = requestAnimationFrame(scanLoop);
      } catch (err) {
        stopCamera();
        const message =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Camera permission was denied. Allow camera access in browser settings or use Upload Image."
            : "No camera found or camera is busy in another app. Use Upload Image to scan a QR photo.";
        setCameraError(message);
      }
    },
    [facingMode, recordDecodedItem, stopCamera]
  );

  const handleSwitchMode = useCallback(
    (nextMode: ScanMode) => {
      if (nextMode !== "camera") {
        stopCamera();
      }
      setCameraError("");
      setUploadError("");
      setMode(nextMode);
    },
    [stopCamera]
  );

  const handleToggleFacing = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    const nextFacing: CameraFacing =
      facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextFacing);
    if (cameraActive) {
      void startCamera(nextFacing);
    }
  }, [cameraActive, facingMode, isPro, openUpgradePrompt, startCamera]);

  const processImageFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith("image/")
      );

      if (files.length === 0) {
        setUploadError("Please choose a valid image file (PNG, JPG, WEBP).");
        return;
      }

      if (!isPro && files.length > 1) {
        setUploadError(
          "Free mode scans 1 image at a time. Upgrade to Pro for batch multi-image QR scanning."
        );
      } else {
        setUploadError("");
      }

      const targetFiles = isPro ? files : [files[0]];
      setIsDecodingImage(true);

      let foundCount = 0;
      for (const file of targetFiles) {
        try {
          const decodedText = await decodeQrFromImageFile(file);
          if (decodedText) {
            recordDecodedItem(decodedText, "Image", file.name);
            foundCount += 1;
          }
        } catch {
        }
      }

      setIsDecodingImage(false);

      if (foundCount === 0) {
        setUploadError(
          "No readable QR code found in the selected image. Try a clearer or cropped QR image."
        );
      }
    },
    [isPro, recordDecodedItem]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        void processImageFiles(e.target.files);
      }
      e.target.value = "";
    },
    [processImageFiles]
  );

  const handleDropFiles = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        void processImageFiles(e.dataTransfer.files);
      }
    },
    [processImageFiles]
  );

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleCopyText = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? "" : curr));
      }, 1800);
    } catch {
    }
  }, []);

  const handleClearResult = useCallback(() => {
    setLatestResult(null);
    setCameraError("");
    setUploadError("");
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const handleBackClick = useCallback(() => {
    stopCamera();
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref, stopCamera]);

  const goToMembership = useCallback(() => {
    stopCamera();
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router, stopCamera]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    videoRef,
    fileInputRef,
    mode,
    facingMode,
    cameraActive,
    cameraStarting,
    cameraError,
    uploadError,
    isDecodingImage,
    latestResult,
    history,
    copiedId,
    isPro,
    paidModalOpen,
    handleSwitchMode,
    startCamera,
    stopCamera,
    handleToggleFacing,
    handleFileSelect,
    handleDropFiles,
    triggerFilePicker,
    handleCopyText,
    handleClearResult,
    handleClearHistory,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}