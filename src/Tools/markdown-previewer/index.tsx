"use client";

import React from "react";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Crown,
  Eye,
  FileCode2,
  FileText,
  Lock,
  RotateCcw,
} from "lucide-react";
import {
  useMarkdownPreview,
  type MarkdownBlockNode,
} from "./MarkdownPreviewLogic";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

function renderInlineNodes(text: string): React.ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex).filter((p) => p.length > 0);

  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-slate-200/85 dark:bg-fuchsia-950/85 text-fuchsia-900 dark:text-fuchsia-200 font-mono text-xs break-all"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong
          key={idx}
          className="font-bold text-slate-950 dark:text-white break-words"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={idx} className="italic break-words">
          {part.slice(1, -1)}
        </em>
      );
    }
    return (
      <React.Fragment key={idx}>
        <span className="[overflow-wrap:anywhere]">{part}</span>
      </React.Fragment>
    );
  });
}

function renderBlock(block: MarkdownBlockNode, idx: number): React.ReactNode {
  if (block.type === "image") {
    const alignClass =
      block.align === "center"
        ? "flex justify-center"
        : block.align === "right"
          ? "flex justify-end"
          : "flex justify-start";

    return (
      <div key={idx} className={`w-full ${alignClass}`}>
        <img
          src={block.src}
          alt={block.alt}
          className="max-w-full h-auto rounded-xl border border-slate-200/80 dark:border-fuchsia-800/60 object-contain"
        />
      </div>
    );
  }

  if (block.type === "heading") {
    if (block.level === 1) {
      return (
        <h1
          key={idx}
          className="text-xl font-extrabold tracking-tight pb-1.5 border-b border-slate-200 dark:border-fuchsia-900/60 text-slate-950 dark:text-white [overflow-wrap:anywhere]"
        >
          {renderInlineNodes(block.text)}
        </h1>
      );
    }
    if (block.level === 2) {
      return (
        <h2
          key={idx}
          className="text-base font-bold pt-1 text-slate-900 dark:text-fuchsia-50 [overflow-wrap:anywhere]"
        >
          {renderInlineNodes(block.text)}
        </h2>
      );
    }
    return (
      <h3
        key={idx}
        className="text-sm font-bold text-slate-800 dark:text-fuchsia-100 [overflow-wrap:anywhere]"
      >
        {renderInlineNodes(block.text)}
      </h3>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p
        key={idx}
        className="text-sm leading-relaxed text-slate-700 dark:text-fuchsia-100/85 [overflow-wrap:anywhere]"
      >
        {renderInlineNodes(block.text)}
      </p>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote
        key={idx}
        className="border-l-3 border-fuchsia-500 pl-3.5 py-1.5 bg-fuchsia-50/70 dark:bg-fuchsia-950/35 rounded-r-xl text-sm italic text-slate-700 dark:text-fuchsia-200/85 [overflow-wrap:anywhere]"
      >
        {renderInlineNodes(block.text)}
      </blockquote>
    );
  }

  if (block.type === "ul") {
    return (
      <ul
        key={idx}
        className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-fuchsia-100/85 [overflow-wrap:anywhere]"
      >
        {block.items.map((item, itemIdx) => (
          <li key={itemIdx}>{renderInlineNodes(item)}</li>
        ))}
      </ul>
    );
  }

  if (block.type === "ol") {
    return (
      <ol
        key={idx}
        className="list-decimal pl-5 space-y-1 text-sm text-slate-700 dark:text-fuchsia-100/85 [overflow-wrap:anywhere]"
      >
        {block.items.map((item, itemIdx) => (
          <li key={itemIdx}>{renderInlineNodes(item)}</li>
        ))}
      </ol>
    );
  }

  if (block.type === "code") {
    return (
      <div
        key={idx}
        className="w-full max-w-full rounded-xl bg-slate-900 dark:bg-[#070309] text-fuchsia-50 border border-slate-800 dark:border-fuchsia-900/70 overflow-hidden"
      >
        {block.lang && (
          <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-fuchsia-300/80 bg-slate-800/80 dark:bg-fuchsia-950/50 border-b border-slate-700/70">
            {block.lang}
          </div>
        )}
        <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{block.code}</code>
        </pre>
      </div>
    );
  }

  return (
    <hr
      key={idx}
      className="border-slate-200 dark:border-fuchsia-900/60 my-2"
    />
  );
}

export default function MarkdownPreviewTool({
  backHref = "/categories/security-utilities",
  isPro = false,
  onUpgradeClick,
}: {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}) {
  const {
    mounted,
    markdown,
    setMarkdown,
    blocks,
    viewMode,
    setViewMode,
    copiedMode,
    isPro: proActive,
    paidModalOpen,
    insertSyntax,
    handleLoadSample,
    handleCopyMarkdown,
    handleCopyHtml,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  } = useMarkdownPreview({ backHref, isPro, onUpgradeClick });

  if (!mounted) {
    return <ToolLoader />;
  }

  const activeTab = viewMode === "preview" ? "preview" : "edit";

  const syntaxHelpers: { label: string; snippet: string }[] = [
    { label: "# H1", snippet: "# Section Heading" },
    { label: "## H2", snippet: "## Subheading" },
    { label: "**Bold**", snippet: "**Bold Text**" },
    { label: "`Code`", snippet: "`inline_code`" },
    { label: "```Block", snippet: "```ts\nconst ok = true;\n```" },
    { label: "- List", snippet: "- List item one\n- List item two" },
    { label: "> Quote", snippet: "> Note or quote line" },
  ];

  return (
    <div className="min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-fuchsia-50/55 dark:bg-[#140717] flex flex-col items-center justify-center py-6 px-4 sm:py-8 sm:px-6">
      <div className="flex w-full max-w-[540px] min-w-0 flex-col">
     
        <div className="flex w-full mb-3 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleBackClick}
            aria-label="Back"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium bg-white dark:bg-[#210c26] text-slate-800 dark:text-fuchsia-50 border border-fuchsia-200/80 dark:border-fuchsia-500/20 hover:bg-fuchsia-50/70 dark:hover:bg-[#2d1134] transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {proActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/25">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Active</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={goToMembership}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-500/30 hover:bg-amber-500/25 transition cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>Pro Tools</span>
            </button>
          )}
        </div>

    
        <div
          suppressHydrationWarning
          className="flex w-full min-w-0 flex-col rounded-3xl px-5 pt-5 pb-6 sm:p-6 bg-white dark:bg-[#210c26] text-slate-900 dark:text-fuchsia-50 border border-fuchsia-200/75 dark:border-fuchsia-500/20 shadow-xl overflow-hidden"
        >
         
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-fuchsia-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-fuchsia-600 text-white dark:bg-fuchsia-500 shrink-0">
                <FileCode2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight truncate">
                  Markdown Preview
                </h1>
                <p className="text-xs text-slate-500 dark:text-fuchsia-200/70 truncate">
                  Write README.md and switch to Preview tab
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-fuchsia-800/70 bg-slate-50 dark:bg-[#110514] text-slate-700 dark:text-fuchsia-200 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>

         
          <div className="mt-4 grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-[#110514] p-1 rounded-xl border border-slate-200/80 dark:border-fuchsia-900/70">
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === "edit"
                  ? "bg-fuchsia-600 text-white dark:bg-fuchsia-500"
                  : "text-slate-700 dark:text-fuchsia-200/80 hover:text-slate-900"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Markdown</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === "preview"
                  ? "bg-fuchsia-600 text-white dark:bg-fuchsia-500"
                  : "text-slate-700 dark:text-fuchsia-200/80 hover:text-slate-900"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
          </div>

        
          {activeTab === "edit" ? (
            <div className="mt-4 space-y-3 min-w-0">
         
              <div className="flex flex-wrap items-center gap-1.5">
                {syntaxHelpers.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => insertSyntax(item.snippet)}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-fuchsia-50 dark:bg-[#110514] text-fuchsia-900 dark:text-fuchsia-200 border border-fuchsia-200/80 dark:border-fuchsia-800/70 hover:bg-fuchsia-100 dark:hover:bg-[#2d1134] transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25 hover:bg-amber-500/25 inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <FileText className="h-3 w-3" />
                  <span>README Sample</span>
                  {!proActive && <Lock className="h-2.5 w-2.5" />}
                </button>
              </div>

              <div>
                <label htmlFor="readme-markdown-input" className="sr-only">
                  README.md Editor
                </label>
                <textarea
                  id="readme-markdown-input"
                  rows={11}
                  value={markdown}
                  onChange={(e) => setMarkdown(e.target.value)}
                  placeholder="# My Project&#10;Write README markdown here..."
                  className="w-full max-w-full rounded-2xl bg-slate-50 dark:bg-[#110514] border border-slate-200 dark:border-fuchsia-800/80 p-3.5 text-sm font-mono leading-relaxed text-slate-900 dark:text-fuchsia-50 focus:outline-none focus:border-fuchsia-500"
                />
              </div>
            </div>
          ) : (
            <div className="mt-4 w-full max-w-full min-w-0 overflow-hidden rounded-2xl bg-slate-50/90 dark:bg-[#110514] border border-fuchsia-200/80 dark:border-fuchsia-900/70 p-4 space-y-3">
              {blocks.length > 0 ? (
                blocks.map((block, idx) => renderBlock(block, idx))
              ) : (
                <p className="text-sm text-slate-400 dark:text-fuchsia-200/50">
                  Switch to Markdown tab to write content first.
                </p>
              )}
            </div>
          )}

       
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="h-10 rounded-xl text-xs font-bold border border-fuchsia-300 dark:border-fuchsia-700/70 bg-fuchsia-50 dark:bg-[#110514] text-fuchsia-950 dark:text-fuchsia-200 hover:bg-fuchsia-100 dark:hover:bg-[#2d1134] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copiedMode === "md" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied MD</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Markdown</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleCopyHtml()}
              className="h-10 rounded-xl text-xs font-bold border border-fuchsia-300 dark:border-fuchsia-700/70 bg-fuchsia-50 dark:bg-[#110514] text-fuchsia-950 dark:text-fuchsia-200 hover:bg-fuchsia-100 dark:hover:bg-[#2d1134] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copiedMode === "html" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied HTML</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy HTML</span>
                  {!proActive && <Lock className="h-3 w-3 text-amber-500" />}
                </>
              )}
            </button>
          </div>
        </div>
      </div>


      {paidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#210c26] border border-fuchsia-200 dark:border-fuchsia-700/60 p-6 shadow-2xl text-slate-900 dark:text-fuchsia-50">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
              <Crown className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold">Upgrade to Toolify Pro</h2>
            <p className="text-xs text-slate-600 dark:text-fuchsia-200/75 mt-1.5 leading-relaxed">
              Unlock README sample template loading plus one-click Markdown and
              HTML export copy with Toolify Pro.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={closePaidModal}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border border-slate-200 dark:border-fuchsia-800 text-slate-700 dark:text-fuchsia-200 hover:bg-slate-50 dark:hover:bg-[#2d1134] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={goToMembership}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-700 dark:bg-fuchsia-500 text-white cursor-pointer"
              >
                View Pro Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}