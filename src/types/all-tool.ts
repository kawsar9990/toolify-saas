import type { CategorySlug } from "@/types/tool-categories";

export type ToolBadgeType = "free" | "credit" | "trial" | "paid" | "pro";

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface ToolItemData {
  slug: string;
  categorySlug: CategorySlug;
  title: LocalizedText;
  description: LocalizedText;
  badge?: ToolBadgeType;
  icon: string; 
  iconColorClass: string;
  iconWrapClass?: string;
  cardClass: string;
}