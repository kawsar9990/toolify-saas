"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, X } from "lucide-react";
import { useAppTranslation } from "@/hook/useAppTranslation";
import {
  CATEGORY_CARDS_CONFIG,
  FALLBACK_CATEGORIES_LOCALE,
} from "@/data/Tools/categories.fallback";
import { formatCategoryCountLabel } from "@/lib/category-count";
import type { ToolItemData } from "@/types/all-tool";
import type { SupportedLang } from "@/types/tool-categories";
import CategoryMobileView from "./MobileView";
import CategoryDesktopView from "./DesktopView";

const NS = "toolcategory";

interface CategoryToolsClientProps {
  categorySlug: string;
  initialTools: ToolItemData[];
}

export default function CategoryToolsClient({
  categorySlug,
  initialTools,
}: CategoryToolsClientProps) {
  const router = useRouter();
  const { text, lang } = useAppTranslation(NS);
  const activeLang: SupportedLang = lang === "bn" ? "bn" : "en";
  const localeFallback = FALLBACK_CATEGORIES_LOCALE[activeLang];

  const [query, setQuery] = useState("");

  const categoryConfig = useMemo(
    () => CATEGORY_CARDS_CONFIG.find((c) => c.slug === categorySlug),
    [categorySlug]
  );

  const categoryTitle = useMemo(() => {
    if (!categoryConfig) return categorySlug;
    return text(
      categoryConfig.titleKey,
      localeFallback.items[categoryConfig.id]?.title ?? categorySlug
    );
  }, [categoryConfig, categorySlug, localeFallback, text]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialTools;

    return initialTools.filter((tool) => {
      const enTitle = tool.title.en.toLowerCase();
      const bnTitle = tool.title.bn.toLowerCase();
      const enDesc = tool.description.en.toLowerCase();
      const bnDesc = tool.description.bn.toLowerCase();
      const slugMatch = tool.slug.toLowerCase();

      return (
        enTitle.includes(q) ||
        bnTitle.includes(q) ||
        enDesc.includes(q) ||
        bnDesc.includes(q) ||
        slugMatch.includes(q)
      );
    });
  }, [initialTools, query]);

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

  const searchPlaceholder =
    activeLang === "bn"
      ? `${categoryTitle}-এর ভেতর টুল খুঁজুন...`
      : `Search tools in ${categoryTitle}...`;

  const emptyText =
    activeLang === "bn"
      ? "এই ক্যাটাগরিতে কোনো টুল পাওয়া যায়নি।"
      : "No tools found in this category.";

  return (
    <section className="w-full min-h-[75vh] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
      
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
                {categoryTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {countLabel}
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>


        <CategoryMobileView
          tools={filteredTools}
          lang={activeLang}
          emptyText={emptyText}
        />


        <CategoryDesktopView
          tools={filteredTools}
          lang={activeLang}
          emptyText={emptyText}
        />
      </div>
    </section>
  );
}