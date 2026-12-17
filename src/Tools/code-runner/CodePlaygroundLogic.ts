"use client";

import  {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type CodeTab = "html" | "css" | "js";

export interface UseCodePlaygroundOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

const DEFAULT_HTML = `<div class="box">
  <h2>Hello Toolify</h2>
  <p id="status">Click the button to test JS</p>
  <button id="btn">Run Action</button>
</div>`;

const DEFAULT_CSS = `body {
  margin: 0;
  padding: 18px;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}
.box {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 14px;
  padding: 16px;
}
button {
  margin-top: 10px;
  padding: 8px 14px;
  border: 0;
  border-radius: 8px;
  background: #059669;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}`;

const DEFAULT_JS = `let count = 0;
const btn = document.getElementById("btn");
const status = document.getElementById("status");
if (btn && status) {
  btn.addEventListener("click", () => {
    count += 1;
    status.textContent = "Clicked " + count + " time(s)";
  });
}`;

function buildPreviewDocument(html: string, css: string, js: string): string {
  const safeJs = js.replace(/<\/script>/gi, "<\\/script>");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>${css}</style>
</head>
<body>
${html}
<script>
try {
${safeJs}
} catch (err) {
  const pre = document.createElement("pre");
  pre.style.color = "#dc2626";
  pre.style.fontSize = "12px";
  pre.style.marginTop = "12px";
  pre.textContent = "JS Error: " + (err && err.message ? err.message : String(err));
  document.body.appendChild(pre);
}
</script>
</body>
</html>`;
}

export function useCodePlayground(
  optionsOrBackHref:
    | UseCodePlaygroundOptions
    | string = "/categories/ai-coding"
) {
  const normalized = useMemo<UseCodePlaygroundOptions>(() => {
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

  const [activeTab, setActiveTab] = useState<CodeTab>("html");
  const [htmlCode, setHtmlCode] = useState<string>(DEFAULT_HTML);
  const [cssCode, setCssCode] = useState<string>(DEFAULT_CSS);
  const [jsCode, setJsCode] = useState<string>(DEFAULT_JS);
  const [autoRun, setAutoRun] = useState<boolean>(true);
  const [runVersion, setRunVersion] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleHtmlChange = useCallback(
    (val: string) => {
      setHtmlCode(val);
      if (autoRun) {
        setRunVersion((v) => v + 1);
      }
    },
    [autoRun]
  );

  const handleCssChange = useCallback(
    (val: string) => {
      setCssCode(val);
      if (autoRun) {
        setRunVersion((v) => v + 1);
      }
    },
    [autoRun]
  );

  const handleJsChange = useCallback(
    (val: string) => {
      setJsCode(val);
      if (autoRun) {
        setRunVersion((v) => v + 1);
      }
    },
    [autoRun]
  );

  const handleRunNow = useCallback(() => {
    setRunVersion((v) => v + 1);
  }, []);

  const handleReset = useCallback(() => {
    setActiveTab("html");
    setHtmlCode(DEFAULT_HTML);
    setCssCode(DEFAULT_CSS);
    setJsCode(DEFAULT_JS);
    setRunVersion((v) => v + 1);
  }, []);

  const handleCopyActive = useCallback(async () => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    const target =
      activeTab === "html" ? htmlCode : activeTab === "css" ? cssCode : jsCode;
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {

    }
  }, [isPro, openUpgradePrompt, activeTab, htmlCode, cssCode, jsCode]);

  const handleExportHtml = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    const doc = buildPreviewDocument(htmlCode, cssCode, jsCode);
    const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "live-preview.html";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [isPro, openUpgradePrompt, htmlCode, cssCode, jsCode]);

  const previewSrcDoc = useMemo(() => {
    void runVersion;
    return buildPreviewDocument(htmlCode, cssCode, jsCode);
  }, [runVersion]);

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
    activeTab,
    setActiveTab,
    htmlCode,
    cssCode,
    jsCode,
    handleHtmlChange,
    handleCssChange,
    handleJsChange,
    autoRun,
    setAutoRun,
    previewSrcDoc,
    copied,
    isPro,
    paidModalOpen,
    handleRunNow,
    handleReset,
    handleCopyActive,
    handleExportHtml,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}