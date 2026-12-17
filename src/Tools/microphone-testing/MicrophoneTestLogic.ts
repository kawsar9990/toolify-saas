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

export type MicTestStatus =
  | "idle"
  | "listening"
  | "denied"
  | "not-found"
  | "unsupported"
  | "error";

export interface UseMicrophoneTestOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function useMicrophoneTest(
  optionsOrBackHref:
    | UseMicrophoneTestOptions
    | string = "/categories/ai-coding"
) {
  const normalized = useMemo<UseMicrophoneTestOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/ai-coding",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/ai-coding";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [status, setStatus] = useState<MicTestStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [deviceLabel, setDeviceLabel] = useState<string>("Default Microphone");
  const [volumePercent, setVolumePercent] = useState<number>(0);
  const [peakPercent, setPeakPercent] = useState<number>(0);
  const [bars, setBars] = useState<number[]>(() => Array(16).fill(4));
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const stopMicTest = useCallback((nextStatus: MicTestStatus = "idle") => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setVolumePercent(0);
    setBars(Array(16).fill(4));
    setStatus(nextStatus);
  }, []);

  const startMicTest = useCallback(async () => {
    if (typeof window === "undefined") return;
    stopMicTest("idle");
    setErrorMessage("");
    setPeakPercent(0);

    const mediaDevices = navigator.mediaDevices;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!mediaDevices || typeof mediaDevices.getUserMedia !== "function" || !AudioCtx) {
      setStatus("unsupported");
      setErrorMessage("Microphone audio API is not supported in this browser.");
      return;
    }

    try {
      const stream = await mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
        video: false,
      });

      const track = stream.getAudioTracks()[0];
      if (track && track.label) {
        setDeviceLabel(track.label);
      } else {
        setDeviceLabel("Active Microphone");
      }

      const audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.75;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = audioCtx;
      setStatus("listening");

      const timeDomain = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!audioCtxRef.current || !streamRef.current) return;

        analyser.getByteTimeDomainData(timeDomain);
        analyser.getByteFrequencyData(freqData);

        let sumSquares = 0;
        for (let i = 0; i < timeDomain.length; i += 1) {
          const norm = (timeDomain[i] - 128) / 128;
          sumSquares += norm * norm;
        }
        const rms = Math.sqrt(sumSquares / timeDomain.length);
        const level = Math.min(100, Math.round(rms * 280));

        setVolumePercent(level);
        setPeakPercent((prev) => (level > prev ? level : prev));

        const nextBars: number[] = [];
        const bucketCount = 16;
        const step = Math.max(1, Math.floor(freqData.length / bucketCount));
        for (let b = 0; b < bucketCount; b += 1) {
          const val = freqData[b * step] ?? 0;
          const pct = Math.max(6, Math.min(100, Math.round((val / 255) * 100)));
          nextBars.push(pct);
        }
        setBars(nextBars);

        rafIdRef.current = requestAnimationFrame(tick);
      };

      rafIdRef.current = requestAnimationFrame(tick);
    } catch (err) {
      const domErr = err as { name?: string; message?: string };
      if (domErr?.name === "NotAllowedError" || domErr?.name === "PermissionDeniedError") {
        setStatus("denied");
        setErrorMessage("Microphone permission was denied. Allow mic access in browser settings.");
      } else if (domErr?.name === "NotFoundError" || domErr?.name === "DevicesNotFoundError") {
        setStatus("not-found");
        setErrorMessage("No microphone device was detected.");
      } else {
        setStatus("error");
        setErrorMessage(domErr?.message || "Could not start microphone test.");
      }
    }
  }, [stopMicTest]);

  useEffect(() => {
    return () => {
      stopMicTest("idle");
    };
  }, [stopMicTest]);

  const handleReset = useCallback(() => {
    stopMicTest("idle");
    setErrorMessage("");
    setPeakPercent(0);
    setDeviceLabel("Default Microphone");
    setCopied(false);
  }, [stopMicTest]);

  const handleCopyReport = useCallback(async () => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }

    const summary = [
      "Microphone Test Report",
      `- Device: ${deviceLabel}`,
      `- Status: ${status}`,
      `- Current Volume: ${volumePercent}%`,
      `- Peak Level: ${peakPercent}%`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [isPro, openUpgradePrompt, deviceLabel, status, volumePercent, peakPercent]);

  const handleBackClick = useCallback(() => {
    stopMicTest("idle");
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [stopMicTest, router, backHref]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    status,
    errorMessage,
    deviceLabel,
    volumePercent,
    peakPercent,
    bars,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    startMicTest,
    stopMicTest,
    handleReset,
    handleCopyReport,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}