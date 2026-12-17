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

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type WatermarkPosition =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left"
  | "center"
  | "tiled";

export type WatermarkExportFormat = "png" | "jpeg" | "webp";

export interface UseImageWatermarkOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function useImageWatermark(
  optionsOrBackHref:
    | UseImageWatermarkOptions
    | string = "/category/pdf-document"
) {
  const normalized = useMemo<UseImageWatermarkOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/pdf-document",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/pdf-document";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageUrlRef = useRef<string>("");

  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [watermarkText, setWatermarkText] = useState<string>("© Toolify");
  const [textColor, setTextColor] = useState<string>("#ffffff");
  const [opacity, setOpacity] = useState<number>(65);
  const [position, setPosition] = useState<WatermarkPosition>("bottom-right");
  const [fontScale, setFontScale] = useState<number>(5);
  const [angleDeg, setAngleDeg] = useState<number>(0);
  const [exportFormat, setExportFormat] = useState<WatermarkExportFormat>("png");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (imageUrlRef.current) {
        URL.revokeObjectURL(imageUrlRef.current);
      }
    };
  }, []);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectivePosition: WatermarkPosition = isPro ? position : "bottom-right";
  const effectiveFontScale: number = isPro ? fontScale : 5;
  const effectiveAngleDeg: number = isPro ? angleDeg : 0;
  const effectiveFormat: WatermarkExportFormat = isPro ? exportFormat : "png";

  const renderToCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement, maxPreviewDim?: number) => {
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      if (!sourceImage) {
        targetCanvas.width = 400;
        targetCanvas.height = 220;
        ctx.clearRect(0, 0, 400, 220);
        return;
      }

      const natW = sourceImage.naturalWidth || sourceImage.width || 800;
      const natH = sourceImage.naturalHeight || sourceImage.height || 600;

      let outW = natW;
      let outH = natH;
      if (maxPreviewDim && Math.max(natW, natH) > maxPreviewDim) {
        const ratio = maxPreviewDim / Math.max(natW, natH);
        outW = Math.max(1, Math.round(natW * ratio));
        outH = Math.max(1, Math.round(natH * ratio));
      }

      targetCanvas.width = outW;
      targetCanvas.height = outH;

      ctx.clearRect(0, 0, outW, outH);
      ctx.drawImage(sourceImage, 0, 0, outW, outH);

      const cleanText = watermarkText.trim();
      if (!cleanText) return;

      const baseUnit = Math.min(outW, outH);
      const fontSize = Math.max(
        12,
        Math.round((baseUnit * effectiveFontScale) / 100)
      );
      const alpha = Math.max(0.05, Math.min(1, opacity / 100));
      const pad = Math.max(12, Math.round(baseUnit * 0.04));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = textColor;
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = Math.max(2, Math.round(fontSize * 0.14));
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 1;

      const rad = (effectiveAngleDeg * Math.PI) / 180;

      if (effectivePosition === "tiled") {
        const metrics = ctx.measureText(cleanText);
        const stepX = Math.max(120, Math.round(metrics.width + fontSize * 2.4));
        const stepY = Math.max(70, Math.round(fontSize * 3.2));
        ctx.textAlign = "center";

        for (let y = -outH; y < outH * 2; y += stepY) {
          for (let x = -outW; x < outW * 2; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rad);
            ctx.fillText(cleanText, 0, 0);
            ctx.restore();
          }
        }
      } else {
        let x = outW - pad;
        let y = outH - pad;
        let align: CanvasTextAlign = "right";

        if (effectivePosition === "bottom-left") {
          x = pad;
          y = outH - pad;
          align = "left";
        } else if (effectivePosition === "top-right") {
          x = outW - pad;
          y = pad + fontSize * 0.5;
          align = "right";
        } else if (effectivePosition === "top-left") {
          x = pad;
          y = pad + fontSize * 0.5;
          align = "left";
        } else if (effectivePosition === "center") {
          x = outW / 2;
          y = outH / 2;
          align = "center";
        } else {
          y = outH - pad - fontSize * 0.5;
        }

        ctx.textAlign = align;
        ctx.translate(x, y);
        ctx.rotate(rad);
        ctx.fillText(cleanText, 0, 0);
      }

      ctx.restore();
    },
    [
      sourceImage,
      watermarkText,
      effectiveFontScale,
      opacity,
      textColor,
      effectiveAngleDeg,
      effectivePosition,
    ]
  );

  useEffect(() => {
    if (!mounted || !previewCanvasRef.current) return;
    renderToCanvas(previewCanvasRef.current, 640);
  }, [mounted, renderToCanvas]);

  const handleImageUpload = useCallback(async (file: File | null) => {
    if (!file) return;
    setErrorMessage("");

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, WebP, etc.).");
      return;
    }

    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = "";
    }

    const url = URL.createObjectURL(file);
    imageUrlRef.current = url;

    const img = new Image();
    img.onload = () => {
      setSourceImage(img);
      setFileName(file.name.replace(/\.[^/.]+$/, "") || "watermarked-image");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      imageUrlRef.current = "";
      setErrorMessage("Could not load this image in the browser.");
    };
    img.src = url;
  }, []);

  const handlePositionSelect = useCallback(
    (nextPos: WatermarkPosition) => {
      if (!isPro && nextPos !== "bottom-right") {
        openUpgradePrompt();
        return;
      }
      setPosition(nextPos);
    },
    [isPro, openUpgradePrompt]
  );

  const handleFontScaleChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setFontScale(Math.max(2, Math.min(18, Math.trunc(nextVal))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleAngleChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setAngleDeg(Math.max(-90, Math.min(90, Math.trunc(nextVal))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleFormatSelect = useCallback(
    (nextFmt: WatermarkExportFormat) => {
      if (!isPro && nextFmt !== "png") {
        openUpgradePrompt();
        return;
      }
      setExportFormat(nextFmt);
    },
    [isPro, openUpgradePrompt]
  );

  const handleDownload = useCallback(() => {
    if (!sourceImage) return;
    setErrorMessage("");

    const fullCanvas = document.createElement("canvas");
    renderToCanvas(fullCanvas);

    const mime =
      effectiveFormat === "jpeg"
        ? "image/jpeg"
        : effectiveFormat === "webp"
        ? "image/webp"
        : "image/png";
    const ext =
      effectiveFormat === "jpeg"
        ? "jpg"
        : effectiveFormat === "webp"
        ? "webp"
        : "png";

    fullCanvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMessage("Could not export the watermarked image.");
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${fileName || "image"}-watermarked.${ext}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      },
      mime,
      0.92
    );
  }, [sourceImage, renderToCanvas, effectiveFormat, fileName]);

  const handleReset = useCallback(() => {
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = "";
    }
    setSourceImage(null);
    setFileName("");
    setWatermarkText("© Toolify");
    setTextColor("#ffffff");
    setOpacity(65);
    setPosition("bottom-right");
    setFontScale(5);
    setAngleDeg(0);
    setExportFormat("png");
    setErrorMessage("");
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
    previewCanvasRef,
    sourceImage,
    fileName,
    watermarkText,
    setWatermarkText,
    textColor,
    setTextColor,
    opacity,
    setOpacity,
    position: effectivePosition,
    handlePositionSelect,
    fontScale: effectiveFontScale,
    handleFontScaleChange,
    angleDeg: effectiveAngleDeg,
    handleAngleChange,
    exportFormat: effectiveFormat,
    handleFormatSelect,
    errorMessage,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleImageUpload,
    handleDownload,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}