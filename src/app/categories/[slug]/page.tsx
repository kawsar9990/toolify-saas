import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolsByCategory } from "@/data/Tools/all-tools";
import {
  CATEGORY_CARDS_CONFIG,
  FALLBACK_CATEGORIES_LOCALE,
} from "@/data/Tools/categories.fallback";
import CategoryToolsClient from "./CategoryToolsClient";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const matched = CATEGORY_CARDS_CONFIG.find((c) => c.slug === decodedSlug);

  const title =
    matched?.fallbackTitle.en ??
    decodedSlug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return {
    title: `${title} Tools | Toolify`,
    description:
      FALLBACK_CATEGORIES_LOCALE.en.sectionSubtitle ??
      "Explore tools by category",
  };
}

async function CategoryPageContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const isKnownCategory = CATEGORY_CARDS_CONFIG.some(
    (c) => c.slug === decodedSlug
  );
  const categoryTools = getToolsByCategory(decodedSlug);

  if (!isKnownCategory && categoryTools.length === 0) {
    notFound();
  }

  return (
    <CategoryToolsClient
      categorySlug={decodedSlug}
      initialTools={categoryTools}
    />
  );
}

export default function CategorySlugPage({ params }: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <>
          <ToolLoader />
        </>
      }
    >
      <CategoryPageContent params={params} />
    </Suspense>
  );
}