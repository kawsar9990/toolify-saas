import type { ToolItemData } from "@/types/all-tool";

export const ALL_TOOLS: ToolItemData[] = [
  {
    slug: "calculator",
    categorySlug: "calculation-converter",
    title: {
      en: "Calculator",
      bn: "ক্যালকুলেটর",
    },
    description: {
      en: "Fast addition, subtraction, multiplication, and division.",
      bn: "দ্রুত যোগ, বিয়োগ, গুণ ও ভাগের হিসাব।",
    },
    badge: "free",
    icon: "Calculator",
    iconColorClass: "text-violet-700 dark:text-violet-300",
    iconWrapClass:
      "bg-violet-200 dark:bg-violet-500/25",
    cardClass:
      "bg-violet-50 hover:bg-violet-100 border border-violet-200/80 text-violet-950 shadow-sm hover:shadow-md dark:bg-violet-950/40 dark:hover:bg-violet-950/60 dark:border-violet-800/60 dark:text-violet-100",
  },
  {
    slug: "qr-code-generator",
    categorySlug: "qr-scanner",
    title: {
      en: "QR Code Generator",
      bn: "কিউআর কোড জেনারেটর",
    },
    description: {
      en: "Create custom QR codes fast for links, text, and Wi-Fi.",
      bn: "লিংক, টেক্সট বা ওয়াই-ফাইয়ের জন্য দ্রুত কাস্টম কিউআর কোড তৈরি করুন।",
    },
    badge: "free",
    icon: "QrCode",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass:
      "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-800/60 dark:text-emerald-100",
  },
  {
    slug: "barcode-generator",
    categorySlug: "device-tools",
    title: {
      en: "Barcode Generator",
      bn: "বারকোড জেনারেটর",
    },
    description: {
      en: "Generate clean Code 128 barcodes for text, SKUs, and numbers.",
      bn: "টেক্সট, SKU বা নম্বরের জন্য দ্রুত বারকোড তৈরি করুন।",
    },
    badge: "free",
    icon: "Barcode",
    iconColorClass: "text-teal-700 dark:text-teal-300",
    iconWrapClass:
      "bg-teal-200/90 dark:bg-teal-500/25",
    cardClass:
      "bg-teal-50 hover:bg-teal-100/90 border border-teal-200/80 text-teal-950 shadow-sm hover:shadow-md dark:bg-teal-950/40 dark:hover:bg-teal-950/60 dark:border-teal-800/60 dark:text-teal-100",
  },
  {
    slug: "image-cropper",
    categorySlug: "image-design",
    title: {
      en: "Image Cropper",
      bn: "ইমেজ ক্রপার",
    },
    description: {
      en: "Crop photos with custom ratios, zoom, and instant download.",
      bn: "সহজে ছবি ক্রপ করুন, জুম করুন এবং সাথে সাথে ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "Crop",
    iconColorClass: "text-rose-700 dark:text-rose-300",
    iconWrapClass: "bg-rose-200/90 dark:bg-rose-500/25",
    cardClass:
      "bg-rose-50 hover:bg-rose-100/90 border border-rose-200/80 text-rose-950 shadow-sm hover:shadow-md dark:bg-rose-950/40 dark:hover:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-100",
  },
];

export function getToolsByCategory(categorySlug: string): ToolItemData[] {
  return ALL_TOOLS.filter((tool) => tool.categorySlug === categorySlug);
}

export function getToolMetaBySlug(slug: string): ToolItemData | undefined {
  return ALL_TOOLS.find((tool) => tool.slug === slug);
}
