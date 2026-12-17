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

export type PreviewBackdrop = "checker" | "light" | "dark";

export interface SvgMetaInfo {
  isValid: boolean;
  width: string;
  height: string;
  viewBox: string;
  sanitizedSvg: string;
  error: string;
}

export interface UseSvgPreviewOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_SAMPLE_SVG = `<svg viewBox="0 0 100 100" width="100" height="100">
  <circle cx="50" cy="50" r="40" fill="#2563eb" />
</svg>`;

function sanitizeSvgMarkup(raw: string): SvgMetaInfo {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      isValid: false,
      width: "—",
      height: "—",
      viewBox: "—",
      sanitizedSvg: "",
      error: "",
    };
  }

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return {
      isValid: false,
      width: "—",
      height: "—",
      viewBox: "—",
      sanitizedSvg: "",
      error: "SVG parser is only available in the browser.",
    };
  }

  try {
    const normalizedInput = /<svg\b[^>]*\bxmlns\s*=/i.test(trimmed)
      ? trimmed
      : trimmed.replace(
          /<svg\b/i,
          '<svg xmlns="http://www.w3.org/2000/svg"'
        );

    const parser = new DOMParser();
    const doc = parser.parseFromString(normalizedInput, "image/svg+xml");
    const parseError = doc.querySelector("parsererror");
    if (parseError) {
      return {
        isValid: false,
        width: "—",
        height: "—",
        viewBox: "—",
        sanitizedSvg: "",
        error: "Invalid SVG markup. Check tag syntax and closing tags.",
      };
    }

    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.tagName.toLowerCase() !== "svg") {
      return {
        isValid: false,
        width: "—",
        height: "—",
        viewBox: "—",
        sanitizedSvg: "",
        error: "Root element must be an <svg> tag.",
      };
    }

    svgEl.querySelectorAll("script").forEach((el) => el.remove());
    svgEl.querySelectorAll("*").forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim().toLowerCase();
        if (name.startsWith("on")) {
          el.removeAttribute(attr.name);
        } else if (
          (name === "href" || name === "xlink:href") &&
          val.startsWith("javascript:")
        ) {
          el.removeAttribute(attr.name);
        }
      }
    });

    const width = svgEl.getAttribute("width") || "auto";
    const height = svgEl.getAttribute("height") || "auto";
    const viewBox = svgEl.getAttribute("viewBox") || "none";
    const serializer = new XMLSerializer();
    const sanitizedSvg = serializer.serializeToString(svgEl);

    return {
      isValid: true,
      width,
      height,
      viewBox,
      sanitizedSvg,
      error: "",
    };
  } catch {
    return {
      isValid: false,
      width: "—",
      height: "—",
      viewBox: "—",
      sanitizedSvg: "",
      error: "Could not parse SVG content.",
    };
  }
}

export function useSvgPreview(
  optionsOrBackHref:
    | UseSvgPreviewOptions
    | string = "/category/productivity"
) {
  const normalized = useMemo<UseSvgPreviewOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/productivity",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/productivity";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const previewStageRef = useRef<HTMLDivElement | null>(null);

  const [svgCode, setSvgCode] = useState<string>(DEFAULT_SAMPLE_SVG);
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>("checker");
  const [copied, setCopied] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const meta = useMemo(() => sanitizeSvgMarkup(svgCode), [svgCode]);

  useEffect(() => {
    const stage = previewStageRef.current;
    if (!stage) return;

    if (!meta.isValid || !meta.sanitizedSvg) {
      stage.replaceChildren();
      return;
    }

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(meta.sanitizedSvg, "image/svg+xml");
      const svgNode = doc.documentElement;
      if (svgNode && svgNode.tagName.toLowerCase() === "svg") {
        const imported = document.importNode(svgNode, true);
        if (imported instanceof Element) {
          imported.setAttribute("width", "140");
          imported.setAttribute("height", "140");
          imported.setAttribute(
            "style",
            "max-width: 100%; max-height: 100%; display: block;"
          );
        }
        stage.replaceChildren(imported);
      }
    } catch {
      stage.replaceChildren();
    }
  }, [meta.isValid, meta.sanitizedSvg]);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleFileUpload = useCallback(async (file: File | null) => {
    if (!file) return;
    setExportError("");
    try {
      const text = await file.text();
      setSvgCode(text);
    } catch {
      setExportError("Could not read the selected SVG file.");
    }
  }, []);

  const handleMinifySvg = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    if (!meta.isValid || !meta.sanitizedSvg) return;
    const compacted = meta.sanitizedSvg
      .replace(/>\s+</g, "><")
      .replace(/\s{2,}/g, " ")
      .trim();
    setSvgCode(compacted);
  }, [isPro, openUpgradePrompt, meta.isValid, meta.sanitizedSvg]);

  const handleDownloadSvg = useCallback(() => {
    if (!meta.isValid || !meta.sanitizedSvg) return;
    const blob = new Blob([meta.sanitizedSvg], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "preview-icon.svg";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, [meta.isValid, meta.sanitizedSvg]);

  const handleDownloadPng = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    if (!meta.isValid || !meta.sanitizedSvg) return;
    setExportError("");

    const blob = new Blob([meta.sanitizedSvg], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      const baseW = img.naturalWidth || 512;
      const baseH = img.naturalHeight || 512;
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(64, Math.round(baseW * scale));
      canvas.height = Math.max(64, Math.round(baseH * scale));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, canvas.width / scale, canvas.height / scale);
        canvas.toBlob((pngBlob) => {
          URL.revokeObjectURL(url);
          if (!pngBlob) {
            setExportError("Could not render PNG from this SVG.");
            return;
          }
          const pngUrl = URL.createObjectURL(pngBlob);
          const link = document.createElement("a");
          link.href = pngUrl;
          link.download = "preview-icon-2x.png";
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
        }, "image/png");
      } else {
        URL.revokeObjectURL(url);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      setExportError("Browser could not convert this SVG to PNG.");
    };

    img.src = url;
  }, [isPro, openUpgradePrompt, meta.isValid, meta.sanitizedSvg]);

  const handleCopySvg = useCallback(async () => {
    const content = meta.isValid ? meta.sanitizedSvg : svgCode;
    if (!content.trim()) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [meta.isValid, meta.sanitizedSvg, svgCode]);

  const handleReset = useCallback(() => {
    setSvgCode(DEFAULT_SAMPLE_SVG);
    setBackdrop("checker");
    setCopied(false);
    setExportError("");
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
    previewStageRef,
    svgCode,
    setSvgCode,
    meta,
    backdrop,
    setBackdrop,
    copied,
    exportError,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleFileUpload,
    handleMinifySvg,
    handleDownloadSvg,
    handleDownloadPng,
    handleCopySvg,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}