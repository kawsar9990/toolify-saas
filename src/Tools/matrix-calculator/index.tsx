"use client";

import {
  ArrowLeft,
  Calculator,
  Check,
  Copy,
  Crown,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  formatMatrixNumber,
  MatrixOperation,
  MatrixSize,
  useMatrixCalculator,
} from "./MatrixCalculatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

const SIZE_OPTIONS: Array<{ id: MatrixSize; label: string }> = [
  { id: 2, label: "2×2" },
  { id: 3, label: "3×3" },
];

const OPERATION_OPTIONS: Array<{ id: MatrixOperation; label: string }> = [
  { id: "add", label: "A + B" },
  { id: "subtract", label: "A − B" },
  { id: "multiply", label: "A × B" },
  { id: "determinant", label: "det(A)" },
  { id: "transpose", label: "Aᵀ" },
];

export default function MatrixCalculatorTool({
  backHref = "/category/student-academic",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    size,
    operation,
    matrixA,
    matrixB,
    result,
    copied,
    isPro: proActive,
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
  } = useMatrixCalculator({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const needsMatrixB =
    operation === "add" || operation === "subtract" || operation === "multiply";

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-indigo-50/65 dark:bg-[#090b1e] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] flex-col">
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#131736] text-slate-800 dark:text-indigo-50 border border-indigo-200/80 dark:border-indigo-500/20 hover:bg-indigo-50 dark:hover:bg-[#1b214d] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 bg-indigo-500/15 dark:bg-indigo-500/20 px-3 py-1.5 rounded-xl border border-indigo-500/25">
              <Crown className="h-3.5 w-3.5 text-indigo-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-300 bg-indigo-500/15 dark:bg-indigo-500/20 px-3 py-1.5 rounded-xl border border-indigo-500/30 hover:bg-indigo-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-indigo-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

        <div
          suppressHydrationWarning
          className="flex w-full flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#131736] text-slate-900 dark:text-indigo-50 border border-indigo-200/80 dark:border-indigo-500/20 shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-indigo-100 dark:border-indigo-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500 shrink-0">
                <Calculator className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Matrix Calculator
                </h1>
                <p className="text-xs text-slate-500 dark:text-indigo-200/70 truncate">
                  Add, subtract, multiply, transpose & find determinant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-[#0c0f26] text-slate-700 dark:text-indigo-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-700 dark:text-indigo-200">
              Dimension
            </span>
            <div className="inline-flex rounded-xl bg-indigo-50 dark:bg-[#0c0f26] p-0.5 border border-indigo-200/80 dark:border-indigo-800/70">
              {SIZE_OPTIONS.map((opt) => {
                const active = size === opt.id;
                const locked = !proActive && opt.id !== 2;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectSize(opt.id)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white dark:bg-indigo-500"
                        : "text-slate-700 dark:text-indigo-200"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {locked && (
                      <Lock className="h-2.5 w-2.5 text-indigo-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-1.5">
            {OPERATION_OPTIONS.map((op) => {
              const active = operation === op.id;
              const locked =
                !proActive &&
                (op.id === "determinant" || op.id === "transpose");
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => handleSelectOperation(op.id)}
                  className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white dark:bg-indigo-500"
                      : "bg-indigo-50/70 dark:bg-[#0c0f26] text-slate-700 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-800/70"
                  }`}
                >
                  <span>{op.label}</span>
                  {locked && <Lock className="h-2.5 w-2.5 text-indigo-500" />}
                </button>
              );
            })}
          </div>

          <div
            className={`mt-4 grid gap-3 ${
              needsMatrixB ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            <div className="rounded-2xl bg-indigo-50/60 dark:bg-[#0c0f26] border border-indigo-200/75 dark:border-indigo-800/70 p-3">
              <div className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300 mb-2">
                Matrix A ({size}×{size})
              </div>
              <div
                style={{
                  gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                }}
                className="grid gap-1.5"
              >
                {matrixA.map((row, rIdx) =>
                  row.map((val, cIdx) => (
                    <input
                      key={`a-${rIdx}-${cIdx}`}
                      type="number"
                      value={val}
                      onChange={(e) =>
                        handleCellChange("A", rIdx, cIdx, e.target.value)
                      }
                      aria-label={`Matrix A row ${rIdx + 1} column ${cIdx + 1}`}
                      className="h-9 w-full rounded-xl bg-white dark:bg-[#131736] border border-indigo-200/80 dark:border-indigo-800/70 text-center text-xs font-mono font-bold text-slate-900 dark:text-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    />
                  ))
                )}
              </div>
            </div>

            {needsMatrixB && (
              <div className="rounded-2xl bg-indigo-50/60 dark:bg-[#0c0f26] border border-indigo-200/75 dark:border-indigo-800/70 p-3">
                <div className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300 mb-2">
                  Matrix B ({size}×{size})
                </div>
                <div
                  style={{
                    gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                  }}
                  className="grid gap-1.5"
                >
                  {matrixB.map((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <input
                        key={`b-${rIdx}-${cIdx}`}
                        type="number"
                        value={val}
                        onChange={(e) =>
                          handleCellChange("B", rIdx, cIdx, e.target.value)
                        }
                        aria-label={`Matrix B row ${rIdx + 1} column ${
                          cIdx + 1
                        }`}
                        className="h-9 w-full rounded-xl bg-white dark:bg-[#131736] border border-indigo-200/80 dark:border-indigo-800/70 text-center text-xs font-mono font-bold text-slate-900 dark:text-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-2xl bg-indigo-50/80 dark:bg-[#0c0f26] border border-indigo-200/80 dark:border-indigo-800/70 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                Result
              </span>
              {!proActive && (
                <button
                  type="button"
                  onClick={openUpgradePrompt}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>3×3 & det/transpose</span>
                </button>
              )}
            </div>

            {result.scalar !== null ? (
              <div className="rounded-xl bg-white dark:bg-[#131736] border border-indigo-200/80 dark:border-indigo-800/70 px-4 py-3 text-center font-mono text-base font-bold text-indigo-700 dark:text-indigo-300">
                det(A) = {formatMatrixNumber(result.scalar)}
              </div>
            ) : (
              result.matrix && (
                <div
                  style={{
                    gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                  }}
                  className="grid gap-1.5"
                >
                  {result.matrix.map((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <div
                        key={`res-${rIdx}-${cIdx}`}
                        className="h-9 rounded-xl bg-white dark:bg-[#131736] border border-indigo-200/80 dark:border-indigo-800/70 flex items-center justify-center text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300"
                      >
                        {formatMatrixNumber(val)}
                      </div>
                    ))
                  )}
                </div>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleCopyResult()}
            className="mt-4 h-10 w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                <span>Copied Result</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Result</span>
              </>
            )}
          </button>
        </div>
      </div>

      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#131736] border border-indigo-200 dark:border-indigo-700/60 p-6 shadow-2xl text-slate-900 dark:text-indigo-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-indigo-200/75 mt-1.5 leading-relaxed">
              Unlock 3×3 matrices, determinant calculation, and matrix
              transpose with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-indigo-200 dark:border-indigo-800 text-slate-700 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-[#1b214d] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 text-white cursor-pointer"
              >
                View Pro Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}