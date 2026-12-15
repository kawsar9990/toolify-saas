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
  Wifi,
  IdCard,
  Bot,
  ShieldCheck,
  Keyboard,
  Braces,
  GraduationCap,
  AlignLeft,
  FileImage,
  FilePlus2,
  Table2,
  MoonStar,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const TOOL_ICON_MAP: Record<string, LucideIcon> = {
  Calculator,
  Smartphone,
  QrCode,
  FileImage,
  Barcode,
  FolderKanban,
  Wrench,
  Wifi,
  AlignLeft,
  Braces,
  Image: ImageIcon,
  Crop,
  Table2,
  Keyboard,
  FilePlus2,
  ImageIcon,
  Video,
  IdCard,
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