"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, X } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_CATEGORIES_LOCALE } from "@/data/Tools/categories.fallback";
import { formatCategoryCountLabel } from "@/lib/category-count";
import type { ToolItemData } from "@/types/all-tool";
import type { SupportedLang } from "@/types/tool-categories";
import AllToolsGrid from "./AllToolsGrid";

const NS = "toolcategory";

interface AllToolsClientProps {
  tools: ToolItemData[];
}

export default function AllToolsClient({ tools }: AllToolsClientProps) {
  const router = useRouter();
  const { lang } = useAppTranslation(NS);
  const activeLang: SupportedLang = lang === "bn" ? "bn" : "en";
  const localeFallback = FALLBACK_CATEGORIES_LOCALE[activeLang];

  const [query, setQuery] = useState("");

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools;

    return tools.filter((tool) => {
      const enTitle = tool.title.en.toLowerCase();
      const bnTitle = tool.title.bn.toLowerCase();
      const enDesc = tool.description.en.toLowerCase();
      const bnDesc = tool.description.bn.toLowerCase();
      const slugMatch = tool.slug.toLowerCase();
      const catMatch = tool.categorySlug.toLowerCase();

      return (
        enTitle.includes(q) ||
        bnTitle.includes(q) ||
        enDesc.includes(q) ||
        bnDesc.includes(q) ||
        slugMatch.includes(q) ||
        catMatch.includes(q)
      );
    });
  }, [tools, query]);

  const countLabel = formatCategoryCountLabel(
    filteredTools.length,
    activeLang,
    localeFallback.countSuffix
  );

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const pageTitle = activeLang === "bn" ? "সব টুলস" : "All Tools";
  const pageSubtitle =
    activeLang === "bn"
      ? "সবগুলো টুল এক জায়গায় খুঁজুন ও ব্যবহার করুন"
      : "Browse and search all available tools in one place";
  const searchPlaceholder =
    activeLang === "bn"
      ? "যেকোনো টুল খুঁজুন (যেমন: ক্যালকুলেটর, calculator)..."
      : "Search any tool (e.g. Calculator, ক্যালকুলেটর)...";
  const emptyText =
    activeLang === "bn"
      ? "আপনার খোঁজা নামের সাথে কোনো টুল মেলেনি।"
      : "No tools matched your search.";

  return (
    <section className="w-full min-h-[75vh] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
  
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Back"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {pageSubtitle} · {countLabel}
              </p>
            </div>
          </div>
        </div>


        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <AllToolsGrid
          tools={filteredTools}
          lang={activeLang}
          emptyText={emptyText}
        />
      </div>
    </section>
  );
}