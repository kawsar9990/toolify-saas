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

export type SpeedTestPhase =
  | "idle"
  | "ping"
  | "download"
  | "upload"
  | "done";

export interface SpeedTestRecord {
  id: string;
  pingMs: number;
  downloadMbps: number;
  uploadMbps: number | null;
  testedAt: string;
}

export interface UseInternetSpeedOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function formatTimeShort(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Just now";
  }
}

function bytesToMbps(bytes: number, elapsedMs: number): number {
  const safeMs = Math.max(1, elapsedMs);
  const bits = bytes * 8;
  const seconds = safeMs / 1000;
  const mbps = bits / seconds / 1_000_000;
  return Number(Math.max(0, mbps).toFixed(2));
}

export function useInternetSpeed(
  optionsOrBackHref: UseInternetSpeedOptions | string = "/categories/productivity"
) {
  const normalized = useMemo<UseInternetSpeedOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/productivity",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/productivity";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [phase, setPhase] = useState<SpeedTestPhase>("idle");
  const [progress, setProgress] = useState<number>(0);
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [uploadMbps, setUploadMbps] = useState<number | null>(null);
  const [history, setHistory] = useState<SpeedTestRecord[]>([]);
  const [error, setError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const isRunning =
    phase === "ping" || phase === "download" || phase === "upload";

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const measurePing = useCallback(async (): Promise<number> => {
    const samples: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      const start = performance.now();
      const res = await fetch(
        `/api/speed-test?size=65536&ping=${i}&t=${Date.now()}`,
        { cache: "no-store" }
      );
      await res.arrayBuffer();
      const end = performance.now();
      samples.push(end - start);
    }
    const avg = samples.reduce((acc, v) => acc + v, 0) / samples.length;
    return Math.max(1, Math.round(avg));
  }, []);

  const measureDownload = useCallback(async (): Promise<number> => {
    const payloadBytes = 3 * 1024 * 1024; 
    const start = performance.now();
    const res = await fetch(
      `/api/speed-test?size=${payloadBytes}&t=${Date.now()}`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      throw new Error("Download speed test request failed.");
    }
    const buf = await res.arrayBuffer();
    const end = performance.now();
    return bytesToMbps(buf.byteLength, end - start);
  }, []);

  const measureUpload = useCallback(async (): Promise<number> => {
    const uploadBytes = 1.5 * 1024 * 1024; 
    const payload = new Uint8Array(uploadBytes);
    for (let i = 0; i < payload.length; i += 257) {
      payload[i] = (i * 31) & 0xff;
    }

    const start = performance.now();
    const res = await fetch(`/api/speed-test?t=${Date.now()}`, {
      method: "POST",
      body: payload,
      headers: {
        "Content-Type": "application/octet-stream",
        "Cache-Control": "no-store",
      },
    });
    if (!res.ok) {
      throw new Error("Upload speed test request failed.");
    }
    await res.arrayBuffer();
    const end = performance.now();
    return bytesToMbps(uploadBytes, end - start);
  }, []);

  const handleRunTest = useCallback(async () => {
    setError("");
    setProgress(5);
    setPingMs(null);
    setDownloadMbps(null);
    setUploadMbps(null);

    try {
      setPhase("ping");
      setProgress(15);
      const measuredPing = await measurePing();
      setPingMs(measuredPing);
      setProgress(35);

      setPhase("download");
      setProgress(50);
      const measuredDownload = await measureDownload();
      setDownloadMbps(measuredDownload);

      let measuredUpload: number | null = null;
      if (isPro) {
        setPhase("upload");
        setProgress(75);
        measuredUpload = await measureUpload();
        setUploadMbps(measuredUpload);
      }

      setProgress(100);
      setPhase("done");

      if (isPro) {
        const entry: SpeedTestRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          pingMs: measuredPing,
          downloadMbps: measuredDownload,
          uploadMbps: measuredUpload,
          testedAt: formatTimeShort(),
        };
        setHistory((prev) => [entry, ...prev].slice(0, 15));
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not complete speed test. Check your connection.";
      setError(msg);
      setPhase("idle");
      setProgress(0);
    }
  }, [isPro, measurePing, measureDownload, measureUpload]);

  const handleReset = useCallback(() => {
    setPhase("idle");
    setProgress(0);
    setPingMs(null);
    setDownloadMbps(null);
    setUploadMbps(null);
    setError("");
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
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
    phase,
    isRunning,
    progress,
    pingMs,
    downloadMbps,
    uploadMbps,
    history,
    error,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleRunTest,
    handleReset,
    handleClearHistory,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}