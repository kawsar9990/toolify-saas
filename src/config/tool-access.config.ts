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