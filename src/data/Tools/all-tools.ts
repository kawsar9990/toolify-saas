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
    iconColorClass: "text-orange-700 dark:text-orange-300",
    iconWrapClass: "bg-orange-200/90 dark:bg-orange-500/25",
    cardClass:
      "bg-orange-50 hover:bg-orange-100/90 border border-orange-200/80 text-orange-950 shadow-sm hover:shadow-md dark:bg-orange-950/40 dark:hover:bg-orange-950/60 dark:border-orange-800/60 dark:text-orange-100",
  },

  {
    slug: "passport-photo-maker",
    categorySlug: "image-design",
    title: {
      en: "Passport Size Photo",
      bn: "পাসপোর্ট সাইজ ফটো",
    },
    description: {
      en: "Generate passport size photos automatically with standard presets and instant download.",
      bn: "স্বয়ংক্রিয়ভাবে পাসপোর্ট সাইজ ফটো তৈরি করুন এবং সাথে সাথে ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "IdCard",
    iconColorClass: "text-rose-700 dark:text-rose-300",
    iconWrapClass: "bg-rose-200/90 dark:bg-rose-500/25",
    cardClass:
      "bg-rose-50 hover:bg-rose-100/90 border border-rose-200/80 text-rose-950 shadow-sm hover:shadow-md dark:bg-rose-950/40 dark:hover:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-100",
  },

  {
    slug: "wifi-qr-generator",
    categorySlug: "qr-scanner",
    title: {
      en: "WiFi QR Generator",
      bn: "ওয়াইফাই কিউআর জেনারেটর",
    },
    description: {
      en: "Create scannable Wi-Fi QR codes for instant network connection and fast download.",
      bn: "সহজে স্ক্যানযোগ্য ওয়াইফাই কিউআর কোড তৈরি করুন এবং দ্রুত ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "Wifi",
    iconColorClass: "text-indigo-700 dark:text-indigo-300",
    iconWrapClass: "bg-indigo-200/90 dark:bg-indigo-500/25",
    cardClass:
      "bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-950 shadow-sm hover:shadow-md dark:bg-indigo-950/40 dark:hover:bg-indigo-950/60 dark:border-indigo-800/60 dark:text-indigo-100",
  },

  {
    slug: "typing-speed-test",
    categorySlug: "productivity",
    title: {
      en: "Typing Speed",
      bn: "টাইপিং স্পিড ও পয়েন্টস",
    },
    description: {
      en: "Practice typing with live timer, accuracy tracking, and points on keyboard or phone.",
      bn: "লাইভ টাইমার, অ্যাকুরেসি এবং পয়েন্টসসহ কিবোর্ড বা ফোনে টাইপিং অনুশীলন করুন।",
    },
    badge: "pro",
    icon: "Keyboard",
    iconColorClass: "text-amber-700 dark:text-amber-300",
    iconWrapClass: "bg-amber-200/90 dark:bg-amber-500/25",
    cardClass:
      "bg-amber-50 hover:bg-amber-100/90 border border-amber-200/80 text-amber-950 shadow-sm hover:shadow-md dark:bg-amber-950/40 dark:hover:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-100",
  },

  {
    slug: "csv-to-json",
    categorySlug: "daily-tools",
    title: {
      en: "CSV to JSON",
      bn: "সিএসভি থেকে জেসন",
    },
    description: {
      en: "Convert comma-separated CSV rows into clean JSON objects instantly.",
      bn: "কমা-সেপারেটেড সিএসভি ডেটা মুহূর্তেই পরিচ্ছন্ন জেসন অবজেক্টে রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "Braces",
    iconColorClass: "text-lime-700 dark:text-lime-300",
    iconWrapClass: "bg-lime-200/90 dark:bg-lime-500/25",
    cardClass:
      "bg-lime-50 hover:bg-lime-100/90 border border-lime-200/80 text-lime-950 shadow-sm hover:shadow-md dark:bg-lime-950/40 dark:hover:bg-lime-950/60 dark:border-lime-800/60 dark:text-lime-100",
  },

  {
    slug: "json-to-csv",
    categorySlug: "daily-tools",
    title: {
      en: "JSON to CSV",
      bn: "জেসন থেকে সিএসভি",
    },
    description: {
      en: "Convert JSON arrays and records into structured CSV rows instantly.",
      bn: "জেসন অ্যারে এবং ডেটা মুহূর্তেই পরিচ্ছন্ন সিএসভি সারিতে রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "Table2",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/40 dark:hover:bg-sky-950/60 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "word-counter",
    categorySlug: "student-academic",
    title: {
      en: "Word Counter",
      bn: "ওয়ার্ড কাউন্টার",
    },
    description: {
      en: "Count words, characters, sentences, and reading time in real time.",
      bn: "শব্দ, অক্ষর, বাক্য এবং পড়ার সময় রিয়েল-টাইমে গণনা করুন।",
    },
    badge: "pro",
    icon: "AlignLeft",
    iconColorClass: "text-fuchsia-700 dark:text-fuchsia-300",
    iconWrapClass: "bg-fuchsia-200/90 dark:bg-fuchsia-500/25",
    cardClass:
      "bg-fuchsia-50 hover:bg-fuchsia-100/90 border border-fuchsia-200/80 text-fuchsia-950 shadow-sm hover:shadow-md dark:bg-fuchsia-950/40 dark:hover:bg-fuchsia-950/60 dark:border-fuchsia-800/60 dark:text-fuchsia-100",
  },

  {
    slug: "pdf-to-image",
    categorySlug: "pdf-document",
    title: {
      en: "PDF to Image",
      bn: "পিডিএফ থেকে ইমেজ",
    },
    description: {
      en: "Render PDF pages into crisp image previews right in your browser.",
      bn: "ব্রাউজারেই পিডিএফ পেজগুলো পরিষ্কার ইমেজ প্রিভিউতে রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "FileImage",
    iconColorClass: "text-indigo-700 dark:text-indigo-300",
    iconWrapClass: "bg-indigo-200/90 dark:bg-indigo-500/25",
    cardClass:
      "bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-950 shadow-sm hover:shadow-md dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65 dark:border-indigo-800/60 dark:text-indigo-100",
  },

  {
    slug: "image-to-pdf",
    categorySlug: "pdf-document",
    title: {
      en: "Image to PDF",
      bn: "ইমেজ থেকে পিডিএফ",
    },
    description: {
      en: "Combine images into crisp A4 PDF pages right in your browser.",
      bn: "ব্রাউজারেই ইমেজগুলো একত্র করে পরিষ্কার এ৪ পিডিএফ পেজে রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "FilePlus2",
   iconColorClass: "text-emerald-700 dark:text-emerald-300",
   iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
   cardClass:
    "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
 },

{
    slug: "tasbih-counter",
    categorySlug: "religious",
    title: {
      en: "Tasbih Counter",
      bn: "তাসবিহ কাউন্টার",
    },
    description: {
      en: "Count SubhanAllah, Alhamdulillah, Allahu Akbar, and custom dhikr with progress tracking.",
      bn: "সুবহানাল্লাহ, আলহামদুলিল্লাহ, আল্লাহু আকবার ও অন্যান্য জিকির সহজে গণনা করুন।",
    },
    badge: "free",
    icon: "MoonStar",
    iconColorClass: "text-teal-700 dark:text-teal-300",
    iconWrapClass: "bg-teal-200/90 dark:bg-teal-500/25",
    cardClass:
      "bg-teal-50 hover:bg-teal-100/90 border border-teal-200/80 text-teal-950 shadow-sm hover:shadow-md dark:bg-teal-950/45 dark:hover:bg-teal-950/65 dark:border-teal-800/60 dark:text-teal-100",
  },

];

export function getToolsByCategory(categorySlug: string): ToolItemData[] {
  return ALL_TOOLS.filter((tool) => tool.categorySlug === categorySlug);
}

export function getToolMetaBySlug(slug: string): ToolItemData | undefined {
  return ALL_TOOLS.find((tool) => tool.slug === slug);
}
