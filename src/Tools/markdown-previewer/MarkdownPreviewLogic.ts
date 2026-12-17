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

export type MarkdownBlockNode =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | {
      type: "image";
      src: string;
      alt: string;
      align?: "left" | "center" | "right";
    }
  | { type: "code"; lang: string; code: string }
  | { type: "quote"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "hr" };

export interface UseMarkdownPreviewOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export const SAMPLE_README_MARKDOWN = `# Project Title

Short description of what this project does and why it is useful.

<p align="center"><img src="https://res.cloudinary.com/dkmzakgx2/image/upload/v1795367951/github-banner_zi2gma.jpg" alt="eToolify Banner" width="100%" /></p>

## Features

- Fast browser-based workflow
- Clean light and dark contrast
- Zero external heavy dependencies

## Quick Start

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

> Tip: Edit the Markdown or switch tabs to inspect live output.`;

function extractHtmlImageBlock(
  input: string
): Extract<MarkdownBlockNode, { type: "image" }> | null {
  const alignMatch = input.match(
    /<p[^>]*align=["']?(left|center|right)["']?[^>]*>([\s\S]*?)<\/p>/i
  );
  const align = (alignMatch?.[1]?.toLowerCase() as
    | "left"
    | "center"
    | "right"
    | undefined) ?? undefined;
  const target = alignMatch ? alignMatch[2] : input;

  const imgMatch = target.match(/<img\b([^>]*)\/?>/i);
  if (!imgMatch) return null;

  const attrs = imgMatch[1] || "";
  const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
  if (!srcMatch || !srcMatch[1]) return null;

  const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
  return {
    type: "image",
    src: srcMatch[1].trim(),
    alt: (altMatch?.[1] ?? "Markdown image").trim(),
    align,
  };
}

export function parseMarkdownBlocks(raw: string): MarkdownBlockNode[] {
  const normalized = raw.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: MarkdownBlockNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      i += 1;
      continue;
    }


    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i += 1;
      }
      blocks.push({
        type: "code",
        lang,
        code: codeLines.join("\n"),
      });
      continue;
    }


    if (/<(?:p|img)\b/i.test(trimmed)) {
      const htmlBuf: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        htmlBuf.push(lines[i].trim());
        if (/<\/p>/i.test(lines[i]) || (/<img\b[^>]*\/?>/i.test(htmlBuf.join(" ")) && !/<p\b/i.test(htmlBuf.join(" ")))) {
          i += 1;
          break;
        }
        i += 1;
      }
      const combinedHtml = htmlBuf.join(" ");
      const parsedImg = extractHtmlImageBlock(combinedHtml);
      if (parsedImg) {
        blocks.push(parsedImg);
        continue;
      }
      blocks.push({
        type: "paragraph",
        text: combinedHtml,
      });
      continue;
    }

    const mdImgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (mdImgMatch) {
      blocks.push({
        type: "image",
        alt: mdImgMatch[1] || "Image",
        src: mdImgMatch[2],
      });
      i += 1;
      continue;
    }


    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

  
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({
        type: "heading",
        level,
        text: headingMatch[2],
      });
      i += 1;
      continue;
    }


    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({
        type: "quote",
        text: quoteLines.join(" "),
      });
      continue;
    }

  
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }


    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        curTrim === "" ||
        curTrim.startsWith("```") ||
        /<(?:p|img)\b/i.test(curTrim) ||
        /^!\[([^\]]*)\]\(([^)\s]+)\)$/.test(curTrim) ||
        /^(#{1,3})\s+/.test(curTrim) ||
        curTrim.startsWith(">") ||
        /^[-*]\s+/.test(curTrim) ||
        /^\d+\.\s+/.test(curTrim) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(curTrim)
      ) {
        break;
      }
      paraLines.push(curTrim);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({
        type: "paragraph",
        text: paraLines.join(" "),
      });
    }
  }

  return blocks;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineHtml(text: string): string {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return out;
}

export function markdownToHtmlSnippet(raw: string): string {
  const blocks = parseMarkdownBlocks(raw);
  return blocks
    .map((b) => {
      if (b.type === "heading") {
        return `<h${b.level}>${formatInlineHtml(b.text)}</h${b.level}>`;
      }
      if (b.type === "paragraph") {
        return `<p>${formatInlineHtml(b.text)}</p>`;
      }
      if (b.type === "image") {
        const imgTag = `<img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt)}" />`;
        return b.align ? `<p align="${b.align}">${imgTag}</p>` : imgTag;
      }
      if (b.type === "quote") {
        return `<blockquote><p>${formatInlineHtml(b.text)}</p></blockquote>`;
      }
      if (b.type === "ul") {
        return `<ul>\n${b.items.map((it) => `  <li>${formatInlineHtml(it)}</li>`).join("\n")}\n</ul>`;
      }
      if (b.type === "ol") {
        return `<ol>\n${b.items.map((it) => `  <li>${formatInlineHtml(it)}</li>`).join("\n")}\n</ol>`;
      }
      if (b.type === "code") {
        const cls = b.lang ? ` class="language-${escapeHtml(b.lang)}"` : "";
        return `<pre><code${cls}>${escapeHtml(b.code)}</code></pre>`;
      }
      return "<hr />";
    })
    .join("\n\n");
}

export function useMarkdownPreview(
  optionsOrBackHref: UseMarkdownPreviewOptions | string = "/categories/security-utilities"
) {
  const normalized = useMemo<UseMarkdownPreviewOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/categories/security-utilities",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/categories/security-utilities";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [markdown, setMarkdown] = useState<string>(SAMPLE_README_MARKDOWN);
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");
  const [copiedMode, setCopiedMode] = useState<"md" | "html" | null>(null);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const blocks = useMemo(() => parseMarkdownBlocks(markdown), [markdown]);

  const insertSyntax = useCallback((snippet: string) => {
    setMarkdown((prev) => {
      const needsNewline = prev.length > 0 && !prev.endsWith("\n");
      return `${prev}${needsNewline ? "\n\n" : ""}${snippet}`;
    });
  }, []);

  const handleLoadSample = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setMarkdown(SAMPLE_README_MARKDOWN);
  }, [isPro, openUpgradePrompt]);

  const handleCopyMarkdown = useCallback(async () => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMode("md");
      window.setTimeout(() => setCopiedMode(null), 1500);
    } catch {

    }
  }, [markdown, isPro, openUpgradePrompt]);

  const handleCopyHtml = useCallback(async () => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    try {
      await navigator.clipboard.writeText(markdownToHtmlSnippet(markdown));
      setCopiedMode("html");
      window.setTimeout(() => setCopiedMode(null), 1500);
    } catch {

    }
  }, [markdown, isPro, openUpgradePrompt]);

  const handleReset = useCallback(() => {
    setMarkdown("");
    setCopiedMode(null);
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
    markdown,
    setMarkdown,
    blocks,
    viewMode,
    setViewMode,
    copiedMode,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    insertSyntax,
    handleLoadSample,
    handleCopyMarkdown,
    handleCopyHtml,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}