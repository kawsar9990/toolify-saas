"use client";

import{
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

export type FaviconSourceMode = "text" | "image";

export interface FaviconSizeOption {
  size: number;
  label: string;
  filename: string;
  isProOnly?: boolean;
}

export const FAVICON_SIZES: FaviconSizeOption[] = [
  { size: 32, label: "32×32 PNG", filename: "favicon-32x32.png" },
  { size: 16, label: "16×16 PNG", filename: "favicon-16x16.png", isProOnly: true },
  {
    size: 180,
    label: "180×180 Apple",
    filename: "apple-touch-icon.png",
    isProOnly: true,
  },
  {
    size: 512,
    label: "512×512 App",
    filename: "icon-512x512.png",
    isProOnly: true,
  },
];

export const PRESET_BG_COLORS = [
  "#4f46e5",
  "#0284c7",
  "#059669",
  "#d97706",
  "#e11d48",
  "#0f172a",
];

export interface UseFaviconGeneratorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function useFaviconGenerator(
  optionsOrBackHref:
    | UseFaviconGeneratorOptions
    | string = "/category/security-utilities"
) {
  const normalized = useMemo<UseFaviconGeneratorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/security-utilities",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/security-utilities";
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

  const [sourceMode, setSourceMode] = useState<FaviconSourceMode>("text");
  const [glyphText, setGlyphText] = useState<string>("TF");
  const [bgColor, setBgColor] = useState<string>("#4f46e5");
  const [textColor, setTextColor] = useState<string>("#ffffff");
  const [radiusRatio, setRadiusRatio] = useState<number>(24);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copiedHtml, setCopiedHtml] = useState<boolean>(false);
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

  const effectiveRadiusRatio = isPro ? radiusRatio : 24;

  const drawToSize = useCallback(
    (targetCanvas: HTMLCanvasElement, size: number) => {
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      targetCanvas.width = size;
      targetCanvas.height = size;
      ctx.clearRect(0, 0, size, size);

      const radiusPx = Math.max(
        0,
        Math.min(size / 2, (size * effectiveRadiusRatio) / 100)
      );

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, radiusPx);
      ctx.clip();

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);

      if (sourceMode === "image" && uploadedImage) {
        const imgW = uploadedImage.naturalWidth || uploadedImage.width || 1;
        const imgH = uploadedImage.naturalHeight || uploadedImage.height || 1;
        const pad = Math.round(size * 0.08);
        const box = Math.max(1, size - pad * 2);
        const scale = Math.min(box / imgW, box / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const dx = (size - drawW) / 2;
        const dy = (size - drawH) / 2;
        ctx.drawImage(uploadedImage, dx, dy, drawW, drawH);
      } else {
        const cleanText = (glyphText || "T").trim().slice(0, 3);
        const fontSize =
          cleanText.length <= 1
            ? Math.round(size * 0.56)
            : cleanText.length === 2
            ? Math.round(size * 0.44)
            : Math.round(size * 0.34);

        ctx.fillStyle = textColor;
        ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cleanText, size / 2, size / 2 + size * 0.02);
      }

      ctx.restore();
    },
    [effectiveRadiusRatio, bgColor, sourceMode, uploadedImage, glyphText, textColor]
  );

  useEffect(() => {
    if (!mounted || !previewCanvasRef.current) return;
    drawToSize(previewCanvasRef.current, 192);
  }, [mounted, drawToSize]);

  const handleImageUpload = useCallback(async (file: File | null) => {
    if (!file) return;
    setErrorMessage("");
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, WebP, SVG).");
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
      setUploadedImage(img);
      setSourceMode("image");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      imageUrlRef.current = "";
      setErrorMessage("Could not load the selected image.");
    };
    img.src = url;
  }, []);

  const handleRadiusChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setRadiusRatio(Math.max(0, Math.min(50, Math.trunc(nextVal))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleDownloadSize = useCallback(
    (option: FaviconSizeOption) => {
      if (option.isProOnly && !isPro) {
        openUpgradePrompt();
        return;
      }

      const tempCanvas = document.createElement("canvas");
      drawToSize(tempCanvas, option.size);
      tempCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = option.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      }, "image/png");
    },
    [isPro, openUpgradePrompt, drawToSize]
  );

  const htmlSnippet = useMemo(() => {
    return [
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />',
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />',
      '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />',
    ].join("\n");
  }, []);

  const handleCopySnippet = useCallback(async () => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    try {
      await navigator.clipboard.writeText(htmlSnippet);
      setCopiedHtml(true);
      window.setTimeout(() => setCopiedHtml(false), 1500);
    } catch {
    }
  }, [isPro, openUpgradePrompt, htmlSnippet]);

  const handleReset = useCallback(() => {
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = "";
    }
    setSourceMode("text");
    setGlyphText("TF");
    setBgColor("#4f46e5");
    setTextColor("#ffffff");
    setRadiusRatio(24);
    setUploadedImage(null);
    setErrorMessage("");
    setCopiedHtml(false);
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
    sourceMode,
    setSourceMode,
    glyphText,
    setGlyphText,
    bgColor,
    setBgColor,
    textColor,
    setTextColor,
    radiusRatio: effectiveRadiusRatio,
    handleRadiusChange,
    uploadedImage,
    errorMessage,
    copiedHtml,
    htmlSnippet,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleImageUpload,
    handleDownloadSize,
    handleCopySnippet,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}