"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ToolItemData } from "@/types/all-tool";
import type { SupportedLang } from "@/types/tool-categories";
import ToolIcon from "../../../components/tools/ToolIcon";

interface CategoryMobileViewProps {
  tools: ToolItemData[];
  lang: SupportedLang;
  emptyText: string;
}

export default function CategoryMobileView({
  tools,
  lang,
  emptyText,
}: CategoryMobileViewProps) {
  if (tools.length === 0) {
    return (
      <div className="sm:hidden rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:hidden">
      {tools.map((tool) => {
        const title = tool.title[lang] || tool.title.en;

        return (
          <Link
            key={tool.slug}
            href={`/tools/${encodeURIComponent(tool.slug)}`}
            className={`group flex items-center justify-between gap-3 rounded-2xl p-3.5 transition-all active:scale-[0.99] ${tool.cardClass}`}
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  tool.iconWrapClass ?? "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                <ToolIcon
                  name={tool.icon}
                  className={`h-5 w-5 stroke-[2.2] ${tool.iconColorClass}`}
                />
              </div>

              <span className="truncate text-sm font-semibold">{title}</span>
            </div>

            <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 dark:text-slate-500" />
          </Link>
        );
      })}
    </div>
  );
}