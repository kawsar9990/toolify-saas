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

export type GifResolutionPreset = "320p" | "480p";
export type GifFpsPreset = 8 | 12;

export interface GifOutputResult {
  blob: Blob;
  url: string;
  fileName: string;
  sizeBytes: number;
  width: number;
  height: number;
  frameCount: number;
}

export interface UseVideoToGifOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const FREE_MAX_SECONDS = 4;
export const PRO_MAX_SECONDS = 10;


function encodeGifFromFrames(
  frames: ImageData[],
  width: number,
  height: number,
  delayCentiseconds: number
): Blob {
  const bytes: number[] = [];

  const pushByte = (b: number) => {
    bytes.push(b & 0xff);
  };

  const pushShort = (v: number) => {
    pushByte(v & 0xff);
    pushByte((v >> 8) & 0xff);
  };

  const pushAscii = (str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      pushByte(str.charCodeAt(i));
    }
  };


  const paletteSize = 128;
  const paletteRgb: number[] = [];
  for (let i = 0; i < paletteSize; i += 1) {
    const r = Math.min(255, Math.round(((i >> 4) & 0x07) * (255 / 7)));
    const g = Math.min(255, Math.round(((i >> 1) & 0x07) * (255 / 7)));
    const b = Math.min(255, Math.round((i & 0x01) * 255));
    paletteRgb.push(r, g, b);
  }

  const mapRgbToPaletteIndex = (r: number, g: number, b: number): number => {
    const rq = Math.min(7, Math.round((r / 255) * 7));
    const gq = Math.min(7, Math.round((g / 255) * 7));
    const bq = Math.min(1, Math.round((b / 255) * 1));
    return (rq << 4) | (gq << 1) | bq;
  };

 
  const lzwEncode = (minCodeSize: number, indexStream: Uint8Array): number[] => {
    const clearCode = 1 << minCodeSize;
    const endCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = endCode + 1;
    const maxCode = 4095;

    let dict = new Map<string, number>();
    const resetDict = () => {
      dict = new Map<string, number>();
      for (let i = 0; i < clearCode; i += 1) {
        dict.set(String(i), i);
      }
      codeSize = minCodeSize + 1;
      nextCode = endCode + 1;
    };

    const outBytes: number[] = [];
    let bitBuffer = 0;
    let bitCount = 0;

    const emitCode = (code: number) => {
      bitBuffer |= code << bitCount;
      bitCount += codeSize;
      while (bitCount >= 8) {
        outBytes.push(bitBuffer & 0xff);
        bitBuffer >>= 8;
        bitCount -= 8;
      }
    };

    const flushBits = () => {
      if (bitCount > 0) {
        outBytes.push(bitBuffer & 0xff);
        bitBuffer = 0;
        bitCount = 0;
      }
    };

    resetDict();
    emitCode(clearCode);

    if (indexStream.length === 0) {
      emitCode(endCode);
      flushBits();
      return outBytes;
    }

    let prefix = String(indexStream[0]);

    for (let i = 1; i < indexStream.length; i += 1) {
      const k = indexStream[i];
      const combined = `${prefix},${k}`;

      if (dict.has(combined)) {
        prefix = combined;
      } else {
        const prefixCode = dict.get(prefix);
        if (prefixCode !== undefined) {
          emitCode(prefixCode);
        }

        if (nextCode <= maxCode) {
          dict.set(combined, nextCode);
          nextCode += 1;
          if (nextCode > 1 << codeSize && codeSize < 12) {
            codeSize += 1;
          }
        } else {
          emitCode(clearCode);
          resetDict();
        }

        prefix = String(k);
      }
    }

    const lastCode = dict.get(prefix);
    if (lastCode !== undefined) {
      emitCode(lastCode);
    }
    emitCode(endCode);
    flushBits();

    return outBytes;
  };


  pushAscii("GIF89a");
  pushShort(width);
  pushShort(height);

 
  pushByte(0xf6);
  pushByte(0); 
  pushByte(0); 

  for (let i = 0; i < paletteRgb.length; i += 1) {
    pushByte(paletteRgb[i]);
  }


  pushByte(0x21);
  pushByte(0xff);
  pushByte(0x0b);
  pushAscii("NETSCAPE2.0");
  pushByte(0x03);
  pushByte(0x01);
  pushShort(0);
  pushByte(0x00);

  const minCodeSize = 7;
  const delaySafe = Math.max(2, Math.min(65535, Math.round(delayCentiseconds)));

  for (const frame of frames) {

    pushByte(0x21);
    pushByte(0xf9);
    pushByte(0x04);
    pushByte(0x04); 
    pushShort(delaySafe);
    pushByte(0x00);
    pushByte(0x00);

   
    pushByte(0x2c);
    pushShort(0);
    pushShort(0);
    pushShort(width);
    pushShort(height);
    pushByte(0x00);

    const pixelCount = width * height;
    const indexed = new Uint8Array(pixelCount);
    const data = frame.data;

    for (let p = 0; p < pixelCount; p += 1) {
      const idx = p * 4;
      const alpha = data[idx + 3];
      if (alpha < 128) {
        indexed[p] = 0;
      } else {
        indexed[p] = mapRgbToPaletteIndex(data[idx], data[idx + 1], data[idx + 2]);
      }
    }

    const compressed = lzwEncode(minCodeSize, indexed);
    pushByte(minCodeSize);

    for (let offset = 0; offset < compressed.length; offset += 255) {
      const chunkLen = Math.min(255, compressed.length - offset);
      pushByte(chunkLen);
      for (let j = 0; j < chunkLen; j += 1) {
        pushByte(compressed[offset + j]);
      }
    }
    pushByte(0x00); 
  }

 
  pushByte(0x3b);

  return new Blob([new Uint8Array(bytes)], { type: "image/gif" });
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB"];
  const i = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const value = bytes / Math.pow(1024, i);
  return `${value >= 100 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function useVideoToGif(
  optionsOrBackHref: UseVideoToGifOptions | string = "/categories/video-tool"
) {
  const normalized = useMemo<UseVideoToGifOptions>(() => {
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

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [startSec, setStartSec] = useState<number>(0);
  const [clipSec, setClipSec] = useState<number>(3);
  const [resolution, setResolution] = useState<GifResolutionPreset>("320p");
  const [fps, setFps] = useState<GifFpsPreset>(8);
  const [isEncoding, setIsEncoding] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<GifOutputResult | null>(null);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const maxClipAllowed = isPro ? PRO_MAX_SECONDS : FREE_MAX_SECONDS;

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleSelectResolution = useCallback(
    (next: GifResolutionPreset) => {
      if (next === "480p" && !isPro) {
        openUpgradePrompt();
        return;
      }
      setResolution(next);
    },
    [isPro, openUpgradePrompt]
  );

  const handleSelectFps = useCallback(
    (next: GifFpsPreset) => {
      if (next === 12 && !isPro) {
        openUpgradePrompt();
        return;
      }
      setFps(next);
    },
    [isPro, openUpgradePrompt]
  );

  const handleChangeClipSec = useCallback(
    (nextSec: number) => {
      const clamped = Math.max(1, Math.min(nextSec, maxClipAllowed));
      if (nextSec > FREE_MAX_SECONDS && !isPro) {
        openUpgradePrompt();
        setClipSec(FREE_MAX_SECONDS);
        return;
      }
      setClipSec(clamped);
    },
    [maxClipAllowed, isPro, openUpgradePrompt]
  );

  const handleSmartHighlight = useCallback(() => {
    if (videoDuration <= 0) return;
    const targetLen = Math.min(
      maxClipAllowed,
      Math.max(1, Math.min(4, Number(videoDuration.toFixed(1))))
    );
    const suggestedStart = Math.max(
      0,
      Number(((videoDuration - targetLen) * 0.25).toFixed(1))
    );
    setStartSec(suggestedStart);
    setClipSec(targetLen);
    setError("");
  }, [videoDuration, maxClipAllowed]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;

      if (!file.type.startsWith("video/")) {
        setError("Please select a valid video file (MP4, WEBM, MOV).");
        return;
      }

      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
      if (result?.url) {
        URL.revokeObjectURL(result.url);
      }

      const nextUrl = URL.createObjectURL(file);
      setSelectedFile(file);
      setVideoUrl(nextUrl);
      setResult(null);
      setProgress(0);
      setError("");
      setStartSec(0);
      setClipSec(Math.min(3, maxClipAllowed));
    },
    [videoUrl, result, maxClipAllowed]
  );

  const handleMetadataLoaded = useCallback(
    (duration: number) => {
      const safeDur = Number.isFinite(duration) && duration > 0 ? duration : 0;
      setVideoDuration(safeDur);
      const defaultClip = Math.min(
        maxClipAllowed,
        Math.max(1, Math.min(3, Number(safeDur.toFixed(1)) || 3))
      );
      setClipSec(defaultClip);
      setStartSec(0);
    },
    [maxClipAllowed]
  );

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleGenerateGif = useCallback(async () => {
    if (!selectedFile || !videoUrl) {
      setError("Please choose a video first.");
      return;
    }

    setIsEncoding(true);
    setProgress(5);
    setError("");

    if (result?.url) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }

    try {
      const video = document.createElement("video");
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Could not load video frames."));
      });

      const dur =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : clipSec;

      const safeStart = Math.max(0, Math.min(startSec, Math.max(0, dur - 0.5)));
      const effectiveClip = Math.min(
        maxClipAllowed,
        Math.max(0.5, Math.min(clipSec, dur - safeStart || clipSec))
      );

      const targetMaxWidth = resolution === "480p" ? 480 : 320;
      const srcW = video.videoWidth || 640;
      const srcH = video.videoHeight || 360;
      const scale = Math.min(1, targetMaxWidth / srcW);
      const outW = Math.max(32, Math.round(srcW * scale));
      const outH = Math.max(24, Math.round(srcH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        throw new Error("Could not initialize frame canvas.");
      }

      const activeFps = resolution === "480p" && !isPro ? 8 : fps;
      const totalFrames = Math.max(2, Math.min(120, Math.round(effectiveClip * activeFps)));
      const stepSec = effectiveClip / totalFrames;
      const delayCentiseconds = Math.max(2, Math.round(100 / activeFps));

      const capturedFrames: ImageData[] = [];

      for (let i = 0; i < totalFrames; i += 1) {
        const seekTime = Math.min(dur, safeStart + i * stepSec);
        video.currentTime = seekTime;

        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked);
            resolve();
          };
          video.addEventListener("seeked", onSeeked);
        });

        ctx.drawImage(video, 0, 0, outW, outH);
        capturedFrames.push(ctx.getImageData(0, 0, outW, outH));

        const pct = Math.min(88, 10 + Math.round(((i + 1) / totalFrames) * 78));
        setProgress(pct);
      }

      setProgress(92);
      const gifBlob = encodeGifFromFrames(
        capturedFrames,
        outW,
        outH,
        delayCentiseconds
      );
      const gifUrl = URL.createObjectURL(gifBlob);
      const baseName = selectedFile.name.replace(/\.[^/.]+$/, "");

      setResult({
        blob: gifBlob,
        url: gifUrl,
        fileName: `${baseName}.gif`,
        sizeBytes: gifBlob.size,
        width: outW,
        height: outH,
        frameCount: capturedFrames.length,
      });
      setProgress(100);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not generate GIF from video.";
      setError(message);
      setProgress(0);
    } finally {
      setIsEncoding(false);
    }
  }, [
    selectedFile,
    videoUrl,
    result,
    startSec,
    clipSec,
    maxClipAllowed,
    resolution,
    fps,
    isPro,
  ]);

  const handleDownloadGif = useCallback(() => {
    if (!result) return;
    const link = document.createElement("a");
    link.href = result.url;
    link.download = result.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [result]);

  const handleReset = useCallback(() => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    if (result?.url) {
      URL.revokeObjectURL(result.url);
    }
    setSelectedFile(null);
    setVideoUrl("");
    setVideoDuration(0);
    setStartSec(0);
    setClipSec(3);
    setResult(null);
    setProgress(0);
    setError("");
  }, [videoUrl, result]);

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
    videoUrl,
    videoDuration,
    startSec,
    clipSec,
    maxClipAllowed,
    resolution,
    fps,
    isEncoding,
    progress,
    error,
    result,
    isPro,
    paidModalOpen,
    handleFileChange,
    handleMetadataLoaded,
    triggerFilePicker,
    setStartSec,
    handleChangeClipSec,
    handleSmartHighlight,
    handleSelectResolution,
    handleSelectFps,
    handleGenerateGif,
    handleDownloadGif,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}