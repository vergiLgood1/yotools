import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SmoothScrollProvider } from "@/shared/components/layout/smooth-scroll-provider";
import { ThemeProvider } from "@/shared/components/layout/theme-provider";
import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { getMetadataBase } from "@/shared/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const loraSerif = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    template: "%s | YoTools",
  },
  description:
    "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
  applicationName: "YoTools",
  keywords: [
    "YoTools",
    "utilitas web",
    "social media downloader",
    "download video tiktok",
    "download reels instagram",
    "download video facebook",
    "tools online gratis",
  ],
  icons: {
    icon: [
      { url: "/logo-black.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: "/logo.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "YoTools",
    title: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    description:
      "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
    images: [
      {
        url: "/images/hero-fantasy.jpg",
        width: 1200,
        height: 630,
        alt: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    description:
      "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
    images: ["/images/hero-fantasy.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${loraSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <TooltipProvider>
            <SmoothScrollProvider>{children}</SmoothScrollProvider>
            <Toaster position="bottom-right" richColors />
          </TooltipProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
