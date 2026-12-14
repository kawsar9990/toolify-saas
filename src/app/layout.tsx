import type { Metadata, Viewport } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "../style/globals.css";
import { Providers } from "@/provider/Providers";
import ClientLayout from "@/components/layout/ClientLayout";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bn",
  display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL("https://toolify-saas.netlify.app"),
  title: {
    default: "Toolify | Fast & Smart Online Tools Workspace",
    template: "%s | Toolify",
  },
  description:
    "Unlock a premium workspace of advanced online utilities, smart calculators, and precision tools designed for effortless speed across web and mobile.",
  keywords: [
    "online tools",
    "free web utilities",
    "toolify kawsar",
    "toolify web",
    "toolify-website",
    "kawsar toolify",
    "toolify-saas",
    "toolfy-saas.netlify.app",
    "smart calculators",
    "toolify",
    "tool",
    "multi tool web",
    "Tool Web",
    "all Tool",
    "tools",
    "Kawsar Ahmed",
    "Kawsar9990",
    "saas",
    "next js",
    "Project",
    "tool web",
    "developer tools",
    "PDF tools",
    "image converter",
    "password generator",
    "Toolify",
  ],
  authors: [{ name: "Kawsar Ahmed" }],
  creator: "Kawsar Ahmed",
  publisher: "Kawsar Ahmed",
  applicationName: "Toolify",
  category: "technology",

  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Toolify",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Toolify",
    title: "Toolify | Fast & Smart Online Tools Workspace",
    description:
      "Unlock a premium workspace of advanced online utilities, smart calculators, and precision tools designed for effortless speed.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Toolify - Fast & Smart Online Tools Workspace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Toolify | Fast & Smart Online Tools Workspace",
    description:
      "Unlock a premium workspace of advanced online utilities, smart calculators, and precision tools.",
    images: ["/og-image.png"],
  },

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#101828" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${hindSiliguri.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-background font-sans text-foreground transition-colors duration-200"
      >
        <Providers>
          <ClientLayout>{children}</ClientLayout>
        </Providers>
      </body>
    </html>
  );
}