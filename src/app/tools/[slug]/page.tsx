import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolMetaBySlug } from "@/data/Tools/all-tools";
import { loadToolComponent, loadToolMetadata } from "@/Tools";
import HideShellLayout from "@/components/layout/HideShellLayout";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";


interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;

  const customMeta = await loadToolMetadata(slug);
  if (customMeta) return customMeta;

  const toolInfo = getToolMetaBySlug(slug);
  if (toolInfo) {
    return {
      title: `${toolInfo.title.en} | Toolify`,
      description: toolInfo.description.en,
    };
  }

  return {
    title: "Tool Not Found | Toolify",
  };
}

async function ToolRenderer({ params }: ToolPageProps) {
  const { slug } = await params;

  const toolInfo = getToolMetaBySlug(slug);
  const ToolComponent = await loadToolComponent(slug);

  if (!ToolComponent) {
    notFound();
  }

  const backHref = toolInfo
    ? `/categories/${encodeURIComponent(toolInfo.categorySlug)}`
    : "/";

  return (
    <>
      <HideShellLayout />
      <ToolComponent backHref={backHref} />
    </>
  );
}

export default function SingleToolPage({ params }: ToolPageProps) {
  return (
    <Suspense
      fallback={
        <>
        <ToolLoader />
        </>
      }
    >
      <ToolRenderer params={params} />
    </Suspense>
  );
}