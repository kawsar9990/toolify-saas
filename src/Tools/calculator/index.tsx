"use client";

import { ArrowLeft } from "lucide-react";
import { useCalculator } from "./CalculatorLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

export default function CalculatorTool({
  backHref = "/categories/calculation-converter",
}: {
  backHref?: string;
}) {
  const {
    mounted,
    operator,
    formattedDisplay,
    expressionDisplay,
    handleBackClick,
    handleClearAll,
    handleDelete,
    handleDigitOrDoubleZero,
    handleDecimal,
    handleOperator,
    handleEquals,
  } = useCalculator(backHref);

  const keyBtnBase =
    "flex h-[62px] sm:h-[64px] items-center justify-center " +
    "cursor-pointer rounded-2xl text-xl sm:text-2xl font-medium " +
    "transition-all duration-150 select-none active:scale-95 " +
    "bg-[#eef2f6] text-slate-800 " +
    "shadow-[4px_4px_10px_rgba(15,23,42,0.08),-4px_-4px_10px_rgba(255,255,255,0.9)] " +
    "hover:bg-[#e5ebf2] " +
    "dark:bg-[#2b343e] dark:text-slate-100 " +
    "dark:shadow-[4px_4px_10px_rgba(0,0,0,0.35),-3px_-3px_8px_rgba(255,255,255,0.04)] " +
    "dark:hover:bg-[#313b47]";

  const accentBtn =
    "text-[#0d9488] dark:text-[#2dd4bf] font-semibold";

  if (!mounted) {
    return (
      <ToolLoader />
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden sm:h-auto sm:min-h-dvh sm:overflow-x-hidden sm:overflow-y-auto bg-gradient-to-br from-sky-100 via-slate-100 to-indigo-100 dark:from-[#0f172a] dark:via-[#111827] dark:to-[#1e293b] flex flex-col sm:items-center sm:justify-center sm:py-6 sm:px-6">
      <div className="flex h-full w-full flex-col sm:h-auto sm:w-full sm:max-w-[390px]">
        <div className="hidden sm:flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium bg-white/85 text-slate-800 hover:bg-white shadow-sm border border-slate-200/80 dark:bg-slate-800/85 dark:text-slate-100 dark:hover:bg-slate-800 dark:border-slate-700/80 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

        <div
          suppressHydrationWarning
          className="flex h-full w-full flex-col justify-between overflow-hidden sm:h-auto sm:min-h-0 sm:overflow-visible sm:rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-[#f4f7fa] text-slate-900 sm:shadow-2xl dark:bg-[#27303a] dark:text-white dark:sm:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <div className="flex-1 sm:flex-none flex flex-col justify-end items-end px-1 pt-4 pb-6 sm:pt-4 sm:pb-7 min-h-[120px] sm:min-h-[150px]">
            {expressionDisplay && (
              <div className="w-full text-right text-lg sm:text-xl font-medium tracking-wide text-slate-500 dark:text-slate-400 mb-2.5 break-all">
                {expressionDisplay}
              </div>
            )}

            <div
              aria-live="polite"
              className="w-full text-right font-light tracking-tight break-all text-5xl sm:text-[62px] leading-none text-slate-900 dark:text-slate-100"
            >
              {formattedDisplay}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 sm:gap-3.5 pb-1 sm:pb-0 shrink-0">
            <button
              type="button"
              onClick={handleClearAll}
              aria-label="Clear all"
              className={`${keyBtnBase} ${accentBtn}`}
            >
              AC
            </button>

            <button
              type="button"
              onClick={handleDelete}
              aria-label="Delete last digit"
              className={`${keyBtnBase} ${accentBtn}`}
            >
              DE
            </button>

            <button
              type="button"
              onClick={handleDecimal}
              aria-label="Decimal"
              className={`${keyBtnBase} ${accentBtn} text-2xl leading-none`}
            >
              .
            </button>

            <button
              type="button"
              onClick={() => handleOperator("/")}
              aria-label="Divide"
              className={`${keyBtnBase} ${accentBtn} ${
                operator === "/" ? "ring-2 ring-teal-400/60" : ""
              }`}
            >
              /
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("7")}
              className={keyBtnBase}
            >
              7
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("8")}
              className={keyBtnBase}
            >
              8
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("9")}
              className={keyBtnBase}
            >
              9
            </button>

            <button
              type="button"
              onClick={() => handleOperator("*")}
              aria-label="Multiply"
              className={`${keyBtnBase} ${accentBtn} ${
                operator === "*" ? "ring-2 ring-teal-400/60" : ""
              }`}
            >
              x
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("4")}
              className={keyBtnBase}
            >
              4
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("5")}
              className={keyBtnBase}
            >
              5
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("6")}
              className={keyBtnBase}
            >
              6
            </button>

            <button
              type="button"
              onClick={() => handleOperator("-")}
              aria-label="Subtract"
              className={`${keyBtnBase} ${accentBtn} ${
                operator === "-" ? "ring-2 ring-teal-400/60" : ""
              }`}
            >
              -
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("1")}
              className={keyBtnBase}
            >
              1
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("2")}
              className={keyBtnBase}
            >
              2
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("3")}
              className={keyBtnBase}
            >
              3
            </button>

            <button
              type="button"
              onClick={() => handleOperator("+")}
              aria-label="Add"
              className={`${keyBtnBase} ${accentBtn} ${
                operator === "+" ? "ring-2 ring-teal-400/60" : ""
              }`}
            >
              +
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("00")}
              className={keyBtnBase}
            >
              00
            </button>

            <button
              type="button"
              onClick={() => handleDigitOrDoubleZero("0")}
              className={keyBtnBase}
            >
              0
            </button>

            <button
              type="button"
              onClick={handleEquals}
              aria-label="Equals"
              className={`col-span-2 ${keyBtnBase} ${accentBtn}`}
            >
              =
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}