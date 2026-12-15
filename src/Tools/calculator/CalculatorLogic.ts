
"use client";

import { useMemo, useState, useSyncExternalStore, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export type Operator = "+" | "-" | "*" | "/";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

function formatNumberDisplay(value: string): string {
  if (!value) return "0";

  if (value === "Cannot divide by 0" || value === "Error") {
    return value;
  }

  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function calculateOperation(
  a: number,
  b: number,
  op: Operator
): number | null {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) return null;
      return a / b;
    default:
      return b;
  }
}

function cleanResult(num: number): string {
  if (!Number.isFinite(num)) return "Error";

  const rounded = Number(num.toPrecision(12));
  return String(rounded);
}

export function useCalculator(backHref = "/categories/calculation-converter") {
  const router = useRouter();

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [displayValue, setDisplayValue] = useState<string>("0");
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForNewInput, setWaitingForNewInput] = useState(false);
  const [lastExpression, setLastExpression] = useState("");

  const handleBackClick = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  };

  const isErrorState =
    displayValue === "Cannot divide by 0" || displayValue === "Error";

  const handleClearAll = useCallback(() => {
    setDisplayValue("0");
    setStoredValue(null);
    setOperator(null);
    setWaitingForNewInput(false);
    setLastExpression("");
  }, []);

  const handleDelete = useCallback(() => {
    if (isErrorState) {
      handleClearAll();
      return;
    }

    if (waitingForNewInput) {
      setWaitingForNewInput(false);
      setDisplayValue("0");
      return;
    }

    if (displayValue.length <= 1) {
      setDisplayValue("0");
    } else {
      setDisplayValue((prev) => prev.slice(0, -1));
    }
  }, [displayValue, waitingForNewInput, isErrorState, handleClearAll]);

  const handleDigitOrDoubleZero = useCallback((
    token:
      | "0" | "00" | "1" | "2" | "3" | "4"
      | "5" | "6" | "7" | "8" | "9"
  ) => {
    if (isErrorState || waitingForNewInput) {
      const nextVal = token === "00" ? "0" : token;

      setDisplayValue(nextVal);
      setWaitingForNewInput(false);
      setLastExpression("");
      return;
    }

    if (displayValue === "0") {
      setDisplayValue(token === "00" ? "0" : token);
      return;
    }

    if (displayValue.replace(/[^0-9]/g, "").length >= 14) return;

    setDisplayValue((prev) => `${prev}${token}`);
  }, [displayValue, isErrorState, waitingForNewInput]);

  const handleDecimal = useCallback(() => {
    if (isErrorState || waitingForNewInput) {
      setDisplayValue("0.");
      setWaitingForNewInput(false);
      setLastExpression("");
      return;
    }

    if (!displayValue.includes(".")) {
      setDisplayValue((prev) => `${prev}.`);
    }
  }, [displayValue, isErrorState, waitingForNewInput]);

  const handleOperator = useCallback((nextOp: Operator) => {
    if (isErrorState) return;

    const currentNum = parseFloat(displayValue);

    if (Number.isNaN(currentNum)) return;

    setLastExpression("");

    if (storedValue === null) {
      setStoredValue(currentNum);
    } else if (operator && !waitingForNewInput) {
      const computed = calculateOperation(
        storedValue,
        currentNum,
        operator
      );

      if (computed === null) {
        setDisplayValue("Cannot divide by 0");
        setStoredValue(null);
        setOperator(null);
        setWaitingForNewInput(true);
        return;
      }

      const cleaned = cleanResult(computed);

      setStoredValue(Number(cleaned));
      setDisplayValue(cleaned);
    }

    setOperator(nextOp);
    setWaitingForNewInput(true);
  }, [displayValue, storedValue, operator, waitingForNewInput, isErrorState]);

  const handleEquals = useCallback(() => {
    if (isErrorState || operator === null || storedValue === null) {
      return;
    }

    const currentNum = parseFloat(displayValue);

    if (Number.isNaN(currentNum)) return;

    const expression = `${formatNumberDisplay(
      cleanResult(storedValue)
    )} ${operator} ${formatNumberDisplay(displayValue)} =`;

    setLastExpression(expression);

    const computed = calculateOperation(
      storedValue,
      currentNum,
      operator
    );

    if (computed === null) {
      setDisplayValue("Cannot divide by 0");
    } else {
      setDisplayValue(cleanResult(computed));
    }

    setStoredValue(null);
    setOperator(null);
    setWaitingForNewInput(true);
  }, [displayValue, operator, storedValue, isErrorState]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;


      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable ||
        (target?.tagName === "SELECT")
      ) {
        return;
      }

      const key = event.key;

      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        handleDigitOrDoubleZero(key as
          | "0" | "1" | "2" | "3" | "4"
          | "5" | "6" | "7" | "8" | "9");
        return;
      }

      switch (key) {
        case "+":
        case "-":
        case "*":
        case "/":
          event.preventDefault();
          handleOperator(key as Operator);
          break;

        case "Enter":
        case "=":
          event.preventDefault();
          handleEquals();
          break;

        case "Backspace":
          event.preventDefault();
          handleDelete();
          break;

        case "Escape":
          event.preventDefault();
          handleClearAll();
          break;

        case ".":
        case ",":
          event.preventDefault();
          handleDecimal();
          break;

        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    handleDigitOrDoubleZero,
    handleOperator,
    handleEquals,
    handleDelete,
    handleClearAll,
    handleDecimal,
  ]);

  const formattedDisplay = useMemo(
    () => formatNumberDisplay(displayValue),
    [displayValue]
  );

  const expressionDisplay =
    operator !== null && storedValue !== null
      ? `${formatNumberDisplay(
          cleanResult(storedValue)
        )} ${operator} ${
          waitingForNewInput
            ? ""
            : formatNumberDisplay(displayValue)
        }`
      : lastExpression;

  return {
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
  };
}
