"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type PdfOrientation = "portrait" | "landscape";

export interface ExcelParseResult {
  fileName: string;
  baseName: string;
  sizeLabel: string;
  sheetNames: string[];
  activeSheet: string;
  rowCount: number;
  columnCount: number;
  rows: string[][];
}

export interface UseExcelToPdfOptions {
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

function extractSheetRows(
  workbook: XLSX.WorkBook,
  sheetName: string
): { rows: string[][]; rowCount: number; columnCount: number } {
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    return { rows: [], rowCount: 0, columnCount: 0 };
  }

  const rawMatrix = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(
    worksheet,
    {
      header: 1,
      defval: "",
      blankrows: false,
    }
  );

  const normalizedRows: string[][] = rawMatrix.map((row) =>
    Array.isArray(row)
      ? row.map((cell) => (cell === null || cell === undefined ? "" : String(cell).trim()))
      : []
  );

  const maxCols = normalizedRows.reduce(
    (max, r) => Math.max(max, r.length),
    0
  );

  const paddedRows = normalizedRows.map((r) => {
    const next = [...r];
    while (next.length < maxCols) {
      next.push("");
    }
    return next;
  });

  return {
    rows: paddedRows,
    rowCount: paddedRows.length,
    columnCount: maxCols,
  };
}

export function useExcelToPdf(
  optionsOrBackHref: UseExcelToPdfOptions | string = "/category/pdf-document"
) {
  const normalized = useMemo<UseExcelToPdfOptions>(() => {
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

  const [result, setResult] = useState<ExcelParseResult | null>(null);
  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [orientation, setOrientation] = useState<PdfOrientation>("portrait");
  const [customTitle, setCustomTitle] = useState<string>("");
  const [parsing, setParsing] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const workbookRef = useRef<XLSX.WorkBook | null>(null);
  const fileMetaRef = useRef<{
    fileName: string;
    baseName: string;
    sizeLabel: string;
  } | null>(null);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleFileSelect = useCallback(async (file: File | null | undefined) => {
    if (!file) {
      setErrorMessage("Please select an Excel or CSV file.");
      return;
    }

    const lower = file.name.toLowerCase();
    const validExt =
      lower.endsWith(".xlsx") || lower.endsWith(".xls") || lower.endsWith(".csv");
    if (!validExt) {
      setErrorMessage("Please choose a valid .xlsx, .xls, or .csv file.");
      return;
    }

    setErrorMessage("");
    setParsing(true);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetNames = workbook.SheetNames || [];

      if (sheetNames.length === 0) {
        setErrorMessage("No sheets found in this spreadsheet.");
        return;
      }

      const firstSheet = sheetNames[0];
      const extracted = extractSheetRows(workbook, firstSheet);
      const baseName =
        file.name.replace(/\.(xlsx|xls|csv)$/i, "").trim() || "spreadsheet";

      workbookRef.current = workbook;
      fileMetaRef.current = {
        fileName: file.name,
        baseName,
        sizeLabel: formatBytes(file.size),
      };

      setSelectedSheet(firstSheet);
      setCustomTitle(baseName);
      setResult({
        fileName: file.name,
        baseName,
        sizeLabel: formatBytes(file.size),
        sheetNames,
        activeSheet: firstSheet,
        ...extracted,
      });
    } catch {
      setErrorMessage(
        "Could not read this spreadsheet. Check if the file is valid or unencrypted."
      );
    } finally {
      setParsing(false);
    }
  }, []);

  const handleSheetChange = useCallback(
    (sheetName: string) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      if (!workbookRef.current || !fileMetaRef.current) return;

      const extracted = extractSheetRows(workbookRef.current, sheetName);
      setSelectedSheet(sheetName);
      setResult({
        ...fileMetaRef.current,
        sheetNames: workbookRef.current.SheetNames,
        activeSheet: sheetName,
        ...extracted,
      });
    },
    [isPro, openUpgradePrompt]
  );

  const handleOrientationChange = useCallback(
    (nextOrientation: PdfOrientation) => {
      if (!isPro && nextOrientation === "landscape") {
        openUpgradePrompt();
        return;
      }
      setOrientation(nextOrientation);
    },
    [isPro, openUpgradePrompt]
  );

  const handleDownloadPdf = useCallback(() => {
    if (!result) return;

    setExporting(true);
    try {
      const effectiveOrientation: PdfOrientation = isPro
        ? orientation
        : "portrait";
      const titleText =
        isPro && customTitle.trim() ? customTitle.trim() : result.baseName;
      const safeFileName =
        titleText.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "spreadsheet";

      const doc = new jsPDF({
        orientation: effectiveOrientation,
        unit: "pt",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 40;
      const usableWidth = pageWidth - margin * 2;
      let cursorY = 48;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text(titleText, margin, cursorY);
      cursorY += 20;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Source: ${result.fileName}  |  Sheet: ${result.activeSheet}  |  Rows: ${result.rowCount}`,
        margin,
        cursorY
      );
      doc.setTextColor(15, 23, 42);
      cursorY += 24;

      const colCount = Math.max(1, result.columnCount);
      const colWidth = usableWidth / colCount;
      const lineHeight = 14;
      const rowPadding = 8;

      doc.setFontSize(9);

      for (let rIdx = 0; rIdx < result.rows.length; rIdx += 1) {
        const row = result.rows[rIdx];
        const isHeader = rIdx === 0;

        const wrappedCells = row.map((cell) =>
          doc.splitTextToSize(cell || "-", Math.max(24, colWidth - 8))
        );
        const maxLines = wrappedCells.reduce(
          (max, lines) => Math.max(max, Array.isArray(lines) ? lines.length : 1),
          1
        );
        const rowHeight = maxLines * lineHeight + rowPadding;

        if (cursorY + rowHeight > pageHeight - margin) {
          doc.addPage("a4", effectiveOrientation);
          cursorY = margin;
        }

        if (isHeader) {
          doc.setFillColor(236, 253, 245);
          doc.rect(margin, cursorY - 10, usableWidth, rowHeight, "F");
          doc.setFont("helvetica", "bold");
        } else {
          doc.setFont("helvetica", "normal");
        }

        for (let cIdx = 0; cIdx < colCount; cIdx += 1) {
          const cellX = margin + cIdx * colWidth;
          doc.setDrawColor(226, 232, 240);
          doc.rect(cellX, cursorY - 10, colWidth, rowHeight, "S");

          const lines = wrappedCells[cIdx] ?? [""];
          doc.text(lines, cellX + 4, cursorY);
        }

        cursorY += rowHeight;
      }

      doc.save(`${safeFileName}.pdf`);
    } finally {
      setExporting(false);
    }
  }, [result, isPro, orientation, customTitle]);

  const handleCopySummary = useCallback(async () => {
    if (!result) return;
    const summary = `${result.fileName} (${result.activeSheet}) — ${result.rowCount} rows × ${result.columnCount} cols (${result.sizeLabel})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
  
    }
  }, [result]);

  const handleReset = useCallback(() => {
    workbookRef.current = null;
    fileMetaRef.current = null;
    setResult(null);
    setSelectedSheet("");
    setOrientation("portrait");
    setCustomTitle("");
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
    selectedSheet,
    orientation,
    customTitle,
    setCustomTitle,
    parsing,
    exporting,
    errorMessage,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleFileSelect,
    handleSheetChange,
    handleOrientationChange,
    handleDownloadPdf,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}