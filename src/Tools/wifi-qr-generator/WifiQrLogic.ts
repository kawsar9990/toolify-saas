"use client";

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type WifiSecurityType = "WPA" | "WEP" | "nopass";

export type QrStyleThemeKey = "classic" | "indigo" | "emerald";

export interface QrStyleTheme {
  key: QrStyleThemeKey;
  label: string;
  darkColor: string;
  lightColor: string;
  isProOnly?: boolean;
}

export const QR_STYLE_THEMES: QrStyleTheme[] = [
  {
    key: "classic",
    label: "Classic Dark",
    darkColor: "#0f172a",
    lightColor: "#ffffff",
    isProOnly: false,
  },
  {
    key: "indigo",
    label: "Indigo Studio",
    darkColor: "#3730a3",
    lightColor: "#eef2ff",
    isProOnly: true,
  },
  {
    key: "emerald",
    label: "Emerald Net",
    darkColor: "#065f46",
    lightColor: "#ecfdf5",
    isProOnly: true,
  },
];

export interface UseWifiQrOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function buildWifiPayload(params: {
  ssid: string;
  password: string;
  security: WifiSecurityType;
  hidden: boolean;
}): string {
  const safeSsid = escapeWifiField(params.ssid.trim());
  const safePass =
    params.security === "nopass" ? "" : escapeWifiField(params.password);
  const hiddenFlag = params.hidden ? "true" : "false";

  return `WIFI:T:${params.security};S:${safeSsid};P:${safePass};H:${hiddenFlag};;`;
}

function gfMul(a: number, b: number): number {
  let res = 0;
  let x = a;
  let y = b;
  while (y > 0) {
    if (y & 1) res ^= x;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
    y >>= 1;
  }
  return res;
}

function createReedSolomonDivisor(ecLen: number): number[] {
  let poly = [1];
  let root = 1;
  for (let i = 0; i < ecLen; i++) {
    const next: number[] = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
    root = gfMul(root, 2);
  }
  return poly.slice(1);
}

function computeEcBytes(dataBytes: number[], ecLen: number): number[] {
  const gen = createReedSolomonDivisor(ecLen);
  const ecc = new Array<number>(ecLen).fill(0);
  for (const byteVal of dataBytes) {
    const factor = byteVal ^ ecc[0];
    for (let i = 0; i < ecLen - 1; i++) {
      ecc[i] = ecc[i + 1] ^ gfMul(gen[i], factor);
    }
    ecc[ecLen - 1] = gfMul(gen[ecLen - 1], factor);
  }
  return ecc;
}

const VERSION_SPECS = [
  { version: 1, capacity: 14, ecLen: 10 },
  { version: 2, capacity: 26, ecLen: 16 },
  { version: 3, capacity: 42, ecLen: 26 },
  { version: 4, capacity: 62, ecLen: 18 },
  { version: 5, capacity: 84, ecLen: 24 },
  { version: 6, capacity: 106, ecLen: 16 },
];

function buildQrMatrix(text: string): { size: number; modules: boolean[][] } {
  const encoder = new TextEncoder();
  const rawBytes = Array.from(encoder.encode(text || "WIFI:T:WPA;S:WiFi;P:;H:false;;"));

  const spec =
    VERSION_SPECS.find((s) => s.capacity >= rawBytes.length) ??
    VERSION_SPECS[VERSION_SPECS.length - 1];

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };


  pushBits(0b0100, 4);
  pushBits(Math.min(rawBytes.length, 255), 8);
  for (const b of rawBytes.slice(0, spec.capacity)) {
    pushBits(b, 8);
  }

 
  const maxDataBits = spec.capacity * 8;
  const termLen = Math.min(4, Math.max(0, maxDataBits - bits.length));
  pushBits(0, termLen);
  while (bits.length % 8 !== 0 && bits.length < maxDataBits) {
    bits.push(0);
  }

  const dataCodewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byteVal = 0;
    for (let j = 0; j < 8; j++) {
      byteVal = (byteVal << 1) | (bits[i + j] ?? 0);
    }
    dataCodewords.push(byteVal);
  }

  let padToggle = true;
  while (dataCodewords.length < spec.capacity) {
    dataCodewords.push(padToggle ? 0xec : 0x11);
    padToggle = !padToggle;
  }

  const eccCodewords = computeEcBytes(dataCodewords, spec.ecLen);
  const fullStream = [...dataCodewords, ...eccCodewords];

  const size = spec.version * 4 + 17;
  const modules: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );

  const placeFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        modules[rr][cc] = inOuter || inInner;
        reserved[rr][cc] = true;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0;
    modules[6][i] = bit;
    reserved[6][i] = true;
    modules[i][6] = bit;
    reserved[i][6] = true;
  }


  modules[size - 8][8] = true;
  reserved[size - 8][8] = true;


  for (let i = 0; i < 9; i++) {
    if (i < size) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = size - 8; i < size; i++) {
    reserved[8][i] = true;
    reserved[i][8] = true;
  }


  let bitIdx = 0;
  const totalBits = fullStream.length * 8;
  let upward = true;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (let sub = 0; sub < 2; sub++) {
        const c = col - sub;
        if (!reserved[row][c]) {
          let bit = 0;
          if (bitIdx < totalBits) {
            const cw = fullStream[bitIdx >> 3];
            bit = (cw >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          const masked = ((row + c) % 2 === 0) ? (bit ^ 1) : bit;
          modules[row][c] = masked === 1;
        }
      }
    }
    upward = !upward;
  }

  return { size, modules };
}

function renderQrToDataUrl(params: {
  payload: string;
  pixelSize: number;
  darkColor: string;
  lightColor: string;
  applyFreeScale?: boolean;
}): string {
  if (typeof document === "undefined") return "";

  const { size, modules } = buildQrMatrix(params.payload);
  const quietZone = 4;
  const totalCells = size + quietZone * 2;
  const effectiveSize = params.applyFreeScale
    ? Math.max(200, Math.round(params.pixelSize * 0.65))
    : params.pixelSize;

  const cellSize = Math.max(2, Math.floor(effectiveSize / totalCells));
  const finalSize = cellSize * totalCells;

  const canvas = document.createElement("canvas");
  canvas.width = finalSize;
  canvas.height = finalSize;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = params.lightColor;
  ctx.fillRect(0, 0, finalSize, finalSize);

  ctx.fillStyle = params.darkColor;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        ctx.fillRect(
          (c + quietZone) * cellSize,
          (r + quietZone) * cellSize,
          cellSize,
          cellSize
        );
      }
    }
  }

  return canvas.toDataURL("image/png");
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return await res.blob();
}

export function useWifiQr(
  optionsOrBackHref: UseWifiQrOptions | string = "/categories/qr-scanner"
) {
  const options: UseWifiQrOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/qr-scanner";
  const propIsPro = options.isPro ?? false;
  const router = useRouter();
  const isPro = propIsPro;
  

  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [ssid, setSsid] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [security, setSecurity] = useState<WifiSecurityType>("WPA");
  const [hidden, setHidden] = useState<boolean>(false);
  const [selectedThemeKey, setSelectedThemeKey] =
    useState<QrStyleThemeKey>("classic");

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isQrReady, setIsQrReady] = useState<boolean>(false);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string>("");
  const [wifiPayload, setWifiPayload] = useState<string>("");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const ssidInputRef = useRef<HTMLInputElement | null>(null);

  const activeTheme =
    QR_STYLE_THEMES.find((t) => t.key === selectedThemeKey) ??
    QR_STYLE_THEMES[0];

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const handleSelectTheme = useCallback(
    (theme: QrStyleTheme) => {
      if (theme.isProOnly && !isPro) {
        setIsDownloadMenuOpen(false);
        if (options.onUpgradeClick) {
          options.onUpgradeClick();
          return;
        }
        setPaidModalOpen(true);
        return;
      }

      setSelectedThemeKey(theme.key);
      setIsQrReady(false);
      setQrPreviewUrl("");
      setStatusMessage(`Style set to ${theme.label}. Click Generate QR.`);
    },
    [isPro, options]
  );

  const handleResetForm = useCallback(() => {
    setSsid("");
    setPassword("");
    setSecurity("WPA");
    setHidden(false);
    setSelectedThemeKey("classic");
    setIsGenerating(false);
    setIsQrReady(false);
    setQrPreviewUrl("");
    setWifiPayload("");
    setIsDownloadMenuOpen(false);
    setPaidModalOpen(false);
    setStatusMessage("");
  }, []);

  const handleGenerateQr = useCallback(() => {
    const trimmedSsid = ssid.trim();
    if (!trimmedSsid) {
      setStatusMessage("Please enter a Wi-Fi network name (SSID) first.");
      ssidInputRef.current?.focus();
      return;
    }

    if (security !== "nopass" && password.length === 0) {
      setStatusMessage("Please enter a Wi-Fi password or select Open network.");
      return;
    }

    setIsGenerating(true);
    setIsDownloadMenuOpen(false);
    setStatusMessage("");

    try {
      const payload = buildWifiPayload({
        ssid: trimmedSsid,
        password,
        security,
        hidden,
      });

      const darkColor = isPro ? activeTheme.darkColor : "#0f172a";
      const lightColor = isPro ? activeTheme.lightColor : "#ffffff";
      const pixelSize = isPro ? 900 : 512;

      const dataUrl = renderQrToDataUrl({
        payload,
        pixelSize,
        darkColor,
        lightColor,
        applyFreeScale: !isPro,
      });

      if (!dataUrl) {
        setStatusMessage("Could not generate Wi-Fi QR code.");
        return;
      }

      setWifiPayload(payload);
      setQrPreviewUrl(dataUrl);
      setIsQrReady(true);
      setStatusMessage("Wi-Fi QR code generated. Ready to download.");
    } catch {
      setStatusMessage("Failed to generate Wi-Fi QR code.");
    } finally {
      setIsGenerating(false);
    }
  }, [activeTheme, hidden, isPro, password, security, ssid]);

  const toggleDownloadMenu = useCallback(() => {
    if (!isQrReady || !qrPreviewUrl) return;
    setIsDownloadMenuOpen((prev) => !prev);
  }, [isQrReady, qrPreviewUrl]);

  const saveBlob = useCallback(
    (blob: Blob, suffix: string) => {
      const objectUrl = URL.createObjectURL(blob);
      const cleanName = (ssid.trim() || "wifi-network")
        .replace(/[^a-zA-Z0-9-_]/g, "_")
        .slice(0, 24);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${cleanName || "wifi"}-qr-${suffix}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      setIsDownloadMenuOpen(false);
    },
    [ssid]
  );

  const downloadFreeQr = useCallback(async () => {
    if (!isQrReady) return;

    setIsDownloading(true);
    setStatusMessage("");

    try {
      const payload =
        wifiPayload ||
        buildWifiPayload({ ssid, password, security, hidden });
      const freeDataUrl = renderQrToDataUrl({
        payload,
        pixelSize: 512,
        darkColor: "#0f172a",
        lightColor: "#ffffff",
        applyFreeScale: true,
      });
      const blob = await dataUrlToBlob(freeDataUrl);
      saveBlob(blob, "free-standard");
    } catch {
      setStatusMessage("Could not download free QR code right now.");
    } finally {
      setIsDownloading(false);
    }
  }, [hidden, isQrReady, password, saveBlob, security, ssid, wifiPayload]);

  const downloadProQr = useCallback(async () => {
    if (!isQrReady) return;

    if (!isPro) {
      setIsDownloadMenuOpen(false);
      if (options.onUpgradeClick) {
        options.onUpgradeClick();
        return;
      }
      setPaidModalOpen(true);
      return;
    }

    setIsDownloading(true);
    setStatusMessage("");

    try {
      const payload =
        wifiPayload ||
        buildWifiPayload({ ssid, password, security, hidden });
      const proDataUrl = renderQrToDataUrl({
        payload,
        pixelSize: 1024,
        darkColor: activeTheme.darkColor,
        lightColor: activeTheme.lightColor,
        applyFreeScale: false,
      });
      const blob = await dataUrlToBlob(proDataUrl);
      saveBlob(blob, "pro-hd");
    } catch {
      setStatusMessage("Could not download Pro HD QR code right now.");
    } finally {
      setIsDownloading(false);
    }
  }, [
    activeTheme,
    hidden,
    isPro,
    isQrReady,
    options,
    password,
    saveBlob,
    security,
    ssid,
    wifiPayload,
  ]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    ssid,
    setSsid,
    password,
    setPassword,
    security,
    setSecurity,
    hidden,
    setHidden,
    themes: QR_STYLE_THEMES,
    activeTheme,
    selectedThemeKey,
    isGenerating,
    isQrReady,
    qrPreviewUrl,
    wifiPayload,
    isDownloadMenuOpen,
    isDownloading,
    isPro,
    paidModalOpen,
    statusMessage,
    ssidInputRef,
    handleBackClick,
    handleSelectTheme,
    handleResetForm,
    handleGenerateQr,
    toggleDownloadMenu,
    setIsDownloadMenuOpen,
    downloadFreeQr,
    downloadProQr,
    goToMembership,
    closePaidModal,
  };
}