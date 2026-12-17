"use client";

import{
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

export type CollageLayoutId = "side-2" | "stack-2" | "grid-4";
export type CollageBgId = "white" | "dark" | "rose";

export interface CollageLayoutOption {
  id: CollageLayoutId;
  label: string;
  slots: number;
}

export const COLLAGE_LAYOUTS: CollageLayoutOption[] = [
  { id: "side-2", label: "2-Up Side", slots: 2 },
  { id: "stack-2", label: "2-Up Stack", slots: 2 },
  { id: "grid-4", label: "4-Grid", slots: 4 },
];

export const COLLAGE_BACKGROUNDS: Array<{
  id: CollageBgId;
  label: string;
  hex: string;
}> = [
  { id: "white", label: "Clean White", hex: "#ffffff" },
  { id: "dark", label: "Deep Slate", hex: "#0f172a" },
  { id: "rose", label: "Soft Rose", hex: "#fff1f2" },
];

interface LoadedPhoto {
  id: string;
  name: string;
  url: string;
  image: HTMLImageElement;
}

export interface UsePhotoCollageMakerOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getSlotRects(
  layout: CollageLayoutId,
  canvasSize: number,
  gap: number
): SlotRect[] {
  const outer = gap;
  const inner = gap;
  const usableW = canvasSize - outer * 2;
  const usableH = canvasSize - outer * 2;

  if (layout === "side-2") {
    const cellW = Math.max(40, (usableW - inner) / 2);
    const cellH = Math.max(40, usableH);
    return [
      { x: outer, y: outer, w: cellW, h: cellH },
      { x: outer + cellW + inner, y: outer, w: cellW, h: cellH },
    ];
  }

  if (layout === "stack-2") {
    const cellW = Math.max(40, usableW);
    const cellH = Math.max(40, (usableH - inner) / 2);
    return [
      { x: outer, y: outer, w: cellW, h: cellH },
      { x: outer, y: outer + cellH + inner, w: cellW, h: cellH },
    ];
  }

  const cellW = Math.max(40, (usableW - inner) / 2);
  const cellH = Math.max(40, (usableH - inner) / 2);
  return [
    { x: outer, y: outer, w: cellW, h: cellH },
    { x: outer + cellW + inner, y: outer, w: cellW, h: cellH },
    { x: outer, y: outer + cellH + inner, w: cellW, h: cellH },
    {
      x: outer + cellW + inner,
      y: outer + cellH + inner,
      w: cellW,
      h: cellH,
    },
  ];
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  rect: SlotRect,
  radius: number
) {
  const { x, y, w, h } = rect;
  const safeRadius = Math.max(0, Math.min(radius, Math.min(w, h) / 2));

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, safeRadius);
  ctx.clip();

  const imgW = img.naturalWidth || img.width || 1;
  const imgH = img.naturalHeight || img.height || 1;
  const scale = Math.max(w / imgW, h / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const offsetX = x + (w - drawW) / 2;
  const offsetY = y + (h - drawH) / 2;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

function loadImageFile(file: File): Promise<LoadedPhoto> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url,
        image: img,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

export function usePhotoCollageMaker(
  optionsOrBackHref:
    | UsePhotoCollageMakerOptions
    | string = "/category/image-design"
) {
  const normalized = useMemo<UsePhotoCollageMakerOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/image-design",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/image-design";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photosRef = useRef<LoadedPhoto[]>([]);

  const [photos, setPhotos] = useState<LoadedPhoto[]>([]);
  const [layout, setLayout] = useState<CollageLayoutId>("grid-4");
  const [gap, setGap] = useState<number>(16);
  const [radius, setRadius] = useState<number>(16);
  const [bgId, setBgId] = useState<CollageBgId>("white");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const effectiveGap = isPro ? gap : 16;
  const effectiveRadius = isPro ? radius : 12;
  const effectiveBgId: CollageBgId = isPro ? bgId : "white";

  const activeBgHex = useMemo(() => {
    return (
      COLLAGE_BACKGROUNDS.find((b) => b.id === effectiveBgId)?.hex ?? "#ffffff"
    );
  }, [effectiveBgId]);

  const activeLayoutMeta = useMemo(() => {
    return (
      COLLAGE_LAYOUTS.find((l) => l.id === layout) ?? COLLAGE_LAYOUTS[2]
    );
  }, [layout]);

  const renderCollage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 900;
    canvas.width = size;
    canvas.height = size;

    ctx.fillStyle = activeBgHex;
    ctx.fillRect(0, 0, size, size);

    const rects = getSlotRects(layout, size, effectiveGap);
    rects.forEach((rect, idx) => {
      const photo = photos[idx];
      if (photo) {
        drawCoverImage(ctx, photo.image, rect, effectiveRadius);
      } else {
        ctx.save();
        ctx.fillStyle =
          effectiveBgId === "dark"
            ? "rgba(255,255,255,0.06)"
            : "rgba(15,23,42,0.05)";
        ctx.strokeStyle =
          effectiveBgId === "dark"
            ? "rgba(255,255,255,0.18)"
            : "rgba(15,23,42,0.15)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.w, rect.h, effectiveRadius);
        ctx.fill();
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle =
          effectiveBgId === "dark"
            ? "rgba(255,255,255,0.45)"
            : "rgba(15,23,42,0.45)";
        ctx.font = "600 22px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          `Slot ${idx + 1}`,
          rect.x + rect.w / 2,
          rect.y + rect.h / 2
        );
        ctx.restore();
      }
    });
  }, [photos, layout, effectiveGap, effectiveRadius, activeBgHex, effectiveBgId]);

  useEffect(() => {
    if (!mounted) return;
    renderCollage();
  }, [mounted, renderCollage]);

  const handleFilesSelected = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setErrorMessage("");

      const imageFiles = Array.from(fileList).filter((f) =>
        f.type.startsWith("image/")
      );
      if (imageFiles.length === 0) {
        setErrorMessage("Please select valid image files (PNG, JPG, WebP).");
        return;
      }

      try {
        const loaded = await Promise.all(
          imageFiles.slice(0, 4).map((f) => loadImageFile(f))
        );
        setPhotos((prev) => {
          const combined = [...prev, ...loaded];
          if (combined.length > 4) {
            combined.slice(0, combined.length - 4).forEach((old) => {
              URL.revokeObjectURL(old.url);
            });
          }
          return combined.slice(-4);
        });
      } catch {
        setErrorMessage("Could not load one or more selected images.");
      }
    },
    []
  );

  const handleGapChange = useCallback(
    (nextGap: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setGap(Math.max(0, Math.min(48, Math.trunc(nextGap))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleRadiusChange = useCallback(
    (nextRadius: number) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setRadius(Math.max(0, Math.min(80, Math.trunc(nextRadius))));
    },
    [isPro, openUpgradePrompt]
  );

  const handleBgSelect = useCallback(
    (nextBg: CollageBgId) => {
      if (!isPro) {
        openUpgradePrompt();
        return;
      }
      setBgId(nextBg);
    },
    [isPro, openUpgradePrompt]
  );

  const handleDownloadCollage = useCallback(() => {
    renderCollage();
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `photo-collage-${layout}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  }, [renderCollage, layout]);

  const handleReset = useCallback(() => {
    setPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
    setLayout("grid-4");
    setGap(16);
    setRadius(16);
    setBgId("white");
    setErrorMessage("");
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
    canvasRef,
    photos,
    layout,
    setLayout,
    activeLayoutMeta,
    gap: effectiveGap,
    radius: effectiveRadius,
    bgId: effectiveBgId,
    errorMessage,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleFilesSelected,
    handleGapChange,
    handleRadiusChange,
    handleBgSelect,
    handleDownloadCollage,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}