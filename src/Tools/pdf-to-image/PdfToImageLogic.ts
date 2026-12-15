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

export interface RenderedPdfPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
  sizeLabel: string;
}

export interface UsePdfToImageOptions {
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

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.floor((base64.length * 3) / 4);
}

function sanitizeBaseName(name: string): string {
  const withoutExt = name.replace(/\.pdf$/i, "").trim();
  const safe = withoutExt
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return safe || "pdf-page";
}

export function usePdfToImage(
  optionsOrBackHref: UsePdfToImageOptions | string = "/categories/pdf-document"
) {
  const normalizedOptions = useMemo<UsePdfToImageOptions>(() => {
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
  const lastFileRef = useRef<File | null>(null);

  const [fileName, setFileName] = useState<string>("");
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pages, setPages] = useState<RenderedPdfPage[]>([]);
  const [highScale, setHighScale] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const activeHighScale = isPro && highScale;

  const renderPdfFile = useCallback(
    async (file: File, useHighScale: boolean) => {
      const isPdf =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        setError("Please select a valid PDF file.");
        return;
      }

      setError("");
      setIsProcessing(true);
      setPages([]);
      setFileName(file.name);
      setProgressText("Loading PDF...");

      try {
        const pdfjsLib = await import("pdfjs-dist");

        if (typeof window !== "undefined") {
          pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        }

        const arrayBuffer = await file.arrayBuffer();
        const uint8Data = new Uint8Array(arrayBuffer);

        const loadingTask = pdfjsLib.getDocument({
          data: uint8Data,
          useWorkerFetch: false,
        });

        const pdfDoc = await loadingTask.promise;
        const numPages = pdfDoc.numPages;
        setTotalPages(numPages);

        const maxPagesToRender = isPro ? numPages : Math.min(numPages, 5);
        const scale = isPro && useHighScale ? 2.1 : 1.35;

        const renderedList: RenderedPdfPage[] = [];

        for (let pageNum = 1; pageNum <= maxPagesToRender; pageNum++) {
          setProgressText(`Rendering page ${pageNum} of ${maxPagesToRender}...`);
          const page = await pdfDoc.getPage(pageNum);
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));

          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          await page.render({
            canvas,
            canvasContext: ctx,
            viewport,
          }).promise;

          const dataUrl = canvas.toDataURL("image/png");
          const approxBytes = estimateDataUrlBytes(dataUrl);

          renderedList.push({
            pageNumber: pageNum,
            dataUrl,
            width: canvas.width,
            height: canvas.height,
            sizeLabel: formatBytes(approxBytes),
          });
        }

        setPages(renderedList);
        if (!isPro && numPages > 5) {
          setError(
            `Showing first 5 of ${numPages} pages. Upgrade to Pro to view all pages & download PNG.`
          );
        }
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? `PDF read error: ${err.message}`
            : "Could not read this PDF. Make sure it is not password-protected or corrupted.";
        setError(message);
      } finally {
        setIsProcessing(false);
        setProgressText("");
      }
    },
    [isPro]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (!selected) return;
      lastFileRef.current = selected;
      void renderPdfFile(selected, activeHighScale);
      e.target.value = "";
    },
    [activeHighScale, renderPdfFile]
  );

  const handleDropFile = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const dropped = e.dataTransfer.files?.[0];
      if (!dropped) return;
      lastFileRef.current = dropped;
      void renderPdfFile(dropped, activeHighScale);
    },
    [activeHighScale, renderPdfFile]
  );

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleToggleHighScale = useCallback(() => {
    if (!isPro) {
      if (onUpgradeClick) {
        onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }
    const nextScale = !highScale;
    setHighScale(nextScale);
    if (lastFileRef.current) {
      void renderPdfFile(lastFileRef.current, nextScale);
    }
  }, [highScale, isPro, onUpgradeClick, renderPdfFile]);

  const handleDownloadPage = useCallback(
    (page: RenderedPdfPage) => {
      if (!isPro) {
        if (onUpgradeClick) {
          onUpgradeClick();
          return;
        }
        setPaidModalOpen(true);
        return;
      }

      if (typeof document === "undefined") return;
      const baseName = sanitizeBaseName(fileName);
      const link = document.createElement("a");
      link.href = page.dataUrl;
      link.download = `${baseName}-page-${page.pageNumber}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    [fileName, isPro, onUpgradeClick]
  );

  const handleResetAll = useCallback(() => {
    lastFileRef.current = null;
    setFileName("");
    setTotalPages(0);
    setPages([]);
    setError("");
    setProgressText("");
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
    fileName,
    totalPages,
    pages,
    highScale: activeHighScale,
    isProcessing,
    progressText,
    error,
    isPro,
    paidModalOpen,
    handleFileSelect,
    handleDropFile,
    triggerFilePicker,
    handleToggleHighScale,
    handleDownloadPage,
    handleResetAll,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}