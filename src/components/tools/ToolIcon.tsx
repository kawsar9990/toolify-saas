"use client";

import {
  Calculator,
  Smartphone,
  QrCode,
  Barcode,
  FolderKanban,
  Wrench,
  Crop,
  Image as ImageIcon,
  Video,
  FileText,
  Bot,
  ShieldCheck,
  GraduationCap,
  MoonStar,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const TOOL_ICON_MAP: Record<string, LucideIcon> = {
  Calculator,
  Smartphone,
  QrCode,
  Barcode,
  FolderKanban,
  Wrench,
  Image: ImageIcon,
  Crop,
  ImageIcon,
  Video,
  FileText,
  Bot,
  ShieldCheck,
  GraduationCap,
  MoonStar,
};

interface ToolIconProps {
  name: string;
  className?: string;
}

export default function ToolIcon({
  name,
  className = "h-5 w-5",
}: ToolIconProps) {
  const IconComp = TOOL_ICON_MAP[name] ?? Sparkles;
  return <IconComp className={className} />;
}