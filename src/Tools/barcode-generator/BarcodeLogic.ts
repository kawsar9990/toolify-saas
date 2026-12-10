"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getUserQuotaStatus } from "@/app/actions/quota";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

const DEFAULT_BARCODE_API_BASE = "https://bwipjs-api.metafloor.com/";

function buildBarcodeUrl(
  text: string,
  options: { scale: number; height: number; includeText?: boolean }
): string {
  const rawBase =
    process.env.NEXT_PUBLIC_BARCODE_API_BASE_URL?.trim() || DEFAULT_BARCODE_API_BASE;
  const normalizedBase = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

  const params = new URLSearchParams({
    bcid: "code128",
    text: text,
    scale: String(options.scale),
    height: String(options.height),
    includetext: options.includeText ? "true" : "",
    textxalign: "center",
    backgroundcolor: "ffffff",
    paddingwidth: "10",
    paddingheight: "10",
  });

  return `${normalizedBase}?${params.toString()}`;
}

async function createBlurredFreeBarcodeBlob(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch barcode");
  }
  const sourceBlob = await response.blob();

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
      else reject(new Error("Failed to render free barcode"));
    }, "image/png");
  });
}

async function createSharpCompactProBarcodeBlob(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch HD barcode");
  }
  const sourceBlob = await response.blob();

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
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to render pro barcode"));
    }, "image/png");
  });
}

export interface UseBarcodeGeneratorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function useBarcodeGenerator(
  optionsOrBackHref: UseBarcodeGeneratorOptions | string = "/categories/qr-scanner"
) {
  const options: UseBarcodeGeneratorOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/qr-scanner";
  const propIsPro = options.isPro ?? false;

  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [liveIsPro, setLiveIsPro] = useState<boolean>(propIsPro);

  useEffect(() => {
    let active = true;

    async function syncProStatus() {
      if (authLoading) return;

      if (!user) {
        if (active) setLiveIsPro(false);
        return;
      }

      try {
        const status = await getUserQuotaStatus();
        if (active) {
          setLiveIsPro(Boolean(status.isPro));
        }
      } catch {
      }
    }

    syncProStatus();
    return () => {
      active = false;
    };
  }, [user, authLoading, propIsPro]);

  const isPro = liveIsPro;

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [inputText, setInputText] = useState<string>("");
  const [activeValue, setActiveValue] = useState<string>("");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const generateBarcode = useCallback((rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setActiveValue("");
      setIsDownloadMenuOpen(false);
      setErrorMessage("Please enter text, SKU, or numbers first.");
      return;
    }
    setErrorMessage("");
    setIsImageLoading(true);
    setActiveValue(trimmed);
    setIsDownloadMenuOpen(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputText(val);
      if (errorMessage) setErrorMessage("");
      if (!val.trim()) {
        setActiveValue("");
        setIsDownloadMenuOpen(false);
      }
    },
    [errorMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        generateBarcode(inputText);
      }
    },
    [generateBarcode, inputText]
  );

  const handleClear = useCallback(() => {
    setInputText("");
    setActiveValue("");
    setErrorMessage("");
    setIsDownloadMenuOpen(false);
    setIsImageLoading(false);
  }, []);

  const toggleDownloadMenu = useCallback(() => {
    if (!activeValue) return;
    setIsDownloadMenuOpen((prev) => !prev);
  }, [activeValue]);

  const freeBarcodeUrl = useMemo(() => {
    if (!activeValue) return "";
    return buildBarcodeUrl(activeValue, {
      scale: 3,
      height: 14,
      includeText: true,
    });
  }, [activeValue]);


  const proBarcodeUrl = useMemo(() => {
    if (!activeValue) return "";
    return buildBarcodeUrl(activeValue, {
      scale: 3,
      height: 14,
      includeText: true,
    });
  }, [activeValue]);

  const saveBlob = useCallback(
    (blob: Blob, suffix: string) => {
      const objectUrl = URL.createObjectURL(blob);
      const safeName = activeValue.replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 24);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `barcode-${safeName || "code"}-${suffix}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      setIsDownloadMenuOpen(false);
    },
    [activeValue]
  );

  const downloadFreeBarcode = useCallback(async () => {
    if (!activeValue || !freeBarcodeUrl) return;
    setIsDownloading(true);
    setErrorMessage("");

    try {
      const blurredBlob = await createBlurredFreeBarcodeBlob(freeBarcodeUrl);
      saveBlob(blurredBlob, "standard");
    } catch {
      setErrorMessage("Could not download barcode right now. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [activeValue, freeBarcodeUrl, saveBlob]);

  const downloadProBarcode = useCallback(async () => {
    if (!activeValue || !proBarcodeUrl) return;

    if (!isPro) {
      setIsDownloadMenuOpen(false);
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
      } else {
        router.push("/membership");
      }
      return;
    }

    setIsDownloading(true);
    setErrorMessage("");

    try {
      const sharpBlob = await createSharpCompactProBarcodeBlob(proBarcodeUrl);
      saveBlob(sharpBlob, "ultra-hd");
    } catch {
      setErrorMessage("Could not download HD barcode right now. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [activeValue, proBarcodeUrl, isPro, options, router, saveBlob]);

  return {
    mounted,
    inputText,
    activeValue,
    freeBarcodeUrl,
    proBarcodeUrl,
    isDownloadMenuOpen,
    isDownloading,
    isImageLoading,
    isPro,
    errorMessage,
    handleBackClick,
    handleInputChange,
    handleKeyDown,
    handleClear,
    generateBarcode,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    setIsImageLoading,
    downloadFreeBarcode,
    downloadProBarcode,
  };
}