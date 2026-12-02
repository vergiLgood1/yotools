import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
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

function getMetadataBase(): URL {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined) ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
    "http://localhost:3000";
  return new URL(siteUrl);
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    template: "%s | YoTools",
  },
  description:
    "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
  applicationName: "YoTools",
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
        url: "/logo-black.svg",
        width: 48,
        height: 48,
        alt: "YoTools Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "YoTools — Kumpulan Utilitas Web Cepat & Praktis",
    description:
      "Platform utilitas web modern untuk mengunduh media sosial, mengolah audio, gambar, dan berbagai kebutuhan digital dalam satu tempat.",
    images: ["/logo-black.svg"],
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
      </body>
    </html>
  );
}
