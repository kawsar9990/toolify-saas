"use client";

import  {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export interface PdfToWordResult {
  fileName: string;
  baseName: string;
  sizeLabel: string;
  pageCount: number;
  extractedText: string;
  wordCount: number;
  processedAt: string;
}

export interface UsePdfToWordOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

async function extractPdfContent(file: File): Promise<{
  pageCount: number;
  extractedText: string;
}> {
  const pdfjs = await import("pdfjs-dist");

  if (typeof window !== "undefined" && pdfjs.GlobalWorkerOptions) {
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({
    data,
    useWorkerFetch: false,
  });

  const pdfDoc = await loadingTask.promise;
  const pageCount = Math.max(1, pdfDoc.numPages);

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();

    const lines: string[] = [];
    let currentLine = "";

    for (const item of content.items) {
      if ("str" in item && typeof item.str === "string") {
        currentLine += item.str;
        if ("hasEOL" in item && item.hasEOL) {
          const trimmed = currentLine.trim();
          if (trimmed) lines.push(trimmed);
          currentLine = "";
        } else if (!currentLine.endsWith(" ")) {
          currentLine += " ";
        }
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    if (lines.length > 0) {
      pageTexts.push(`--- Page ${pageNum} ---\n${lines.join("\n")}`);
    }
  }

  if (typeof pdfDoc.cleanup === "function") {
    await pdfDoc.cleanup();
  }
  if ("destroy" in pdfDoc && typeof pdfDoc.destroy === "function") {
    await pdfDoc.destroy();
  }

  const joined = pageTexts.join("\n\n").trim();
  return {
    pageCount,
    extractedText:
      joined ||
      "No selectable text found in this PDF (it may be a scanned image PDF).",
  };
}

export function usePdfToWord(
  optionsOrBackHref: UsePdfToWordOptions | string = "/category/pdf-document"
) {
  const normalized = useMemo<UsePdfToWordOptions>(() => {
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

  const [result, setResult] = useState<PdfToWordResult | null>(null);
  const [docTitle, setDocTitle] = useState<string>("");
  const [processing, setProcessing] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const lastFileRef = useRef<File | null>(null);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const processPdfFile = useCallback(async (file: File | null | undefined) => {
    if (!file) {
      setErrorMessage("Please select a PDF file.");
      return;
    }

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrorMessage("Please choose a valid .pdf file.");
      return;
    }

    setErrorMessage("");
    setProcessing(true);
    lastFileRef.current = file;

    try {
      const { pageCount, extractedText } = await extractPdfContent(file);
      const words = extractedText.trim().split(/\s+/).filter(Boolean).length;
      const baseName = file.name.replace(/\.pdf$/i, "") || "converted-document";

      setDocTitle(baseName);
      setResult({
        fileName: file.name,
        baseName,
        sizeLabel: formatBytes(file.size),
        pageCount,
        extractedText,
        wordCount: words,
        processedAt: new Date().toLocaleTimeString(),
      });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Could not parse this PDF file. Check if it is corrupted or password-protected.";
      setErrorMessage(message);
    } finally {
      setProcessing(false);
    }
  }, []);

  const handleDownloadWord = useCallback(async () => {
    if (!result || typeof document === "undefined") return;

    setExporting(true);
    try {
      const finalTitle =
        isPro && docTitle.trim() ? docTitle.trim() : result.baseName;
      const safeFileName =
        finalTitle.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "document";

      const lines = result.extractedText.split(/\r?\n/);
      const docParagraphs: Paragraph[] = [
        new Paragraph({
          text: finalTitle,
          heading: HeadingLevel.HEADING_1,
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Source: ${result.fileName}  |  Pages: ${result.pageCount}`,
              italics: true,
            }),
          ],
        }),
        ...lines.map(
          (line) =>
            new Paragraph({
              children: [new TextRun(line)],
            })
        ),
      ];

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: docParagraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safeFileName}.docx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setExporting(false);
    }
  }, [result, isPro, docTitle]);

  const handleCopyText = useCallback(async () => {
    if (!result) return;
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    try {
      await navigator.clipboard.writeText(result.extractedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result, isPro, openUpgradePrompt]);

  const handleReset = useCallback(() => {
    lastFileRef.current = null;
    setResult(null);
    setDocTitle("");
    setErrorMessage("");
    setCopied(false);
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
    result,
    docTitle,
    setDocTitle,
    processing,
    exporting,
    errorMessage,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    processPdfFile,
    handleDownloadWord,
    handleCopyText,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}