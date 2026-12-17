"use client";

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type ResolutionPreset = "480p" | "720p";
export type CompressionLevel = "balanced" | "high";

export interface CompressionResult {
  blob: Blob;
  url: string;
  extension: "webm" | "mp4";
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  fileName: string;
}

export interface UseVideoCompressorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const FREE_MAX_BYTES = 25 * 1024 * 1024; 
const PRO_MAX_BYTES = 150 * 1024 * 1024; 

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function pickSupportedMimeType(): {
  mimeType: string;
  extension: "webm" | "mp4";
} | null {
  if (typeof MediaRecorder === "undefined") return null;

  const candidates: Array<{ mimeType: string; extension: "webm" | "mp4" }> = [
    { mimeType: "video/webm;codecs=vp9,opus", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8,opus", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
    { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
  ];

  for (const item of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported === "function" &&
      MediaRecorder.isTypeSupported(item.mimeType)
    ) {
      return item;
    }
  }

  return null;
}

function computeTargetDimensions(
  srcW: number,
  srcH: number,
  preset: ResolutionPreset
): { width: number; height: number } {
  const maxHeight = preset === "720p" ? 720 : 480;
  const safeW = srcW || 1280;
  const safeH = srcH || 720;

  if (safeH <= maxHeight) {
    return {
      width: Math.max(2, Math.round(safeW / 2) * 2),
      height: Math.max(2, Math.round(safeH / 2) * 2),
    };
  }

  const ratio = safeW / safeH;
  const targetH = Math.max(2, Math.round(maxHeight / 2) * 2);
  const targetW = Math.max(2, Math.round((targetH * ratio) / 2) * 2);
  return { width: targetW, height: targetH };
}

export function useVideoCompressor(
  optionsOrBackHref: UseVideoCompressorOptions | string = "/categories/video-tool"
) {
  const normalized = useMemo<UseVideoCompressorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/video-tool",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/video-tool";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUrlRef = useRef<string>("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string>("");
  const [resolution, setResolution] = useState<ResolutionPreset>("480p");
  const [compressionLevel, setCompressionLevel] =
    useState<CompressionLevel>("balanced");
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const revokeUrls = useCallback((nextResultUrl?: string) => {
    setResult((prev) => {
      if (prev?.url && prev.url !== nextResultUrl) {
        URL.revokeObjectURL(prev.url);
      }
      return prev;
    });
  }, []);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleSelectResolution = useCallback(
    (next: ResolutionPreset) => {
      if (next === "720p" && !isPro) {
        openUpgradePrompt();
        return;
      }
      setResolution(next);
    },
    [isPro, openUpgradePrompt]
  );

  const handleSelectCompressionLevel = useCallback(
    (next: CompressionLevel) => {
      if (next === "high" && !isPro) {
        openUpgradePrompt();
        return;
      }
      setCompressionLevel(next);
    },
    [isPro, openUpgradePrompt]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;

      if (!file.type.startsWith("video/")) {
        setError("Please select a valid video file (MP4, WEBM, MOV).");
        return;
      }

      const limitBytes = isPro ? PRO_MAX_BYTES : FREE_MAX_BYTES;
      if (file.size > limitBytes) {
        setError(
          isPro
            ? `Pro limit is ${formatFileSize(PRO_MAX_BYTES)} per video.`
            : `Free limit is ${formatFileSize(FREE_MAX_BYTES)} per video. Upgrade to Pro for up to ${formatFileSize(PRO_MAX_BYTES)}.`
        );
        return;
      }

      if (sourcePreviewUrl) {
        URL.revokeObjectURL(sourcePreviewUrl);
      }
      revokeUrls();

      const objectUrl = URL.createObjectURL(file);
      activeUrlRef.current = objectUrl;
      setSelectedFile(file);
      setSourcePreviewUrl(objectUrl);
      setResult(null);
      setProgress(0);
      setError("");
    },
    [isPro, sourcePreviewUrl, revokeUrls]
  );

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleCompressVideo = useCallback(async () => {
    if (!selectedFile || !sourcePreviewUrl) {
      setError("Please choose a video first.");
      return;
    }

    const supported = pickSupportedMimeType();
    if (!supported) {
      setError(
        "Your browser does not support in-browser video recording compression. Try Chrome, Edge, or Firefox."
      );
      return;
    }

    setIsCompressing(true);
    setProgress(5);
    setError("");
    revokeUrls();

    try {
      const video = document.createElement("video");
      video.src = sourcePreviewUrl;
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Failed to read video metadata."));
      });

      const duration =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : 1;

      const { width, height } = computeTargetDimensions(
        video.videoWidth,
        video.videoHeight,
        resolution
      );

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not create video canvas context.");
      }

      const fps = resolution === "720p" ? 30 : 24;
      const canvasStream = canvas.captureStream(fps);


      const combinedTracks = [...canvasStream.getVideoTracks()];
      const mediaEl = video as HTMLVideoElement & {
        captureStream?: () => MediaStream;
        mozCaptureStream?: () => MediaStream;
      };
      const sourceStream =
        typeof mediaEl.captureStream === "function"
          ? mediaEl.captureStream()
          : typeof mediaEl.mozCaptureStream === "function"
          ? mediaEl.mozCaptureStream()
          : null;

      if (sourceStream) {
        for (const audioTrack of sourceStream.getAudioTracks()) {
          combinedTracks.push(audioTrack);
        }
      }

      const outputStream = new MediaStream(combinedTracks);

      const baseBitrate =
        resolution === "720p"
          ? compressionLevel === "high"
            ? 1_100_000
            : 1_800_000
          : compressionLevel === "high"
          ? 550_000
          : 950_000;

      const recorder = new MediaRecorder(outputStream, {
        mimeType: supported.mimeType,
        videoBitsPerSecond: baseBitrate,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      const recordingDone = new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: supported.mimeType }));
        };
        recorder.onerror = () => {
          reject(new Error("Video compression failed while encoding."));
        };
      });

      let rafId = 0;
      const drawFrame = () => {
        if (video.paused || video.ended) return;
        ctx.drawImage(video, 0, 0, width, height);
        const pct = Math.min(
          96,
          Math.max(8, Math.round((video.currentTime / duration) * 95))
        );
        setProgress(pct);
        rafId = requestAnimationFrame(drawFrame);
      };

      video.muted = false;
      recorder.start(250);
      await video.play();
      rafId = requestAnimationFrame(drawFrame);

      await new Promise<void>((resolve) => {
        video.onended = () => {
          cancelAnimationFrame(rafId);
          ctx.drawImage(video, 0, 0, width, height);
          if (recorder.state !== "inactive") {
            recorder.stop();
          }
          resolve();
        };
      });

      const compressedBlob = await recordingDone;
      combinedTracks.forEach((t) => t.stop());

      const downloadUrl = URL.createObjectURL(compressedBlob);
      const originalSize = selectedFile.size;
      const compressedSize = compressedBlob.size;
      const savedPercent =
        originalSize > 0
          ? Math.max(
              0,
              Math.round(((originalSize - compressedSize) / originalSize) * 100)
            )
          : 0;

      const cleanBaseName = selectedFile.name.replace(/\.[^/.]+$/, "");
      const outFileName = `${cleanBaseName}-compressed.${supported.extension}`;

      setResult({
        blob: compressedBlob,
        url: downloadUrl,
        extension: supported.extension,
        originalSize,
        compressedSize,
        savedPercent,
        fileName: outFileName,
      });
      setProgress(100);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not compress this video.";
      setError(msg);
      setProgress(0);
    } finally {
      setIsCompressing(false);
    }
  }, [selectedFile, sourcePreviewUrl, resolution, compressionLevel, revokeUrls]);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const link = document.createElement("a");
    link.href = result.url;
    link.download = result.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [result]);

  const handleReset = useCallback(() => {
    if (sourcePreviewUrl) {
      URL.revokeObjectURL(sourcePreviewUrl);
    }
    if (result?.url) {
      URL.revokeObjectURL(result.url);
    }
    setSelectedFile(null);
    setSourcePreviewUrl("");
    setResult(null);
    setProgress(0);
    setError("");
  }, [sourcePreviewUrl, result]);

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
    fileInputRef,
    selectedFile,
    sourcePreviewUrl,
    resolution,
    compressionLevel,
    isCompressing,
    progress,
    error,
    result,
    isPro,
    paidModalOpen,
    handleFileChange,
    triggerFilePicker,
    handleSelectResolution,
    handleSelectCompressionLevel,
    handleCompressVideo,
    handleDownload,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}