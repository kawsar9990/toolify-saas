"use client";

import Link from "next/link";
import type { ToolItemData } from "@/types/all-tool";
import type { SupportedLang } from "@/types/tool-categories";
import ToolIcon from "../../components/tools/ToolIcon";

interface AllToolsGridProps {
  tools: ToolItemData[];
  lang: SupportedLang;
  emptyText: string;
}

export default function AllToolsGrid({
  tools,
  lang,
  emptyText,
}: AllToolsGridProps) {
  if (tools.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/40 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
      {tools.map((tool) => {
        const title = tool.title[lang] || tool.title.en;

        return (
          <Link
            key={tool.slug}
            href={`/tools/${encodeURIComponent(tool.slug)}`}
            className={`group flex flex-col items-center justify-center rounded-2xl px-4 py-5 text-center transition-all duration-200 hover:-translate-y-1 active:scale-[0.98] ${tool.cardClass}`}
          >
            <div
              className={`flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                tool.iconWrapClass ?? "bg-slate-100 dark:bg-slate-800"
              }`}
            >
              <ToolIcon
                name={tool.icon}
                className={`h-6 w-6 sm:h-7 sm:w-7 stroke-[2.2] ${tool.iconColorClass}`}
              />
            </div>

            <h3 className="mt-3 line-clamp-1 text-sm sm:text-base font-bold tracking-tight">
              {title}
            </h3>
          </Link>
        );
      })}
    </div>
  );
}