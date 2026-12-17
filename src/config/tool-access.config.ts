import { FREE_DAILY_MINUTES } from '@/types/Membership/membership.types';

export const FREE_QUOTA_SECONDS = FREE_DAILY_MINUTES * 60;

export const ALWAYS_FREE_SLUGS = [
  'calculator',
  'qr-code-generator',
  'barcode-generator',
] as const;

export type ToolAccessMode = 'always_free' | 'free_quota' | 'pro_only';

export interface ToolAccessRule {
  slug: string;
  title: string;
  mode: ToolAccessMode;
  requiresLogin: boolean;
  paidDownload?: boolean;
  adFreeForAll?: boolean;
}

const TOOL_RULES: Record<string, ToolAccessRule> = {
  calculator: {
    slug: 'calculator',
    title: 'Calculator',
    mode: 'always_free',
    requiresLogin: false,
    paidDownload: false,
  },
  'qr-code-generator': {
    slug: 'qr-code-generator',
    title: 'QR Code Generator',
    mode: 'always_free',
    requiresLogin: false,
    paidDownload: true,
  },
  'barcode-generator': {
    slug: 'barcode-generator',
    title: 'Barcode Generator',
    mode: 'always_free',
    requiresLogin: false,
    paidDownload: true,
  },
  'image-cropper': {
    slug: 'image-cropper',
    title: 'Image Cropper',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'passport-photo-maker': {
    slug: 'passport-photo-maker',
    title: 'Passport Size Photo',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'wifi-qr-generator': {
    slug: 'wifi-qr-generator',
    title: 'WiFi QR Generator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'video-trimmer': {
    slug: 'video-trimmer',
    title: 'Video Trimmer',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'typing-speed-test': {
    slug: 'typing-speed-test',
    title: 'Typing Speed',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'csv-to-json': {
    slug: 'csv-to-json',
    title: 'CSV to JSON',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'json-to-csv': {
    slug: 'json-to-csv',
    title: 'JSON to CSV',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'word-counter': {
    slug: 'word-counter',
    title: 'Word Counter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'pdf-to-image': {
    slug: 'pdf-to-image',
    title: 'PDF to Image',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'image-to-pdf': {
    slug: 'image-to-pdf',
    title: 'Image to PDF',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'tasbih-counter': {
    slug: 'tasbih-counter',
    title: 'Tasbih Counter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'stopwatch': {
    slug: 'stopwatch-timer',
    title: 'Stopwatch',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'qr-scanner': {
    slug: 'qr-scanner',
    title: 'QR Scanner',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'barcode-scanner': {
    slug: 'barcode-scanner',
    title: 'Barcode Scanner',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'video-compressor': {
    slug: 'video-compressor',
    title: 'Video Compressor',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'video-to-gif': {
    slug: 'video-to-gif',
    title: 'Video to GIF',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'internet-speed': {
    slug: 'internet-speed',
    title: 'Internet Speed Test',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'photo-enhancer': {
    slug: 'photo-encheer',
    title: 'Photo Enhancer',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'password-generator': {
    slug: 'password-generator',
    title: 'Strong Password Generator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'password-strength': {
    slug: 'password-strength',
    title: 'Password Strength Checker',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'code-playground': {
    slug: 'code-runner',
    title: 'HTML CSS JS Live Preview',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'color-picker': {
    slug: 'color-picker',
    title: 'Color Picker',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'percentage-calculator': {
    slug: 'percentage-calculator',
    title: 'Percentage Calculator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'birthday-calculator': {
    slug: 'birthday-calculator',
    title: 'Birthday Calculator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'bmi-calculator': {
    slug: 'bmi-calculator',
    title: 'BMI Calculator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'unit-converter': {
    slug: 'unit-converter',
    title: 'Unit Converter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'temperature-converter': {
    slug: 'temperature-converter',
    title: 'Temperature Converter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'currency-converter': {
    slug: 'currency-converter',
    title: 'Currency Converter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'battery-status': {
    slug: 'battery-health',
    title: 'Battery Status Checker',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'device-info': {
    slug: 'device-info',
    title: 'Device Info',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'markdown-preview': {
    slug: 'markdown-previewer',
    title: 'Markdown Preview',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'microphone-test': {
    slug: 'microphone-testing',
    title: 'Microphone Test',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'file-security-analyzer': {
    slug: 'file-security-analyzer',
    title: 'File Security Analyzer',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'pdf-to-word': {
    slug: 'pdf-to-word',
    title: 'PDF to Word',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'text-to-binary-converter': {
    slug: 'text-to-binary-converter',
    title: 'Text to Binary Converter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'digital-clock': {
    slug: 'digital-clock',
    title: 'Digital Clock',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'find-and-replace-text': {
    slug: 'find-and-replace-text',
    title: 'Find & Replace Text',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'image-compressor-pro': {
    slug: 'image-compressor-pro',
    title: 'Image Compressor Pro',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'excel-to-pdf': {
    slug: 'excel-to-pdf',
    title: 'Excel to PDF',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'text-case-converter': {
    slug: 'text-case-converter',
    title: 'Text Case Converter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'matrix-calculator': {
    slug: 'matrix-calculator',
    title: 'Matrix Calculator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'grammar-checker': {
    slug: 'grammar-checker',
    title: 'Grammar Checker',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'text-to-speech-studio': {
    slug: 'text-to-speech-studio',
    title: 'Text to Speech Studio',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'image-watermark': {
    slug: 'image-watermark',
    title: 'Image Watermark',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'photo-collage-maker': {
    slug: 'photo-collage-maker',
    title: 'Photo Collage Maker',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'subtitle-editor-studio': {
    slug: 'subtitle-editor-studio',
    title: 'Subtitle Editor Studio',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'encode-decode': {
    slug: 'encode-decode',
    title: 'Encode & Decode',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'ip-subnet-calculator': {
    slug: 'ip-subnet-calculator',
    title: 'IP Subnet Calculator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'svg-preview': {
    slug: 'svg-preview',
    title: 'SVG Preview',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'language-translator': {
    slug: 'language-translator',
    title: 'Language Translator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'favicon-generator': {
    slug: 'favicon-generator',
    title: 'Favicon Generator',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'duplicate-text-finder': {
    slug: 'duplicate-text-finder',
    title: 'Duplicate Text Finder',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'prayer-time-finder': {
    slug: 'prayer-time-finder',
    title: 'Prayer Time Finder',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'network-info': {
    slug: 'network-info',
    title: 'Network & IP Info',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'timezone-meeting-converter': {
    slug: 'timezone-meeting-converter',
    title: 'Time Zone Meeting Converter',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'names-of-allah': {
    slug: 'names-of-allah',
    title: '99 Names of Allah',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
  'website-security-scanner': {
    slug: 'website-security-scanner',
    title: 'Website Security Scanner',
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: true,
  },
};

export function getToolAccessRule(slug: string): ToolAccessRule {
  const normalized = slug.trim().toLowerCase();
  if (TOOL_RULES[normalized]) {
    return TOOL_RULES[normalized];
  }

  return {
    slug: normalized,
    title: normalized
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
    mode: 'free_quota',
    requiresLogin: true,
    paidDownload: false,
  };
}