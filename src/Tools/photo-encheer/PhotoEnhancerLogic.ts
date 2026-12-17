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

export interface UsePhotoEnhancerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function clampByte(val: number): number {
  if (val < 0) return 0;
  if (val > 255) return 255;
  return Math.round(val);
}


function applySharpen(
  srcData: Uint8ClampedArray,
  width: number,
  height: number,
  amount: number
): Uint8ClampedArray {
  if (amount <= 0) {
    return new Uint8ClampedArray(srcData);
  }

  const out = new Uint8ClampedArray(srcData.length);
  const strength = Math.min(1.5, amount / 50);


  const centerWeight = 1 + 4 * strength;
  const edgeWeight = -strength;

  for (let y = 0; y < height; y += 1) {
    const yPrev = Math.max(0, y - 1);
    const yNext = Math.min(height - 1, y + 1);

    for (let x = 0; x < width; x += 1) {
      const xPrev = Math.max(0, x - 1);
      const xNext = Math.min(width - 1, x + 1);

      const idx = (y * width + x) * 4;
      const idxTop = (yPrev * width + x) * 4;
      const idxBot = (yNext * width + x) * 4;
      const idxLeft = (y * width + xPrev) * 4;
      const idxRight = (y * width + xNext) * 4;

      for (let c = 0; c < 3; c += 1) {
        const val =
          srcData[idx + c] * centerWeight +
          srcData[idxTop + c] * edgeWeight +
          srcData[idxBot + c] * edgeWeight +
          srcData[idxLeft + c] * edgeWeight +
          srcData[idxRight + c] * edgeWeight;
        out[idx + c] = clampByte(val);
      }
      out[idx + 3] = srcData[idx + 3];
    }
  }

  return out;
}

function applyToneAdjustments(
  pixels: Uint8ClampedArray,
  brightness: number,
  contrast: number
): void {
  const brightOffset = (brightness / 100) * 60;
  const contrastFactor =
    (259 * (contrast * 1.6 + 255)) / (255 * (259 - contrast * 1.6));

  for (let i = 0; i < pixels.length; i += 4) {
    for (let c = 0; c < 3; c += 1) {
      let v = pixels[i + c] + brightOffset;
      v = contrastFactor * (v - 128) + 128;
      pixels[i + c] = clampByte(v);
    }
  }
}

export function usePhotoEnhancer(
  optionsOrBackHref: UsePhotoEnhancerOptions | string = "/categories/image-design"
) {
  const normalized = useMemo<UsePhotoEnhancerOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/image-design",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/image-design";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [fileName, setFileName] = useState<string>("");
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [enhancedUrl, setEnhancedUrl] = useState<string>("");
  const [sharpness, setSharpness] = useState<number>(35);
  const [brightness, setBrightness] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(0);
  const [showBefore, setShowBefore] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const renderEnhancedOutput = useCallback(
    (
      nextSharpness: number,
      nextBrightness: number,
      nextContrast: number
    ) => {
      const baseCanvas = baseCanvasRef.current;
      if (!baseCanvas) return;

      const w = baseCanvas.width;
      const h = baseCanvas.height;
      const baseCtx = baseCanvas.getContext("2d", { willReadFrequently: true });
      if (!baseCtx) return;

      setIsProcessing(true);

      try {
        const baseImage = baseCtx.getImageData(0, 0, w, h);
        const sharpened = applySharpen(
          baseImage.data,
          w,
          h,
          nextSharpness
        );

        const activeBrightness = isPro ? nextBrightness : 0;
        const activeContrast = isPro ? nextContrast : 0;
        applyToneAdjustments(sharpened, activeBrightness, activeContrast);

        const outCanvas = document.createElement("canvas");
        outCanvas.width = w;
        outCanvas.height = h;
        const outCtx = outCanvas.getContext("2d");
        if (!outCtx) return;

        const outImageData = outCtx.createImageData(w, h);
        outImageData.data.set(sharpened);
        outCtx.putImageData(outImageData, 0, 0);

        const dataUrl = outCanvas.toDataURL("image/png");
        setEnhancedUrl(dataUrl);
      } catch {
        setError("Could not enhance this image.");
      } finally {
        setIsProcessing(false);
      }
    },
    [isPro]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file (PNG, JPG, WEBP).");
        return;
      }

      setError("");
      setFileName(file.name);
      setShowBefore(false);

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const src = reader.result;
        setOriginalUrl(src);

        const img = new Image();
        img.onload = () => {
          const maxDim = 1200;
          const natW = img.naturalWidth || 1;
          const natH = img.naturalHeight || 1;
          const scale = Math.min(1, maxDim / Math.max(natW, natH));
          const w = Math.max(1, Math.round(natW * scale));
          const h = Math.max(1, Math.round(natH * scale));

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;

          ctx.drawImage(img, 0, 0, w, h);
          baseCanvasRef.current = canvas;

          const initSharp = 35;
          setSharpness(initSharp);
          setBrightness(0);
          setContrast(0);
          renderEnhancedOutput(initSharp, 0, 0);
        };
        img.onerror = () => setError("Could not load selected image.");
        img.src = src;
      };
      reader.onerror = () => setError("Failed to read image file.");
      reader.readAsDataURL(file);
    },
    [renderEnhancedOutput]
  );

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleSharpnessChange = useCallback(
    (val: number) => {
      setSharpness(val);
      renderEnhancedOutput(val, brightness, contrast);
    },
    [brightness, contrast, renderEnhancedOutput]
  );

  const handleBrightnessChange = useCallback(
    (val: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setBrightness(val);
      renderEnhancedOutput(sharpness, val, contrast);
    },
    [isPro, openUpgradePrompt, sharpness, contrast, renderEnhancedOutput]
  );

  const handleContrastChange = useCallback(
    (val: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setContrast(val);
      renderEnhancedOutput(sharpness, brightness, val);
    },
    [isPro, openUpgradePrompt, sharpness, brightness, renderEnhancedOutput]
  );

  const handleAutoEnhance = useCallback(() => {
    if (!baseCanvasRef.current) return;
    if (!isPro) {
      const nextSharp = 55;
      setSharpness(nextSharp);
      renderEnhancedOutput(nextSharp, 0, 0);
      return;
    }
    const nextSharp = 50;
    const nextBright = 8;
    const nextContrast = 14;
    setSharpness(nextSharp);
    setBrightness(nextBright);
    setContrast(nextContrast);
    renderEnhancedOutput(nextSharp, nextBright, nextContrast);
  }, [isPro, renderEnhancedOutput]);

  const handleReset = useCallback(() => {
    baseCanvasRef.current = null;
    setFileName("");
    setOriginalUrl("");
    setEnhancedUrl("");
    setSharpness(35);
    setBrightness(0);
    setContrast(0);
    setShowBefore(false);
    setError("");
  }, []);

  const handleDownload = useCallback(() => {
    if (!enhancedUrl) return;
    const cleanName = fileName
      ? fileName.replace(/\.[^/.]+$/, "")
      : "enhanced-photo";
    const link = document.createElement("a");
    link.href = enhancedUrl;
    link.download = `${cleanName}-enhanced.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [enhancedUrl, fileName]);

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
    fileName,
    originalUrl,
    enhancedUrl,
    sharpness,
    brightness,
    contrast,
    showBefore,
    isProcessing,
    error,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleFileChange,
    triggerFilePicker,
    handleSharpnessChange,
    handleBrightnessChange,
    handleContrastChange,
    handleAutoEnhance,
    setShowBefore,
    handleReset,
    handleDownload,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}