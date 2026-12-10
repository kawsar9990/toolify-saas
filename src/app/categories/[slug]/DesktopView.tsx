"use client";

import Link from "next/link";
import type { ToolItemData } from "@/types/all-tool";
import type { SupportedLang } from "@/types/tool-categories";
import ToolIcon from "../../../components/tools/ToolIcon";

interface CategoryDesktopViewProps {
  tools: ToolItemData[];
  lang: SupportedLang;
  emptyText: string;
}

export default function CategoryDesktopView({
  tools,
  lang,
  emptyText,
}: CategoryDesktopViewProps) {
  if (tools.length === 0) {
    return (
      <div className="hidden sm:block rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
        {emptyText}
      </div>
    );
  }

return (
    <div className="hidden sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {tools.map((tool) => {
        const title = tool.title[lang] || tool.title.en;

        return (
          <Link
            key={tool.slug}
            href={`/tools/${encodeURIComponent(tool.slug)}`}
            className={`group flex flex-col items-center justify-center rounded-2xl px-4 py-5 text-center transition-all hover:-translate-y-0.5 ${tool.cardClass}`}
          >
            <div
              className={`flex h-13 w-13 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                tool.iconWrapClass ?? "bg-slate-100 dark:bg-slate-800"
              }`}
            >
              <ToolIcon
                name={tool.icon}
                className={`h-7 w-7 stroke-[2.2] ${tool.iconColorClass}`}
              />
            </div>

            <h3 className="mt-3 line-clamp-1 text-sm font-bold tracking-tight sm:text-base">
              {title}
            </h3>
          </Link>
        );
      })}
    </div>
  );
}