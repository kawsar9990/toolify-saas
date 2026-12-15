import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getToolMetaBySlug } from "@/data/Tools/all-tools";
import { loadToolComponent, loadToolMetadata } from "@/Tools";
import ToolLoader from "@/components/Loading/ToolLoadingScreen";
import ToolAccessGate from "@/components/tools/ToolAccessGate";
import { getUserQuotaStatus } from "@/app/actions/quota";
import ToolEnterAdGuard from "@/components/Ads/ToolEnterAdGuard";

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
  await connection();
  const { slug } = await params;
  const toolInfo = getToolMetaBySlug(slug);
  const ToolComponent = await loadToolComponent(slug);

  if (!ToolComponent) {
    notFound();
  }

  const backHref = toolInfo
    ? `/categories/${encodeURIComponent(toolInfo.categorySlug)}`
    : "/";

  const quotaStatus = await getUserQuotaStatus();
  const isPro = quotaStatus.isPro;

  return (
    <div data-hide-shell="true">
      <ToolAccessGate
        slug={slug}
        isPro={isPro}
        authenticated={quotaStatus.authenticated}
        usedSeconds={quotaStatus.usedSeconds}
        backHref={backHref}
      >   
      <ToolEnterAdGuard slug={slug} isPro={isPro} />
        <ToolComponent backHref={backHref} isPro={isPro} />
      </ToolAccessGate>
    </div>
  );
}

export default function SingleToolPage({ params }: ToolPageProps) {
  return (
    <Suspense fallback={<ToolLoader />}>
      <ToolRenderer params={params} />
    </Suspense>
  );
}