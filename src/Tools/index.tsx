import type { ComponentType } from "react";
import type { Metadata } from "next";

export interface ToolComponentProps {
  backHref?: string;
  isPro?: boolean;
}

function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/i.test(slug.trim());
}

export async function loadToolComponent(
  slug: string
): Promise<ComponentType<ToolComponentProps> | null> {
  const safeSlug = slug.trim();
  if (!isValidSlug(safeSlug)) return null;

  try {
    const mod = await import(`./${safeSlug}/index`);
    return mod.default ?? null;
  } catch {
    return null;
  }
}

export async function loadToolMetadata(
  slug: string
): Promise<Metadata | null> {
  const safeSlug = slug.trim();
  if (!isValidSlug(safeSlug)) return null;

  try {
    const mod = await import(`./${safeSlug}/metadata`);
    return (
      mod.default ??
      mod.metadata ??
      mod.CALCULATOR_METADATA ??
      null
    );
  } catch {
    return null;
  }
}