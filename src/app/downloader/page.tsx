import type { Metadata } from "next";
import { DownloaderWorkbench } from "@/components/downloader-workbench";
import { SiteNavbar } from "@/components/site-navbar";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Media Downloader — YoTools",
  description:
    "Ekstrak dan unduh video, audio/musik, serta foto dari Facebook, Instagram, TikTok, X, dan tautan media langsung.",
};

export default function DownloaderPage() {
  return (
    <div className="flex min-h-screen flex-col studio-grid-bg">
      <SiteNavbar activePath="/downloader" />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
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

      <footer className="border-t bg-background/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
          <span>
            YoTools Media Downloader — Gunakan hanya untuk konten publik dan
            kebutuhan pribadi yang sah.
          </span>
          <div className="flex items-center gap-3">
            <span>Serverless Ready</span>
            <Separator orientation="vertical" className="h-3" />
            <span>SSR-Safe Proxy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
