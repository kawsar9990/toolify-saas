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

const DEFAULT_QR_API_BASE = "https://api.qrserver.com/v1/create-qr-code/";

function buildQrUrl(text: string, size: number): string {
  const rawBase =
    process.env.NEXT_PUBLIC_QR_API_BASE_URL?.trim() || DEFAULT_QR_API_BASE;
  const normalizedBase = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
  const params = new URLSearchParams({
    size: `${size}x${size}`,
    data: text,
    margin: "12",
  });
  return `${normalizedBase}?${params.toString()}`;
}

async function createBlurredFreeQrBlob(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch QR code");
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
  ctx.filter = "blur(2.4px)";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to render free QR code"));
    }, "image/png");
  });
}

async function createSharpProQrBlob(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch HD QR code");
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
      else reject(new Error("Failed to render Pro QR code"));
    }, "image/png");
  });
}

export interface UseQrCodeGeneratorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function useQrCodeGenerator(
  optionsOrBackHref: UseQrCodeGeneratorOptions | string = "/categories/qr-scanner"
) {
  const options: UseQrCodeGeneratorOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/qr-scanner";
  const propIsPro = options.isPro ?? false;

  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [liveIsPro, setLiveIsPro] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    async function syncProStatus() {
      if (authLoading) return;

      if (!user) return;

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
  }, [user, authLoading]);

  const isPro = !authLoading && !user ? false : liveIsPro ?? propIsPro;

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [inputText, setInputText] = useState<string>("");
  const [activeValue, setActiveValue] = useState<string>("");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const generateQr = useCallback((rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setActiveValue("");
      setIsDownloadMenuOpen(false);
      setErrorMessage("Please enter text or a URL first.");
      return;
    }
    setErrorMessage("");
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
        generateQr(inputText);
      }
    },
    [generateQr, inputText]
  );

  const handleClear = useCallback(() => {
    setInputText("");
    setActiveValue("");
    setErrorMessage("");
    setIsDownloadMenuOpen(false);
  }, []);

  const toggleDownloadMenu = useCallback(() => {
    if (!activeValue) return;
    setIsDownloadMenuOpen((prev) => !prev);
  }, [activeValue]);

  const freeQrUrl = useMemo(() => {
    if (!activeValue) return "";
    return buildQrUrl(activeValue, 300);
  }, [activeValue]);

  const proQrUrl = useMemo(() => {
    if (!activeValue) return "";
    return buildQrUrl(activeValue, 1200);
  }, [activeValue]);

  const saveBlob = useCallback(
    (blob: Blob, filename: string) => {
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      setIsDownloadMenuOpen(false);
    },
    []
  );

  const downloadFreeQr = useCallback(async () => {
    if (!activeValue || !freeQrUrl) return;
    setIsDownloading(true);
    setErrorMessage("");

    try {
      const blurredBlob = await createBlurredFreeQrBlob(freeQrUrl);
      saveBlob(blurredBlob, "toolify-qr-standard-300x300.png");
    } catch {
      setErrorMessage("Could not download QR code right now. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [activeValue, freeQrUrl, saveBlob]);

  const downloadProQr = useCallback(async () => {
    if (!activeValue || !proQrUrl) return;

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
      const sharpBlob = await createSharpProQrBlob(proQrUrl);
      saveBlob(sharpBlob, "toolify-qr-pro-1200x1200.png");
    } catch {
      setErrorMessage("Could not download HD QR code right now. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [activeValue, proQrUrl, isPro, options, router, saveBlob]);

  return {
    mounted,
    inputText,
    activeValue,
    freeQrUrl,
    proQrUrl,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    errorMessage,
    handleBackClick,
    handleInputChange,
    handleKeyDown,
    handleClear,
    generateQr,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeQr,
    downloadProQr,
  };
}