import type { Metadata } from "next";
import { DownloaderWorkbench } from "@/features/downloader/components/downloader-workbench";
import { JsonLd } from "@/shared/components/layout/json-ld";
import { SiteFooter } from "@/shared/components/layout/site-footer";
import { SiteNavbar } from "@/shared/components/layout/site-navbar";
import { getSiteUrl } from "@/shared/lib/site-url";

export const metadata: Metadata = {
  title: "Media Downloader",
  description:
    "Ekstrak dan unduh video, audio/musik, serta foto dari Facebook, Instagram, TikTok, X, dan tautan media langsung.",
  alternates: {
    canonical: "/downloader",
  },
  openGraph: {
    url: "/downloader",
    title: "Media Downloader | YoTools",
    description:
      "Ekstrak dan unduh video, audio/musik, serta foto dari Facebook, Instagram, TikTok, X, dan tautan media langsung.",
  },
  twitter: {
    title: "Media Downloader | YoTools",
    description:
      "Ekstrak dan unduh video, audio/musik, serta foto dari Facebook, Instagram, TikTok, X, dan tautan media langsung.",
  },
};

export default function DownloaderPage() {
  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "YoTools Media Downloader",
    url: `${siteUrl}/downloader`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    inLanguage: "id-ID",
    description:
      "Ekstraksi cepat tanpa login untuk video, audio, dan foto dari Facebook, Instagram, TikTok, X, serta tautan media langsung.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "IDR",
    },
  };

  return (
    <div className="flex min-h-screen flex-col studio-grid-bg">
      <JsonLd data={structuredData} />
      <SiteNavbar activePath="/downloader" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-16 outline-none sm:px-6 sm:py-20"
      >
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              <span className="size-1.5 rounded-full bg-brand-espresso" />
              Social Media Downloader
            </div>
            <h1 className="text-3xl font-medium tracking-[-0.04em] sm:text-5xl">
              Unduh Video, Musik &amp; Foto{" "}
              <span className="font-serif italic font-medium text-brand-espresso">
                dalam satu klik.
              </span>
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground lg:col-span-4">
            Ekstraksi cepat tanpa login untuk tautan publik Facebook Reels &amp;
            Video, Instagram, TikTok, X, serta berkas media langsung dengan
            pilihan MP4, M4A, MP3, dan foto asli.
          </p>
        </section>

        <DownloaderWorkbench />
      </main>

      <SiteFooter />
    </div>
  );
}
