"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export interface StopwatchLap {
  id: number;
  lapNumber: number;
  lapTimeMs: number;
  totalTimeMs: number;
}

export interface UseStopwatchOptions {
  backHref?: string;
}

export function formatStopwatchTime(ms: number): {
  main: string;
  centiseconds: string;
} {
  const safeMs = Math.max(0, Math.floor(ms));
  const centisecondsVal = Math.floor((safeMs % 1000) / 10);
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad2 = (n: number) => String(n).padStart(2, "0");

  const main =
    hours > 0
      ? `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
      : `${pad2(minutes)}:${pad2(seconds)}`;

  return {
    main,
    centiseconds: `.${pad2(centisecondsVal)}`,
  };
}

export function useStopwatch(
  optionsOrBackHref: UseStopwatchOptions | string = "/categories/productivity"
) {
  const backHref = useMemo(() => {
    if (typeof optionsOrBackHref === "string") {
      return optionsOrBackHref;
    }
    return optionsOrBackHref.backHref ?? "/categories/productivity";
  }, [optionsOrBackHref]);

  const router = useRouter();

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<StopwatchLap[]>([]);

  const startTimeRef = useRef<number>(0);
  const accumulatedMsRef = useRef<number>(0);
  const lastLapTotalRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  const getCurrentElapsed = useCallback(() => {
    if (!isRunning) return accumulatedMsRef.current;
    return accumulatedMsRef.current + (performance.now() - startTimeRef.current);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    const tick = () => {
      setElapsedMs(
        accumulatedMsRef.current + (performance.now() - startTimeRef.current)
      );
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [isRunning]);

  const handleStartPause = useCallback(() => {
    if (isRunning) {
      const nowElapsed =
        accumulatedMsRef.current + (performance.now() - startTimeRef.current);
      accumulatedMsRef.current = nowElapsed;
      setElapsedMs(nowElapsed);
      setIsRunning(false);
    } else {
      startTimeRef.current = performance.now();
      setIsRunning(true);
    }
  }, [isRunning]);

  const handleLap = useCallback(() => {
    const currentTotal = getCurrentElapsed();
    if (currentTotal <= 0 && laps.length === 0) return;

    const lapDuration = Math.max(0, currentTotal - lastLapTotalRef.current);
    lastLapTotalRef.current = currentTotal;

    setLaps((prev) => [
      {
        id: Date.now() + prev.length + 1,
        lapNumber: prev.length + 1,
        lapTimeMs: lapDuration,
        totalTimeMs: currentTotal,
      },
      ...prev,
    ]);
  }, [getCurrentElapsed, laps.length]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    accumulatedMsRef.current = 0;
    lastLapTotalRef.current = 0;
    startTimeRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  }, []);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const lapStats = useMemo(() => {
    if (laps.length < 2) {
      return { fastestId: null as number | null, slowestId: null as number | null };
    }
    let fastest = laps[0];
    let slowest = laps[0];
    for (const item of laps) {
      if (item.lapTimeMs < fastest.lapTimeMs) fastest = item;
      if (item.lapTimeMs > slowest.lapTimeMs) slowest = item;
    }
    return {
      fastestId: fastest.id,
      slowestId: slowest.id,
    };
  }, [laps]);

  const formattedTime = useMemo(
    () => formatStopwatchTime(elapsedMs),
    [elapsedMs]
  );

  return {
    mounted,
    elapsedMs,
    formattedTime,
    isRunning,
    laps,
    fastestLapId: lapStats.fastestId,
    slowestLapId: lapStats.slowestId,
    handleStartPause,
    handleLap,
    handleReset,
    handleBackClick,
  };
}