"use client";

import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type MatrixSize = 2 | 3;
export type MatrixOperation =
  | "add"
  | "subtract"
  | "multiply"
  | "determinant"
  | "transpose";

export interface UseMatrixCalculatorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_2X2_A: number[][] = [
  [2, 3],
  [1, 4],
];

const DEFAULT_2X2_B: number[][] = [
  [5, 1],
  [2, 3],
];

const DEFAULT_3X3_A: number[][] = [
  [1, 2, 3],
  [0, 1, 4],
  [5, 6, 0],
];

const DEFAULT_3X3_B: number[][] = [
  [2, 0, 1],
  [1, 3, 2],
  [0, 4, 1],
];

function createMatrix(size: MatrixSize, fillValue = 0): number[][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => fillValue)
  );
}

function resizeMatrix(matrix: number[][], nextSize: MatrixSize): number[][] {
  const next = createMatrix(nextSize, 0);
  for (let r = 0; r < nextSize; r += 1) {
    for (let c = 0; c < nextSize; c += 1) {
      const existing = matrix[r]?.[c];
      next[r][c] = Number.isFinite(existing) ? existing : 0;
    }
  }
  return next;
}

function addMatrices(a: number[][], b: number[][]): number[][] {
  const n = a.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => (a[r]?.[c] ?? 0) + (b[r]?.[c] ?? 0))
  );
}

function subtractMatrices(a: number[][], b: number[][]): number[][] {
  const n = a.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => (a[r]?.[c] ?? 0) - (b[r]?.[c] ?? 0))
  );
}

function multiplyMatrices(a: number[][], b: number[][]): number[][] {
  const n = a.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => {
      let sum = 0;
      for (let k = 0; k < n; k += 1) {
        sum += (a[r]?.[k] ?? 0) * (b[k]?.[c] ?? 0);
      }
      return sum;
    })
  );
}

function transposeMatrix(a: number[][]): number[][] {
  const n = a.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => a[c]?.[r] ?? 0)
  );
}

function determinantMatrix(m: number[][]): number {
  const n = m.length;
  if (n === 2) {
    return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  }
  if (n === 3) {
    const [a, b, c] = m[0];
    const [d, e, f] = m[1];
    const [g, h, i] = m[2];
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  }
  return 0;
}

export function formatMatrixNumber(num: number): string {
  if (!Number.isFinite(num)) return "0";
  const rounded = Math.round(num * 1000) / 1000;
  return String(rounded);
}

export function useMatrixCalculator(
  optionsOrBackHref:
    | UseMatrixCalculatorOptions
    | string = "/category/student-academic"
) {
  const normalized = useMemo<UseMatrixCalculatorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/student-academic",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/student-academic";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [size, setSize] = useState<MatrixSize>(2);
  const [operation, setOperation] = useState<MatrixOperation>("add");
  const [matrixA, setMatrixA] = useState<number[][]>(DEFAULT_2X2_A);
  const [matrixB, setMatrixB] = useState<number[][]>(DEFAULT_2X2_B);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveSize: MatrixSize = isPro ? size : 2;
  const effectiveOperation: MatrixOperation =
    !isPro && (operation === "determinant" || operation === "transpose")
      ? "add"
      : operation;

  const activeA = useMemo(
    () => resizeMatrix(matrixA, effectiveSize),
    [matrixA, effectiveSize]
  );

  const activeB = useMemo(
    () => resizeMatrix(matrixB, effectiveSize),
    [matrixB, effectiveSize]
  );

  const handleSelectSize = useCallback(
    (nextSize: MatrixSize) => {
      if (!isPro && nextSize !== 2) {
        openUpgradePrompt();
        return;
      }
      setSize(nextSize);
      setMatrixA((prev) =>
        nextSize === 3 && prev.length === 2
          ? DEFAULT_3X3_A
          : resizeMatrix(prev, nextSize)
      );
      setMatrixB((prev) =>
        nextSize === 3 && prev.length === 2
          ? DEFAULT_3X3_B
          : resizeMatrix(prev, nextSize)
      );
    },
    [isPro, openUpgradePrompt]
  );

  const handleSelectOperation = useCallback(
    (nextOp: MatrixOperation) => {
      if (
        !isPro &&
        (nextOp === "determinant" || nextOp === "transpose")
      ) {
        openUpgradePrompt();
        return;
      }
      setOperation(nextOp);
    },
    [isPro, openUpgradePrompt]
  );

  const handleCellChange = useCallback(
    (target: "A" | "B", row: number, col: number, raw: string) => {
      const parsed = raw.trim() === "" || raw.trim() === "-" ? 0 : Number(raw);
      const safeNum = Number.isFinite(parsed) ? parsed : 0;
      const setter = target === "A" ? setMatrixA : setMatrixB;
      setter((prev) =>
        prev.map((rArr, rIdx) =>
          rIdx === row
            ? rArr.map((cVal, cIdx) => (cIdx === col ? safeNum : cVal))
            : rArr
        )
      );
    },
    []
  );

  const result = useMemo<{
    matrix: number[][] | null;
    scalar: number | null;
    formattedText: string;
  }>(() => {
    if (effectiveOperation === "determinant") {
      const det = determinantMatrix(activeA);
      return {
        matrix: null,
        scalar: det,
        formattedText: `det(A) = ${formatMatrixNumber(det)}`,
      };
    }

    if (effectiveOperation === "transpose") {
      const tr = transposeMatrix(activeA);
      return {
        matrix: tr,
        scalar: null,
        formattedText: tr
          .map((row) => row.map(formatMatrixNumber).join("\t"))
          .join("\n"),
      };
    }

    const out =
      effectiveOperation === "subtract"
        ? subtractMatrices(activeA, activeB)
        : effectiveOperation === "multiply"
          ? multiplyMatrices(activeA, activeB)
          : addMatrices(activeA, activeB);

    return {
      matrix: out,
      scalar: null,
      formattedText: out
        .map((row) => row.map(formatMatrixNumber).join("\t"))
        .join("\n"),
    };
  }, [effectiveOperation, activeA, activeB]);

  const handleCopyResult = useCallback(async () => {
    if (!result.formattedText) return;
    try {
      await navigator.clipboard.writeText(result.formattedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result.formattedText]);

  const handleReset = useCallback(() => {
    setSize(2);
    setOperation("add");
    setMatrixA(DEFAULT_2X2_A);
    setMatrixB(DEFAULT_2X2_B);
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
    size: effectiveSize,
    operation: effectiveOperation,
    matrixA: activeA,
    matrixB: activeB,
    result,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleSelectSize,
    handleSelectOperation,
    handleCellChange,
    handleCopyResult,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}