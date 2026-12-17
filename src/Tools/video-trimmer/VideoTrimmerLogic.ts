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

export type VideoSpeedOption = 0.5 | 1 | 1.25 | 1.5 | 2;
export type VideoQualityOption = "standard" | "high" | "original";

export interface UseVideoTrimmerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function formatSecToTime(sec: number): string {
  const safe = Math.max(0, sec);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = Math.floor(safe % 60);
  const tenths = Math.floor((safe - Math.floor(safe)) * 10);

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}.${tenths}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0"
  )}.${tenths}`;
}

function getQualityMaxDim(quality: VideoQualityOption): number {
  if (quality === "standard") return 1280;
  if (quality === "high") return 1920;
  return 4096;
}

function getQualityBitrate(quality: VideoQualityOption): number {
  if (quality === "standard") return 2_000_000;
  if (quality === "high") return 4_500_000;
  return 6_000_000;
}

function pickSupportedRecorderMime(): { mimeType: string; ext: "mp4" | "webm" } {
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "", ext: "mp4" };
  }

  const candidates: Array<{ mimeType: string; ext: "mp4" | "webm" }> = [
    { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
    { mimeType: "video/mp4", ext: "mp4" },
    { mimeType: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mimeType: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mimeType: "video/webm", ext: "webm" },
  ];

  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mimeType)) {
      return item;
    }
  }

  return { mimeType: "", ext: "mp4" };
}

export function useVideoTrimmer(
  optionsOrBackHref: UseVideoTrimmerOptions | string = "/category/video-tool"
) {
  const normalized = useMemo<UseVideoTrimmerOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/video-tool",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/video-tool";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoUrlRef = useRef<string>("");
  const exportingRef = useRef<boolean>(false);

  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videoName, setVideoName] = useState<string>("");
  const [durationSec, setDurationSec] = useState<number>(0);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [startSec, setStartSec] = useState<number>(0);
  const [endSec, setEndSec] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [speed, setSpeed] = useState<VideoSpeedOption>(1);
  const [quality, setQuality] = useState<VideoQualityOption>("standard");
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [downloadedNotice, setDownloadedNotice] = useState<boolean>(false);
  const [statusError, setStatusError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
      }
    };
  }, []);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveSpeed: VideoSpeedOption = isPro ? speed : 1;
  const effectiveQuality: VideoQualityOption = isPro ? quality : "standard";

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !soundEnabled;
    el.playbackRate = effectiveSpeed;
  }, [soundEnabled, effectiveSpeed, videoUrl]);

  const handleVideoUpload = useCallback((file: File | null) => {
    if (!file) return;
    setStatusError("");
    setDownloadedNotice(false);
    setExportProgress(0);

    if (!file.type.startsWith("video/")) {
      setStatusError("Please select a valid video file (MP4, WebM, MOV, etc.).");
      return;
    }

    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = "";
    }

    const url = URL.createObjectURL(file);
    videoUrlRef.current = url;
    setVideoUrl(url);
    setVideoName(file.name.replace(/\.[^/.]+$/, "") || "trimmed-video");
    setDurationSec(0);
    setCurrentTimeSec(0);
    setStartSec(0);
    setEndSec(0);
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    const total = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
    setDurationSec(total);
    setStartSec(0);
    setEndSec(total);
    setCurrentTimeSec(0);
    if (total > 200) {
      setStatusError(
        "Long video detected. Only the selected Start to End range will be exported."
      );
    }
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    setCurrentTimeSec(el.currentTime);
    if (endSec > startSec && el.currentTime >= endSec) {
      el.pause();
      el.currentTime = startSec;
      setCurrentTimeSec(startSec);
    }
  }, [startSec, endSec]);

  const handleSetStartFromCurrent = useCallback(() => {
    const nextStart = Math.min(currentTimeSec, Math.max(0, endSec - 0.5));
    setStartSec(Number(nextStart.toFixed(1)));
  }, [currentTimeSec, endSec]);

  const handleSetEndFromCurrent = useCallback(() => {
    const nextEnd = Math.max(currentTimeSec, Math.min(durationSec, startSec + 0.5));
    setEndSec(Number(nextEnd.toFixed(1)));
  }, [currentTimeSec, durationSec, startSec]);

  const handleStartChange = useCallback(
    (val: number) => {
      const clamped = Math.max(0, Math.min(val, Math.max(0, endSec - 0.5)));
      setStartSec(Number(clamped.toFixed(1)));
      if (videoRef.current && videoRef.current.currentTime < clamped) {
        videoRef.current.currentTime = clamped;
      }
    },
    [endSec]
  );

  const handleEndChange = useCallback(
    (val: number) => {
      const maxVal = durationSec > 0 ? durationSec : val;
      const clamped = Math.max(startSec + 0.5, Math.min(val, maxVal));
      setEndSec(Number(clamped.toFixed(1)));
    },
    [durationSec, startSec]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleSelectSpeed = useCallback(
    (nextSpeed: VideoSpeedOption) => {
      if (!isPro && nextSpeed !== 1) {
        openUpgradePrompt();
        return;
      }
      setSpeed(nextSpeed);
    },
    [isPro, openUpgradePrompt]
  );

  const handleSelectQuality = useCallback(
    (nextQuality: VideoQualityOption) => {
      if (!isPro && nextQuality !== "standard") {
        openUpgradePrompt();
        return;
      }
      setQuality(nextQuality);
    },
    [isPro, openUpgradePrompt]
  );

  const handleDownloadTrimmed = useCallback(async () => {
    if (!videoUrl || exportingRef.current) return;
    if (typeof MediaRecorder === "undefined") {
      setStatusError("Video export is not supported in this browser.");
      return;
    }

    const trimStart = Math.max(0, startSec);
    const trimEnd =
      endSec > trimStart
        ? endSec
        : durationSec > trimStart
          ? durationSec
          : trimStart + 5;
    const trimSpan = Math.max(0.5, trimEnd - trimStart);

    setStatusError("");
    setDownloadedNotice(false);
    exportingRef.current = true;
    setIsExporting(true);
    setExportProgress(1);

    const tempVideo = document.createElement("video");
    tempVideo.src = videoUrl;
    tempVideo.muted = !soundEnabled;
    tempVideo.playbackRate = effectiveSpeed;
    tempVideo.playsInline = true;

    let frameTimerId = 0;

    try {
      await new Promise<void>((resolve, reject) => {
        const onLoaded = () => {
          cleanup();
          resolve();
        };
        const onErr = () => {
          cleanup();
          reject(new Error("Could not load video metadata."));
        };
        const cleanup = () => {
          tempVideo.removeEventListener("loadedmetadata", onLoaded);
          tempVideo.removeEventListener("error", onErr);
        };
        tempVideo.addEventListener("loadedmetadata", onLoaded);
        tempVideo.addEventListener("error", onErr);
      });

      if (trimStart > 0) {
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            tempVideo.removeEventListener("seeked", onSeeked);
            resolve();
          };
          tempVideo.addEventListener("seeked", onSeeked);
          tempVideo.currentTime = trimStart;
        });
      }

      const maxDim = getQualityMaxDim(effectiveQuality);
      const rawW = Math.max(240, tempVideo.videoWidth || 640);
      const rawH = Math.max(160, tempVideo.videoHeight || 360);
      const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
      const width = Math.max(240, Math.round(rawW * scale));
      const height = Math.max(160, Math.round(rawH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not create video canvas context.");
      }

      const fps = 24;
      const canvasStream = canvas.captureStream(fps);
      const combinedTracks = [...canvasStream.getVideoTracks()];

      if (soundEnabled) {
        const mediaEl = tempVideo as HTMLVideoElement & {
          captureStream?: () => MediaStream;
          mozCaptureStream?: () => MediaStream;
        };
        const sourceStream =
          mediaEl.captureStream?.() || mediaEl.mozCaptureStream?.();
        if (sourceStream) {
          combinedTracks.push(...sourceStream.getAudioTracks());
        }
      }

      const recordStream = new MediaStream(combinedTracks);
      const { mimeType, ext } = pickSupportedRecorderMime();
      const recorder = new MediaRecorder(recordStream, {
        videoBitsPerSecond: getQualityBitrate(effectiveQuality),
        ...(combinedTracks.some((t) => t.kind === "audio")
          ? { audioBitsPerSecond: 128_000 }
          : {}),
        ...(mimeType ? { mimeType } : {}),
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      const recordingDone = new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () => {
          const finalMime =
            recorder.mimeType ||
            mimeType ||
            (ext === "mp4" ? "video/mp4" : "video/webm");
          resolve(new Blob(chunks, { type: finalMime }));
        };
        recorder.onerror = () => {
          reject(new Error("Failed while rendering trimmed video."));
        };
      });

      const finishTrim = () => {
        if (frameTimerId) {
          window.clearInterval(frameTimerId);
          frameTimerId = 0;
        }
        ctx.drawImage(tempVideo, 0, 0, width, height);
        setExportProgress(100);
        tempVideo.pause();
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      };

      const drawFrame = () => {
        ctx.drawImage(tempVideo, 0, 0, width, height);
        const elapsed = Math.max(0, tempVideo.currentTime - trimStart);
        const pct = Math.min(99, Math.max(1, Math.round((elapsed / trimSpan) * 100)));
        setExportProgress(pct);

        if (tempVideo.currentTime >= trimEnd || tempVideo.ended) {
          finishTrim();
        }
      };

      recorder.start(1000);
      await tempVideo.play();
      drawFrame();

      frameTimerId = window.setInterval(() => {
        if (!tempVideo.ended && !tempVideo.paused && exportingRef.current) {
          drawFrame();
        }
      }, Math.round(1000 / fps));

      tempVideo.onended = () => {
        if (exportingRef.current) {
          finishTrim();
        }
      };

      const outputBlob = await recordingDone;
      const downloadExt = outputBlob.type.includes("mp4") ? "mp4" : ext;
      const url = URL.createObjectURL(outputBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${videoName || "trimmed-video"}.${downloadExt}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDownloadedNotice(true);
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not export trimmed video.";
      setStatusError(msg);
    } finally {
      if (frameTimerId) {
        window.clearInterval(frameTimerId);
      }
      tempVideo.pause();
      exportingRef.current = false;
      setIsExporting(false);
    }
  }, [videoUrl, startSec, endSec, durationSec, soundEnabled, effectiveSpeed, effectiveQuality, videoName]);

  const handleReset = useCallback(() => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = "";
    }
    setVideoUrl("");
    setVideoName("");
    setDurationSec(0);
    setCurrentTimeSec(0);
    setStartSec(0);
    setEndSec(0);
    setSoundEnabled(true);
    setSpeed(1);
    setQuality("standard");
    setExportProgress(0);
    setDownloadedNotice(false);
    setStatusError("");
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
    videoRef,
    videoUrl,
    durationSec,
    currentTimeSec,
    startSec,
    endSec,
    soundEnabled,
    speed: effectiveSpeed,
    quality: effectiveQuality,
    isExporting,
    exportProgress,
    downloadedNotice,
    statusError,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleVideoUpload,
    handleLoadedMetadata,
    handleTimeUpdate,
    handleSetStartFromCurrent,
    handleSetEndFromCurrent,
    handleStartChange,
    handleEndChange,
    handleToggleSound,
    handleSelectSpeed,
    handleSelectQuality,
    handleDownloadTrimmed,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}