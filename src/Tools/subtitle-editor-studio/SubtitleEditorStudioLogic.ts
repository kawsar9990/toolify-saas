"use client";

import React, {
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

export interface SubtitleCue {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
}

export interface UseSubtitleEditorStudioOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_CUES: SubtitleCue[] = [
  {
    id: "cue-1",
    startMs: 500,
    endMs: 3500,
    text: "Upload a video and sync subtitles in real time.",
  },
  {
    id: "cue-2",
    startMs: 4000,
    endMs: 7500,
    text: "Use Set Start & Set End while playing the video.",
  },
];

export function formatMsToTime(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  const hours = Math.floor(safe / 3_600_000);
  const minutes = Math.floor((safe % 3_600_000) / 60_000);
  const seconds = Math.floor((safe % 60_000) / 1_000);
  const millis = safe % 1_000;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0"
  )}.${String(millis).padStart(3, "0")}`;
}

function parseLooseTimeToMs(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(":");
  if (parts.length < 2 || parts.length > 3) return null;

  let hours = 0;
  let minutes = 0;
  let secPart = "";

  if (parts.length === 3) {
    hours = Number(parts[0]);
    minutes = Number(parts[1]);
    secPart = parts[2];
  } else {
    minutes = Number(parts[0]);
    secPart = parts[1];
  }

  const normalizedSec = secPart.replace(",", ".");
  const seconds = Number(normalizedSec);

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds) ||
    hours < 0 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds >= 60
  ) {
    return null;
  }

  return Math.round(((hours * 60 + minutes) * 60 + seconds) * 1000);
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

export function useSubtitleEditorStudio(
  optionsOrBackHref:
    | UseSubtitleEditorStudioOptions
    | string = "/category/video-tool"
) {
  const normalized = useMemo<UseSubtitleEditorStudioOptions>(() => {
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
  const [currentTimeMs, setCurrentTimeMs] = useState<number>(0);
  const [cues, setCues] = useState<SubtitleCue[]>(DEFAULT_CUES);
  const [shiftMsInput, setShiftMsInput] = useState<string>("500");
  const [fontSizePct, setFontSizePct] = useState<number>(5);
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

  const effectiveFontSizePct = isPro ? fontSizePct : 5;

  const activeCue = useMemo(() => {
    return (
      cues.find(
        (cue) => currentTimeMs >= cue.startMs && currentTimeMs <= cue.endMs
      ) || null
    );
  }, [cues, currentTimeMs]);

  const handleVideoUpload = useCallback((file: File | null) => {
    if (!file) return;
    setStatusError("");
    setDownloadedNotice(false);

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
    setVideoName(file.name.replace(/\.[^/.]+$/, "") || "video");
    setCurrentTimeMs(0);
    setExportProgress(0);
  }, []);

  const handleVideoTimeUpdate = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    setCurrentTimeMs(Math.round(el.currentTime * 1000));
  }, []);

  const handleAddCueAtCurrentTime = useCallback(() => {
    setStatusError("");
    const startMs = Math.max(0, currentTimeMs);
    const endMs = startMs + 3000;
    setCues((prev) => [
      ...prev,
      {
        id: `cue-${Date.now()}-${prev.length}`,
        startMs,
        endMs,
        text: "New subtitle line",
      },
    ]);
  }, [currentTimeMs]);

  const handleSetCueStartFromVideo = useCallback(
    (id: string) => {
      const startMs = Math.max(0, currentTimeMs);
      setCues((prev) =>
        prev.map((cue) => {
          if (cue.id !== id) return cue;
          return {
            ...cue,
            startMs,
            endMs: Math.max(startMs + 500, cue.endMs),
          };
        })
      );
    },
    [currentTimeMs]
  );

  const handleSetCueEndFromVideo = useCallback(
    (id: string) => {
      const endMs = Math.max(500, currentTimeMs);
      setCues((prev) =>
        prev.map((cue) => {
          if (cue.id !== id) return cue;
          return {
            ...cue,
            startMs: Math.min(cue.startMs, Math.max(0, endMs - 500)),
            endMs,
          };
        })
      );
    },
    [currentTimeMs]
  );

  const handleDeleteCue = useCallback((id: string) => {
    setCues((prev) => prev.filter((cue) => cue.id !== id));
  }, []);

  const handleUpdateCueText = useCallback((id: string, nextText: string) => {
    setCues((prev) =>
      prev.map((cue) => (cue.id === id ? { ...cue, text: nextText } : cue))
    );
  }, []);

  const handleUpdateCueStart = useCallback((id: string, rawTime: string) => {
    const parsed = parseLooseTimeToMs(rawTime);
    if (parsed === null) return;
    setCues((prev) =>
      prev.map((cue) => {
        if (cue.id !== id) return cue;
        return {
          ...cue,
          startMs: parsed,
          endMs: Math.max(parsed + 500, cue.endMs),
        };
      })
    );
  }, []);

  const handleUpdateCueEnd = useCallback((id: string, rawTime: string) => {
    const parsed = parseLooseTimeToMs(rawTime);
    if (parsed === null) return;
    setCues((prev) =>
      prev.map((cue) => (cue.id === id ? { ...cue, endMs: parsed } : cue))
    );
  }, []);

  const handleApplyTimeShift = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    const delta = Number(shiftMsInput);
    if (!Number.isFinite(delta)) {
      setStatusError("Enter a valid millisecond offset (e.g. 500 or -500).");
      return;
    }
    setStatusError("");
    setCues((prev) =>
      prev.map((cue) => {
        const nextStart = Math.max(0, cue.startMs + delta);
        const nextEnd = Math.max(nextStart + 500, cue.endMs + delta);
        return { ...cue, startMs: nextStart, endMs: nextEnd };
      })
    );
  }, [isPro, openUpgradePrompt, shiftMsInput]);

  const handleFontSizeChange = useCallback(
    (nextVal: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setFontSizePct(Math.max(3, Math.min(12, Math.trunc(nextVal))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleDownloadMp4 = useCallback(async () => {
    if (!videoUrl || exportingRef.current) return;
    if (typeof MediaRecorder === "undefined") {
      setStatusError("Video recording is not supported in this browser.");
      return;
    }

    setStatusError("");
    setDownloadedNotice(false);
    exportingRef.current = true;
    setIsExporting(true);
    setExportProgress(1);

    const tempVideo = document.createElement("video");
    tempVideo.src = videoUrl;
    tempVideo.muted = false;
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

      const durationSec =
        Number.isFinite(tempVideo.duration) && tempVideo.duration > 0
          ? tempVideo.duration
          : 0;
      const maxDim = 1280;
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

      const mediaEl = tempVideo as HTMLVideoElement & {
        captureStream?: () => MediaStream;
        mozCaptureStream?: () => MediaStream;
      };
      const sourceStream =
        mediaEl.captureStream?.() || mediaEl.mozCaptureStream?.();
      if (sourceStream) {
        combinedTracks.push(...sourceStream.getAudioTracks());
      }

      const recordStream = new MediaStream(combinedTracks);
      const { mimeType, ext } = pickSupportedRecorderMime();
      const recorderOptions: MediaRecorderOptions = {
        videoBitsPerSecond: 2_500_000,
        ...(combinedTracks.some((t) => t.kind === "audio")
          ? { audioBitsPerSecond: 128_000 }
          : {}),
        ...(mimeType ? { mimeType } : {}),
      };
      const recorder = new MediaRecorder(recordStream, recorderOptions);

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
          reject(new Error("Failed while rendering captioned video."));
        };
      });

      const drawFrame = () => {
        ctx.drawImage(tempVideo, 0, 0, width, height);

        const nowMs = Math.round(tempVideo.currentTime * 1000);
        if (durationSec > 0) {
          const pct = Math.min(
            99,
            Math.max(1, Math.round((tempVideo.currentTime / durationSec) * 100))
          );
          setExportProgress(pct);
        }

        const matchingCue = cues.find(
          (c) => nowMs >= c.startMs && nowMs <= c.endMs && c.text.trim()
        );

        if (matchingCue) {
          const pxSize = Math.max(
            16,
            Math.round((Math.min(width, height) * effectiveFontSizePct) / 100)
          );
          const lines = matchingCue.text.split("\n");
          ctx.save();
          ctx.font = `700 ${pxSize}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";

          const lineHeight = Math.round(pxSize * 1.25);
          const bottomMargin = Math.max(20, Math.round(height * 0.07));

          lines.forEach((line, idx) => {
            const reverseIdx = lines.length - 1 - idx;
            const yPos = height - bottomMargin - reverseIdx * lineHeight;
            const metrics = ctx.measureText(line);
            const boxPadX = Math.round(pxSize * 0.5);
            const boxPadY = Math.round(pxSize * 0.25);
            const boxW = metrics.width + boxPadX * 2;
            const boxH = lineHeight;
            const boxX = width / 2 - boxW / 2;
            const boxY = yPos - pxSize - boxPadY;

            ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
            ctx.fillRect(boxX, boxY, boxW, boxH);

            ctx.fillStyle = "#ffffff";
            ctx.fillText(line, width / 2, yPos);
          });

          ctx.restore();
        }
      };

      recorder.start(1000);
      await tempVideo.play();
      drawFrame();

      frameTimerId = window.setInterval(() => {
        if (!tempVideo.ended && !tempVideo.paused) {
          drawFrame();
        }
      }, Math.round(1000 / fps));

      await new Promise<void>((resolve) => {
        tempVideo.onended = () => {
          window.clearInterval(frameTimerId);
          drawFrame();
          setExportProgress(100);
          resolve();
        };
      });

      if (recorder.state !== "inactive") {
        recorder.stop();
      }

      const outputBlob = await recordingDone;
      const downloadExt = outputBlob.type.includes("mp4") ? "mp4" : ext;
      const url = URL.createObjectURL(outputBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${videoName || "subtitled-video"}.${downloadExt}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDownloadedNotice(true);
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not export video file.";
      setStatusError(msg);
    } finally {
      if (frameTimerId) {
        window.clearInterval(frameTimerId);
      }
      tempVideo.pause();
      exportingRef.current = false;
      setIsExporting(false);
    }
  }, [videoUrl, cues, effectiveFontSizePct, videoName]);

  const handleReset = useCallback(() => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = "";
    }
    setVideoUrl("");
    setVideoName("");
    setCurrentTimeMs(0);
    setCues(DEFAULT_CUES);
    setShiftMsInput("500");
    setFontSizePct(5);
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
    currentTimeMs,
    activeCue,
    cues,
    shiftMsInput,
    setShiftMsInput,
    fontSizePct: effectiveFontSizePct,
    handleFontSizeChange,
    isExporting,
    exportProgress,
    downloadedNotice,
    statusError,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleVideoUpload,
    handleVideoTimeUpdate,
    handleAddCueAtCurrentTime,
    handleSetCueStartFromVideo,
    handleSetCueEndFromVideo,
    handleDeleteCue,
    handleUpdateCueText,
    handleUpdateCueStart,
    handleUpdateCueEnd,
    handleApplyTimeShift,
    handleDownloadMp4,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}