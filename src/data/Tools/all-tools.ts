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
    slug: "video-trimmer",
    categorySlug: "video-tool",
    title: {
      en: "Video Trimmer",
      bn: "ভিডিও ট্রিমার",
    },
    description: {
      en: "Trim video clips, toggle sound, adjust playback speed & quality, and export.",
      bn: "ভিডিও ট্রিম করুন, সাউন্ড অন/অফ করুন, স্পিড ও কোয়ালিটি সেট করে এক্সপোর্ট করুন।",
    },
    badge: "pro",
    icon: "Scissors",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "barcode-generator",
    categorySlug: "qr-scanner",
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
    slug: "subtitle-editor-studio",
    categorySlug: "video-tool",
    title: {
      en: "Subtitle Editor Studio",
      bn: "সাবটাইটেল এডিটর স্টুডিও",
    },
    description: {
      en: "Edit SRT and WebVTT subtitles, adjust cue timestamps, and export ready files.",
      bn: "SRT ও WebVTT সাবটাইটেল এডিট করুন, টাইমিং ঠিক করুন ও ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "Captions",
    iconColorClass: "text-amber-700 dark:text-amber-300",
    iconWrapClass: "bg-amber-200/90 dark:bg-amber-500/25",
    cardClass:
      "bg-amber-50 hover:bg-amber-100/90 border border-amber-200/80 text-amber-950 shadow-sm hover:shadow-md dark:bg-amber-950/45 dark:hover:bg-amber-950/65 dark:border-amber-800/60 dark:text-amber-100",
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
    categorySlug: "ai-coding",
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
    categorySlug: "ai-coding",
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
    slug: "text-to-speech-studio",
    categorySlug: "video-tool",
    title: {
      en: "Text to Speech Studio",
      bn: "টেক্সট টু স্পিচ স্টুডিও",
    },
    description: {
      en: "Listen to any text read aloud with selectable browser voices, speed, and pitch.",
      bn: "যেকোনো লেখা ব্রাউজারের ভয়েস, স্পিড ও পিচে শুনুন সহজেই।",
    },
    badge: "pro",
    icon: "Volume2",
    iconColorClass: "text-rose-700 dark:text-rose-300",
   iconWrapClass: "bg-rose-200/90 dark:bg-rose-500/25",
   cardClass:
    "bg-rose-50 hover:bg-rose-100/90 border border-rose-200/80 text-rose-950 shadow-sm hover:shadow-md dark:bg-rose-950/45 dark:hover:bg-rose-950/65 dark:border-rose-800/60 dark:text-rose-100",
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
    badge: "pro",
    icon: "MoonStar",
    iconColorClass: "text-teal-700 dark:text-teal-300",
    iconWrapClass: "bg-teal-200/90 dark:bg-teal-500/25",
    cardClass:
      "bg-teal-50 hover:bg-teal-100/90 border border-teal-200/80 text-teal-950 shadow-sm hover:shadow-md dark:bg-teal-950/45 dark:hover:bg-teal-950/65 dark:border-teal-800/60 dark:text-teal-100",
  },

  {
    slug: "stopwatch-timer",
    categorySlug: "productivity",
    title: {
      en: "Stopwatch",
      bn: "স্টপওয়াচ",
    },
    description: {
      en: "Track time with millisecond precision, lap splits, and keyboard shortcuts.",
      bn: "মিলিসেকেন্ড নির্ভুলতা, ল্যাপ টাইম ও শর্টকাটসহ সহজে সময় গণনা করুন।",
    },
    badge: "pro",
    icon: "Timer",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "qr-scanner",
    categorySlug: "qr-scanner",
    title: {
      en: "QR Scanner",
      bn: "কিউআর স্ক্যানার",
    },
    description: {
      en: "Scan QR codes using your live camera or upload QR images right in your browser.",
      bn: "লাইভ ক্যামেরা অথবা ছবি আপলোড করে ব্রাউজারেই দ্রুত কিউআর কোড স্ক্যান করুন।",
    },
    badge: "pro",
    icon: "ScanLine",
    iconColorClass: "text-cyan-700 dark:text-cyan-300",
    iconWrapClass: "bg-cyan-200/90 dark:bg-cyan-500/25",
    cardClass:
      "bg-cyan-50 hover:bg-cyan-100/90 border border-cyan-200/80 text-cyan-950 shadow-sm hover:shadow-md dark:bg-cyan-950/45 dark:hover:bg-cyan-950/65 dark:border-cyan-800/60 dark:text-cyan-100",
  },

  {
    slug: "currency-converter",
    categorySlug: "daily-tools",
    title: {
      en: "Currency Converter",
      bn: "কারেন্সি কনভার্টার",
    },
    description: {
      en: "Convert BDT, USD, EUR, GBP, INR, and global currencies with live rates.",
      bn: "BDT, USD, EUR, GBP, INR ও অন্যান্য মুদ্রা সহজে রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "Coins",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "barcode-scanner",
    categorySlug: "qr-scanner",
    title: {
      en: "Barcode Scanner",
      bn: "বারকোড স্ক্যানার",
    },
    description: {
      en: "Decode barcodes from PNG, JPG, or WEBP images right in your browser.",
      bn: "ব্রাউজারেই পিএনজি, জেপিজি বা ওয়েবপি ছবি থেকে বারকোড ডিকোড করুন।",
    },
    badge: "pro",
    icon: "ScanBarcode",
    iconColorClass: "text-rose-700 dark:text-rose-300",
    iconWrapClass: "bg-rose-200/90 dark:bg-rose-500/25",
    cardClass:
      "bg-rose-50 hover:bg-rose-100/90 border border-rose-200/80 text-rose-950 shadow-sm hover:shadow-md dark:bg-rose-950/45 dark:hover:bg-rose-950/65 dark:border-rose-800/60 dark:text-rose-100",
  },

  {
    slug: "video-compressor",
    categorySlug: "video-tool",
    title: {
      en: "Video Compressor",
      bn: "ভিডিও কম্প্রেসর",
    },
    description: {
      en: "Compress video size in your browser without heavy external encoders.",
      bn: "ভারী কোনো এনকোডার ছাড়াই ব্রাউজারেই ভিডিওর সাইজ কমান।",
    },
    badge: "pro",
    icon: "Shrink",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
  },

  {
    slug: "video-to-gif",
    categorySlug: "video-tool",
    title: {
      en: "Video to GIF",
      bn: "ভিডিও থেকে জিআইএফ",
    },
    description: {
      en: "Trim clips and create lightweight animated GIFs directly in your browser.",
      bn: "ব্রাউজারেই ভিডিও ট্রিম করে হালকা জিআইএফ তৈরি করুন।",
    },
    badge: "pro",
    icon: "Clapperboard",
    iconColorClass: "text-violet-700 dark:text-violet-300",
    iconWrapClass: "bg-violet-200/90 dark:bg-violet-500/25",
    cardClass:
      "bg-violet-50 hover:bg-violet-100/90 border border-violet-200/80 text-violet-950 shadow-sm hover:shadow-md dark:bg-violet-950/45 dark:hover:bg-violet-950/65 dark:border-violet-800/60 dark:text-violet-100",
  },

  {
    slug: "internet-speed",
    categorySlug: "productivity",
    title: {
      en: "Internet Speed Test",
      bn: "ইন্টারনেট স্পিড টেস্ট",
    },
    description: {
      en: "Check your download speed and ping latency right in your browser.",
      bn: "ব্রাউজারেই আপনার ডাউনলোড স্পিড ও পিং ল্যাটেন্সি যাচাই করুন।",
    },
    badge: "pro",
    icon: "Gauge",
    iconColorClass:
      "text-[#8A6B3F] dark:text-[#E5C995]",
    iconWrapClass:
      "bg-[#E8DCC5] dark:bg-[#8A6B3F]/25",
    cardClass:
      "bg-[#F3F0E8] hover:bg-[#EAE4D7] border border-[#D8CDBB] text-[#3D3428] shadow-sm hover:shadow-md hover:shadow-[#8A6B3F]/15 dark:bg-[#292820] dark:hover:bg-[#353126] dark:border-[#57503F] dark:text-[#F4EBDD]",
  },

  {
  slug: "photo-encheer",
  categorySlug: "image-design",
  title: {
    en: "Photo Enhancer",
    bn: "ফটো এনহ্যান্সার",
  },
  description: {
    en: "Sharpen and balance photo clarity right in your browser without heavy AI models.",
    bn: "ভারী কোনো এআই মডেল ছাড়াই ব্রাউজারে ছবির শার্পনেস ও ব্যালেন্স ঠিক করুন।",
  },
  badge: "pro",
  icon: "SlidersHorizontal",
  iconColorClass:
    "text-[#087F5B] dark:text-[#6EE7B7]",
  iconWrapClass:
    "bg-[#A7F3D0]/90 dark:bg-[#047857]/30",
  cardClass:
    "bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-[#064E3B] shadow-sm hover:shadow-md hover:shadow-[#059669]/15 dark:bg-[#102C25] dark:hover:bg-[#173D32] dark:border-[#246B50] dark:text-[#D1FAE5]",
  },

  {
    slug: "image-watermark",
    categorySlug: "pdf-document",
    title: {
      en: "Image Watermark",
      bn: "ইমেজ ওয়াটারমার্ক",
    },
    description: {
      en: "Add text watermarks to any image with custom opacity, position, and instant download.",
      bn: "যেকোনো ছবিতে কাস্টম অপাসিটি ও পজিশনে ওয়াটারমার্ক যুক্ত করে ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "Stamp",
    iconColorClass: "text-teal-700 dark:text-teal-300",
    iconWrapClass: "bg-teal-200/90 dark:bg-teal-500/25",
    cardClass:
      "bg-teal-50 hover:bg-teal-100/90 border border-teal-200/80 text-teal-950 shadow-sm hover:shadow-md dark:bg-teal-950/45 dark:hover:bg-teal-950/65 dark:border-teal-800/60 dark:text-teal-100",
  },

 {
  slug: "password-generator",
  categorySlug: "device-tools",
  title: {
    en: "Strong Password Generator",
    bn: "স্ট্রং পাসওয়ার্ড জেনারেটর",
  },
  description: {
    en: "Generate ultra-strong cryptographic passwords with live entropy strength in your browser.",
    bn: "ব্রাউজারেই উচ্চ এনট্রপির শক্তিশালী পাসওয়ার্ড ও স্ট্রেংথ যাচাই করুন।",
  },
  badge: "pro",
  icon: "KeyRound",
  iconColorClass:
    "text-[#176B87] dark:text-[#7DD3E8]",
  iconWrapClass:
    "bg-[#B8E3ED]/90 dark:bg-[#176B87]/30",
  cardClass:
    "bg-[#EDF8FA] hover:bg-[#D9F0F4] border border-[#B9DFE7] text-[#164653] shadow-sm hover:shadow-md hover:shadow-[#23869D]/15 dark:bg-[#172D33] dark:hover:bg-[#203B43] dark:border-[#356674] dark:text-[#D9F3F7]",
 },

 {
  slug: "password-strength",
  categorySlug: "device-tools",
  title: {
    en: "Password Strength Checker",
    bn: "পাসওয়ার্ড স্ট্রেংথ চেকার",
  },
  description: {
    en: "Test password entropy, weak patterns, and strength locally in your browser.",
    bn: "ব্রাউজারেই পাসওয়ার্ডের এনট্রপি, দুর্বল প্যাটার্ন ও শক্তি যাচাই করুন।",
  },
  badge: "pro",
  icon: "ShieldCheck",
  iconColorClass:
    "text-[#C45B43] dark:text-[#FFAA91]",
  iconWrapClass:
    "bg-[#FFD2C2]/90 dark:bg-[#C45B43]/25",
  cardClass:
    "bg-[#FFF3ED] hover:bg-[#FFE6DC] border border-[#F5C8B7] text-[#713B2E] shadow-sm hover:shadow-md hover:shadow-[#D97757]/15 dark:bg-[#34231F] dark:hover:bg-[#432C26] dark:border-[#80503F] dark:text-[#FFE5D9]",
 },

 {
    slug: "code-runner",
    categorySlug: "ai-coding",
    title: {
      en: "HTML CSS JS Live Preview",
      bn: "এইচটিএমএল সিএসএস জেএস লাইভ প্রিভিউ",
    },
    description: {
      en: "Write HTML, CSS, and JavaScript and preview the output live in your browser.",
      bn: "এইচটিএমএল, সিএসএস ও জাভাস্ক্রিপ্ট লিখে সাথে সাথে লাইভ প্রিভিউ দেখুন।",
    },
    badge: "pro",
    icon: "Code2",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
  },

  {
    slug: "text-to-binary-converter",
    categorySlug: "device-tools",
    title: {
      en: "Text to Binary Converter",
      bn: "টেক্সট থেকে বাইনারি কনভার্টার",
    },
    description: {
      en: "Convert text into binary bits and decode binary sequences back to text.",
      bn: "টেক্সটকে বাইনারি বিটে রূপান্তর করুন ও বাইনারি থেকে টেক্সট ডিকোড করুন।",
    },
    badge: "pro",
    icon: "NonBinary",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "find-and-replace-text",
    categorySlug: "daily-tools",
    title: {
      en: "Find & Replace Text",
      bn: "টেক্সট খুঁজুন ও রিপ্লেস করুন",
    },
    description: {
      en: "Find words or regex patterns in your text and replace matches in one click.",
      bn: "টেক্সটের নির্দিষ্ট শব্দ বা প্যাটার্ন খুঁজে দ্রুত রিপ্লেস করুন।",
    },
    badge: "pro",
    icon: "Replace",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "color-picker",
    categorySlug: "ai-coding",
    title: {
      en: "Color Picker",
      bn: "কালার পিকার",
    },
    description: {
      en: "Pick colors and copy HEX, RGB, and HSL codes directly in your browser.",
      bn: "ব্রাউজারেই রঙ বাছাই করে HEX, RGB ও HSL কোড কপি করুন।",
    },
    badge: "pro",
    icon: "Pipette",
    iconColorClass: "text-rose-700 dark:text-rose-300",
    iconWrapClass: "bg-rose-200/90 dark:bg-rose-500/25",
    cardClass:
      "bg-rose-50 hover:bg-rose-100/90 border border-rose-200/80 text-rose-950 shadow-sm hover:shadow-md dark:bg-rose-950/45 dark:hover:bg-rose-950/65 dark:border-rose-800/60 dark:text-rose-100",
  },

 {
  slug: "percentage-calculator",
  categorySlug: "calculation-converter",
  title: {
    en: "Percentage Calculator",
    bn: "পার্সেন্টেজ ক্যালকুলেটর",
  },
  description: {
    en: "Calculate percentages and value shares instantly right in your browser.",
    bn: "ব্রাউজারেই সহজে শতকরা হার ও মান হিসাব করুন।",
  },
  badge: "pro",
  icon: "Percent",
  iconColorClass:
    "text-[#B45309] dark:text-[#FDBA74]",
  iconWrapClass:
    "bg-[#FED7AA]/90 dark:bg-[#B45309]/30",
  cardClass:
    "bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#F5D0A8] text-[#78350F] shadow-sm hover:shadow-md hover:shadow-[#D97706]/15 dark:bg-[#30251B] dark:hover:bg-[#40301F] dark:border-[#79502B] dark:text-[#FFEDD5]",
},

  {
    slug: "birthday-calculator",
    categorySlug: "calculation-converter",
    title: {
      en: "Birthday Calculator",
      bn: "বার্থডে ক্যালকুলেটর",
    },
    description: {
      en: "Calculate exact age in years, months, days, total weeks, and hours.",
      bn: "বছর, মাস, দিন, মোট সপ্তাহ ও ঘণ্টার হিসাবে সঠিক বয়স বের করুন।",
    },
    badge: "pro",
    icon: "Cake",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "bmi-calculator",
    categorySlug: "calculation-converter",
    title: {
      en: "BMI Calculator",
      bn: "বিএমআই ক্যালকুলেটর",
    },
    description: {
      en: "Calculate your Body Mass Index and check weight category in your browser.",
      bn: "ব্রাউজারেই উচ্চতা ও ওজন দিয়ে বিএমআই স্কোর ও ক্যাটাগরি যাচাই করুন।",
    },
    badge: "pro",
    icon: "Scale",
    iconColorClass: "text-amber-700 dark:text-amber-300",
    iconWrapClass: "bg-amber-200/90 dark:bg-amber-500/25",
    cardClass:
      "bg-amber-50 hover:bg-amber-100/90 border border-amber-200/80 text-amber-950 shadow-sm hover:shadow-md dark:bg-amber-950/45 dark:hover:bg-amber-950/65 dark:border-amber-800/60 dark:text-amber-100",
  },

  {
    slug: "unit-converter",
    categorySlug: "calculation-converter",
    title: {
      en: "Unit Converter",
      bn: "ইউনিট কনভার্টার",
    },
    description: {
      en: "Convert length, storage, weight, and temperature units right in your browser.",
      bn: "ব্রাউজারেই দৈর্ঘ্য, স্টোরেজ, ওজন ও তাপমাত্রার একক রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "Ruler",
    iconColorClass: "text-cyan-700 dark:text-cyan-300",
    iconWrapClass: "bg-cyan-200/90 dark:bg-cyan-500/25",
    cardClass:
      "bg-cyan-50 hover:bg-cyan-100/90 border border-cyan-200/80 text-cyan-950 shadow-sm hover:shadow-md dark:bg-cyan-950/45 dark:hover:bg-cyan-950/65 dark:border-cyan-800/60 dark:text-cyan-100",
  },

  {
    slug: "battery-health",
    categorySlug: "device-tools",
    title: {
      en: "Battery Status Checker",
      bn: "ব্যাটারি স্ট্যাটাস চেকার",
    },
    description: {
      en: "Check live battery percentage and charging state directly in your browser.",
      bn: "ব্রাউজারেই লাইভ ব্যাটারি পার্সেন্টেজ ও চার্জিং অবস্থা দেখুন।",
    },
    badge: "pro",
    icon: "BatteryCharging",
    iconColorClass: "text-lime-700 dark:text-lime-300",
    iconWrapClass: "bg-lime-200/90 dark:bg-lime-500/25",
    cardClass:
      "bg-lime-50 hover:bg-lime-100/90 border border-lime-200/80 text-lime-950 shadow-sm hover:shadow-md dark:bg-lime-950/45 dark:hover:bg-lime-950/65 dark:border-lime-800/60 dark:text-lime-100",
  },

  {
    slug: "device-info",
    categorySlug: "device-tools",
    title: {
      en: "Device Info",
      bn: "ডিভাইস ইনফো",
    },
    description: {
      en: "View device, RAM, storage, CPU, temperature, and OS details in one tool.",
      bn: "এক টুল-এ ডিভাইস, র‍্যাম, স্টোরেজ, সিপিইউ, তাপমাত্রা ও ওএস তথ্য দেখুন।",
    },
    badge: "pro",
    icon: "Cpu",
    iconColorClass: "text-indigo-700 dark:text-indigo-300",
    iconWrapClass: "bg-indigo-200/90 dark:bg-indigo-500/25",
    cardClass:
      "bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-950 shadow-sm hover:shadow-md dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65 dark:border-indigo-800/60 dark:text-indigo-100",
  },

  {
    slug: "markdown-previewer",
    categorySlug: "ai-coding",
    title: {
      en: "Markdown Preview",
      bn: "মার্কডাউন প্রিভিউ",
    },
    description: {
      en: "Write README.md syntax with quick helpers and see live preview in your browser.",
      bn: "ব্রাউজারেই README.md সিনট্যাক্স লিখে লাইভ প্রিভিউ দেখুন।",
    },
    badge: "pro",
    icon: "FileCode2",
    iconColorClass: "text-fuchsia-700 dark:text-fuchsia-300",
    iconWrapClass: "bg-fuchsia-200/90 dark:bg-fuchsia-500/25",
    cardClass:
      "bg-fuchsia-50 hover:bg-fuchsia-100/90 border border-fuchsia-200/80 text-fuchsia-950 shadow-sm hover:shadow-md dark:bg-fuchsia-950/45 dark:hover:bg-fuchsia-950/65 dark:border-fuchsia-800/60 dark:text-fuchsia-100",
  },

  {
    slug: "pdf-to-word",
    categorySlug: "pdf-document",
    title: {
      en: "PDF to Word",
      bn: "পিডিএফ থেকে ওয়ার্ড",
    },
    description: {
      en: "Convert PDF files into downloadable .doc documents directly in your browser.",
      bn: "ব্রাউজারেই পিডিএফ ফাইল থেকে .doc ডকুমেন্ট তৈরি ও ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "FileText",
    iconColorClass: "text-blue-700 dark:text-blue-300",
    iconWrapClass: "bg-blue-200/90 dark:bg-blue-500/25",
    cardClass:
      "bg-blue-50 hover:bg-blue-100/90 border border-blue-200/80 text-blue-950 shadow-sm hover:shadow-md dark:bg-blue-950/45 dark:hover:bg-blue-950/65 dark:border-blue-800/60 dark:text-blue-100",
  },

  {
    slug: "image-compressor-pro",
    categorySlug: "image-design",
    title: {
      en: "Image Compressor Pro",
      bn: "ইমেজ কম্প্রেসর প্রো",
    },
    description: {
      en: "Compress JPG, PNG, and WebP images directly in your browser with size and format control.",
      bn: "ব্রাউজারেই জেপিজি, পিএনজি ও ওয়েবপি ছবি কম্প্রেস করুন সাইজ ও ফরম্যাট কন্ট্রোলসহ।",
    },
    badge: "pro",
    icon: "ImageDown",
    iconColorClass: "text-violet-700 dark:text-violet-300",
    iconWrapClass: "bg-violet-200/90 dark:bg-violet-500/25",
    cardClass:
      "bg-violet-50 hover:bg-violet-100/90 border border-violet-200/80 text-violet-950 shadow-sm hover:shadow-md dark:bg-violet-950/45 dark:hover:bg-violet-950/65 dark:border-violet-800/60 dark:text-violet-100",
  },

  {
    slug: "matrix-calculator",
    categorySlug: "student-academic",
    title: {
      en: "Matrix Calculator",
      bn: "ম্যাট্রিক্স ক্যালকুলেটর",
    },
    description: {
      en: "Perform matrix addition, subtraction, multiplication, transpose, and determinant.",
      bn: "ম্যাট্রিক্স যোগ, বিয়োগ, গুণ, ট্রান্সপোজ ও নির্ণায়ক বের করুন সহজেই।",
    },
    badge: "pro",
    icon: "Radical",
    iconColorClass: "text-indigo-700 dark:text-indigo-300",
    iconWrapClass: "bg-indigo-200/90 dark:bg-indigo-500/25",
    cardClass:
      "bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-950 shadow-sm hover:shadow-md dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65 dark:border-indigo-800/60 dark:text-indigo-100",
  },

  {
    slug: "excel-to-pdf",
    categorySlug: "pdf-document",
    title: {
      en: "Excel to PDF",
      bn: "এক্সেল থেকে পিডিএফ",
    },
    description: {
      en: "Convert Excel (.xlsx, .xls) and CSV spreadsheets into clean PDF documents in your browser.",
      bn: "ব্রাউজারেই এক্সেল (.xlsx, .xls) ও সিএসভি ফাইল থেকে পিডিএফ ডকুমেন্ট তৈরি করুন।",
    },
    badge: "pro",
    icon: "Sheet",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
  },

  {
    slug: "ip-subnet-calculator",
    categorySlug: "productivity",
    title: {
      en: "IP Subnet Calculator",
      bn: "আইপি সাবনেট ক্যালকুলেটর",
    },
    description: {
      en: "Calculate IPv4 network address, subnet mask, broadcast, and usable host range.",
      bn: "IPv4 নেটওয়ার্ক অ্যাড্রেস, সাবনেট মাস্ক, ব্রডকাস্ট এবং ইউজেবল হোস্ট রেঞ্জ হিসাব করুন।",
    },
    badge: "pro",
    icon: "Network",
    iconColorClass: "text-indigo-700 dark:text-indigo-300",
    iconWrapClass: "bg-indigo-200/90 dark:bg-indigo-500/25",
    cardClass:
      "bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-950 shadow-sm hover:shadow-md dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65 dark:border-indigo-800/60 dark:text-indigo-100",
  },

  {
    slug: "language-translator",
    categorySlug: "daily-tools",
    title: {
      en: "Language Translator",
      bn: "ল্যাঙ্গুয়েজ ট্রান্সলেটর",
    },
    description: {
      en: "Translate text between English, Bangla, Arabic, Hindi, and Tamil.",
      bn: "ইংরেজি, বাংলা, আরবি, হিন্দি ও তামিল ভাষায় সহজে অনুবাদ করুন।",
    },
    badge: "pro",
    icon: "Languages",
    iconColorClass: "text-teal-700 dark:text-teal-300",
    iconWrapClass: "bg-teal-200/90 dark:bg-teal-500/25",
    cardClass:
      "bg-teal-50 hover:bg-teal-100/90 border border-teal-200/80 text-teal-950 shadow-sm hover:shadow-md dark:bg-teal-950/45 dark:hover:bg-teal-950/65 dark:border-teal-800/60 dark:text-teal-100",
  },

  {
    slug: "text-case-converter",
    categorySlug: "student-academic",
    title: {
      en: "Text Case Converter",
      bn: "টেক্সট কেস কনভার্টার",
    },
    description: {
      en: "Convert text to uppercase, lowercase, title case, sentence case, and developer cases.",
      bn: "টেক্সটকে আপারকেস, লোয়ারকেস, টাইটেল কেস, সেন্টেন্স কেস ও কোড কেসে রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "CaseSensitive",
    iconColorClass: "text-violet-700 dark:text-violet-300",
    iconWrapClass: "bg-violet-200/90 dark:bg-violet-500/25",
    cardClass:
      "bg-violet-50 hover:bg-violet-100/90 border border-violet-200/80 text-violet-950 shadow-sm hover:shadow-md dark:bg-violet-950/45 dark:hover:bg-violet-950/65 dark:border-violet-800/60 dark:text-violet-100",
  },

  {
    slug: "encode-decode",
    categorySlug: "daily-tools",
    title: {
      en: "Encode & Decode",
      bn: "এনকোড ও ডিকোড",
    },
    description: {
      en: "Encode and decode text in Base64, URL, Hex, and HTML entity formats.",
      bn: "Base64, URL, Hex ও HTML এনটিটি ফরম্যাটে টেক্সট এনকোড ও ডিকোড করুন।",
    },
    badge: "pro",
    icon: "Binary",
    iconColorClass: "text-amber-700 dark:text-amber-300",
    iconWrapClass: "bg-amber-200/90 dark:bg-amber-500/25",
    cardClass:
      "bg-amber-50 hover:bg-amber-100/90 border border-amber-200/80 text-amber-950 shadow-sm hover:shadow-md dark:bg-amber-950/45 dark:hover:bg-amber-950/65 dark:border-amber-800/60 dark:text-amber-100",
  },

  {
    slug: "photo-collage-maker",
    categorySlug: "image-design",
    title: {
      en: "Photo Collage Maker",
      bn: "ফটো কোলাজ মেকার",
    },
    description: {
      en: "Combine multiple photos into clean grid collages and download as PNG.",
      bn: "একাধিক ছবি একসাথে গ্রিড কোলাজে সাজিয়ে পিএনজি হিসেবে ডাউনলোড করুন।",
    },
    badge: "pro",
    icon: "Images",
    iconColorClass: "text-rose-700 dark:text-rose-300",
    iconWrapClass: "bg-rose-200/90 dark:bg-rose-500/25",
    cardClass:
      "bg-rose-50 hover:bg-rose-100/90 border border-rose-200/80 text-rose-950 shadow-sm hover:shadow-md dark:bg-rose-950/45 dark:hover:bg-rose-950/65 dark:border-rose-800/60 dark:text-rose-100",
  },

  {
    slug: "grammar-checker",
    categorySlug: "student-academic",
    title: {
      en: "Grammar Checker",
      bn: "গ্রামার চেকার",
    },
    description: {
      en: "Check grammar, punctuation, capitalization, and spacing errors in your text.",
      bn: "টেক্সটের গ্রামার, বিরামচিহ্ন, ক্যাপিটালাইজেশন ও স্পেসিং ভুল যাচাই করুন।",
    },
    badge: "pro",
    icon: "SpellCheck",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
  },

  {
    slug: "svg-preview",
    categorySlug: "productivity",
    title: {
      en: "SVG Preview",
      bn: "এসভিজি প্রিভিউ",
    },
    description: {
      en: "Preview SVG code live, inspect dimensions, minify markup, and export SVG or PNG.",
      bn: "এসভিজি কোড লাইভ প্রিভিউ করুন, সাইজ দেখুন, মিনিফাই করুন ও এক্সপোর্ট করুন।",
    },
    badge: "pro",
    icon: "FileCode2",
    iconColorClass: "text-cyan-700 dark:text-cyan-300",
    iconWrapClass: "bg-cyan-200/90 dark:bg-cyan-500/25",
    cardClass:
      "bg-cyan-50 hover:bg-cyan-100/90 border border-cyan-200/80 text-cyan-950 shadow-sm hover:shadow-md dark:bg-cyan-950/45 dark:hover:bg-cyan-950/65 dark:border-cyan-800/60 dark:text-cyan-100",
  },

  {
    slug: "temperature-converter",
    categorySlug: "student-academic",
    title: {
      en: "Temperature Converter",
      bn: "তাপমাত্রা কনভার্টার",
    },
    description: {
      en: "Convert Celsius (°C), Fahrenheit (°F), and Kelvin (K) instantly in your browser.",
      bn: "সেলসিয়াস (°C), ফারেনহাইট (°F) ও কেলভিন (K) তাপমাত্রা দ্রুত রূপান্তর করুন।",
    },
    badge: "pro",
    icon: "Thermometer",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "digital-clock",
    categorySlug: "device-tools",
    title: {
      en: "Digital Clock",
      bn: "ডিজিটাল ঘড়ি",
    },
    description: {
      en: "View clean live digital time and date right in your browser.",
      bn: "ব্রাউজারে সরাসরি পরিষ্কার লাইভ ডিজিটাল সময় ও তারিখ দেখুন।",
    },
    badge: "pro",
    icon: "Clock",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "duplicate-text-finder",
    categorySlug: "daily-tools",
    title: {
      en: "Duplicate Text Finder",
      bn: "ডুপ্লিকেট টেক্সট ফাইন্ডার",
    },
    description: {
      en: "Find repeated lines in your text with line numbers and copy clean unique lines.",
      bn: "টেক্সটের পুনরাবৃত্ত লাইন নম্বরসহ খুঁজুন এবং ইউনিক লাইন কপি করুন।",
    },
    badge: "pro",
    icon: "FileSearch",
    iconColorClass: "text-cyan-700 dark:text-cyan-300",
    iconWrapClass: "bg-cyan-200/90 dark:bg-cyan-500/25",
    cardClass:
      "bg-cyan-50 hover:bg-cyan-100/90 border border-cyan-200/80 text-cyan-950 shadow-sm hover:shadow-md dark:bg-cyan-950/45 dark:hover:bg-cyan-950/65 dark:border-cyan-800/60 dark:text-cyan-100",
  },
  {
    slug: "favicon-generator",
    categorySlug: "security-utilities",
    title: {
      en: "Favicon Generator",
      bn: "ফেভিকন জেনারেটর",
    },
    description: {
      en: "Generate favicons and app icons from text, emoji, or images in multiple sizes.",
      bn: "টেক্সট, ইমোজি বা ছবি থেকে বিভিন্ন সাইজের ফেভিকন ও অ্যাপ আইকন তৈরি করুন।",
    },
    badge: "pro",
    icon: "AppWindow",
    iconColorClass: "text-indigo-700 dark:text-indigo-300",
    iconWrapClass: "bg-indigo-200/90 dark:bg-indigo-500/25",
    cardClass:
      "bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-950 shadow-sm hover:shadow-md dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65 dark:border-indigo-800/60 dark:text-indigo-100",
  },

  {
    slug: "microphone-testing",
    categorySlug: "security-utilities",
    title: {
      en: "Microphone Test",
      bn: "মাইক্রোফোন টেস্ট",
    },
    description: {
      en: "Test your microphone permission, live input volume, and audio response in browser.",
      bn: "ব্রাউজারেই মাইক্রোফোন পারমিশন, লাইভ ভলিউম ও সাউন্ড রেসপন্স যাচাই করুন।",
    },
    badge: "pro",
    icon: "Mic",
    iconColorClass: "text-orange-700 dark:text-orange-300",
    iconWrapClass: "bg-orange-200/90 dark:bg-orange-500/25",
    cardClass:
      "bg-orange-50 hover:bg-orange-100/90 border border-orange-200/80 text-orange-950 shadow-sm hover:shadow-md dark:bg-orange-950/45 dark:hover:bg-orange-950/65 dark:border-orange-800/60 dark:text-orange-100",
  },

  {
    slug: "file-security-analyzer",
    categorySlug: "security-utilities",
    title: {
      en: "File Security Analyzer",
      bn: "ফাইল সিকিউরিটি অ্যানালাইজার",
    },
    description: {
      en: "Analyze local files for extension risk, header signatures, and SHA-256 hash in browser.",
      bn: "ব্রাউজারেই ফাইলের এক্সটেনশন ঝুঁকি, হেডার সিগনেচার ও SHA-256 হ্যাশ যাচাই করুন।",
    },
    badge: "pro",
    icon: "FileCheck2",
    iconColorClass: "text-teal-700 dark:text-teal-300",
    iconWrapClass: "bg-teal-200/90 dark:bg-teal-500/25",
    cardClass:
      "bg-teal-50 hover:bg-teal-100/90 border border-teal-200/80 text-teal-950 shadow-sm hover:shadow-md dark:bg-teal-950/45 dark:hover:bg-teal-950/65 dark:border-teal-800/60 dark:text-teal-100",
  },

  {
    slug: "network-info",
    categorySlug: "security-utilities",
    title: {
      en: "Network & IP Info",
      bn: "নেটওয়ার্ক ও আইপি ইনফো",
    },
    description: {
      en: "Check ping, IP address, DNS records, latency, connection status, and public IP info.",
      bn: "এক টুল-এ পিং, আইপি ঠিকানা, ডিএনএস লুকআপ, ল্যাটেন্সি, কানেকশন ও পাবলিক আইপি তথ্য দেখুন।",
    },
    badge: "pro",
    icon: "Globe",
    iconColorClass: "text-cyan-700 dark:text-cyan-300",
    iconWrapClass: "bg-cyan-200/90 dark:bg-cyan-500/25",
    cardClass:
      "bg-cyan-50 hover:bg-cyan-100/90 border border-cyan-200/80 text-cyan-950 shadow-sm hover:shadow-md dark:bg-cyan-950/45 dark:hover:bg-cyan-950/65 dark:border-cyan-800/60 dark:text-cyan-100",
  },

  {
    slug: "website-security-scanner",
    categorySlug: "security-utilities",
    title: {
      en: "Website Security Scanner",
      bn: "ওয়েবসাইট সিকিউরিটি স্ক্যানার",
    },
    description: {
      en: "Scan a website URL for HTTPS status, reachability, and URL security checks in browser.",
      bn: "ব্রাউজারেই ওয়েবসাইট URL-এর HTTPS অবস্থা, রিচেবিলিটি ও সিকিউরিটি চেক করুন।",
    },
    badge: "pro",
    icon: "ShieldCheck",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
  },

  {
    slug: "names-of-allah",
    categorySlug: "religious",
    title: {
      en: "99 Names of Allah",
      bn: "আল্লাহর ৯৯ নাম",
    },
    description: {
      en: "Explore Asma ul Husna with Arabic text, transliteration, and meaning.",
      bn: "আরবি, উচ্চারণ ও অর্থসহ আল্লাহর ৯৯ নাম দেখুন ও সার্চ করুন।",
    },
    badge: "pro",
    icon: "TreePalm",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "prayer-time-finder",
    categorySlug: "religious",
    title: {
      en: "Prayer Time Finder",
      bn: "নামাজের সময় ফাইন্ডার",
    },
    description: {
      en: "Check Fajr, Dhuhr, Asr, Maghrib, and Isha prayer times by country, city, and date.",
      bn: "দেশ, শহর ও তারিখ অনুযায়ী ফজর, যোহর, আসর, মাগরিব ও ইশার সময় দেখুন।",
    },
    badge: "pro",
    icon: "Mosque",
    iconColorClass: "text-sky-700 dark:text-sky-300",
    iconWrapClass: "bg-sky-200/90 dark:bg-sky-500/25",
    cardClass:
      "bg-sky-50 hover:bg-sky-100/90 border border-sky-200/80 text-sky-950 shadow-sm hover:shadow-md dark:bg-sky-950/45 dark:hover:bg-sky-950/65 dark:border-sky-800/60 dark:text-sky-100",
  },

  {
    slug: "timezone-meeting-converter",
    categorySlug: "device-tools",
    title: {
      en: "Time Zone Meeting Converter",
      bn: "টাইম জোন মিটিং কনভার্টার",
    },
    description: {
      en: "Convert meeting dates and times across global time zones with day-shift indicators.",
      bn: "বিভিন্ন টাইম জোনে মিটিংয়ের সময় রূপান্তর করুন ও দিনের পার্থক্য দেখুন।",
    },
    badge: "pro",
    icon: "CalendarClock",
    iconColorClass: "text-emerald-700 dark:text-emerald-300",
    iconWrapClass: "bg-emerald-200/90 dark:bg-emerald-500/25",
    cardClass:
      "bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 shadow-sm hover:shadow-md dark:bg-emerald-950/45 dark:hover:bg-emerald-950/65 dark:border-emerald-800/60 dark:text-emerald-100",
  },
];

export function getToolsByCategory(categorySlug: string): ToolItemData[] {
  return ALL_TOOLS.filter((tool) => tool.categorySlug === categorySlug);
}

export function getToolMetaBySlug(slug: string): ToolItemData | undefined {
  return ALL_TOOLS.find((tool) => tool.slug === slug);
}
