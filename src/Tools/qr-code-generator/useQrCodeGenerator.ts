"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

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

export function useQrCodeGenerator(
  backHref = "/categories/qr-scanner"
) {
  const router = useRouter();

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


  const downloadFreeQr = useCallback(async () => {
    if (!activeValue || !freeQrUrl) return;
    setIsDownloading(true);
    setErrorMessage("");

    try {
      const response = await fetch(freeQrUrl);
      if (!response.ok) {
        throw new Error("Failed to download QR code");
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "toolify-qr-standard-300x300.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(objectUrl);
      setIsDownloadMenuOpen(false);
    } catch {
      setErrorMessage("Could not download QR code right now. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [activeValue, freeQrUrl]);


  return {
    mounted,
    inputText,
    activeValue,
    freeQrUrl,
    proQrUrl,
    isDownloadMenuOpen,
    isDownloading,
    isProDownloadDisabled: true,
    errorMessage,
    handleBackClick,
    handleInputChange,
    handleKeyDown,
    handleClear,
    generateQr,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeQr,
  };
}