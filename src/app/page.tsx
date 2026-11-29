import { RadioIcon } from "lucide-react";
import { DownloaderWorkbench } from "@/components/downloader-workbench";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col studio-grid-bg">
      <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <RadioIcon className="size-4" />
            </div>
            <span className="font-heading text-base font-bold tracking-tight">
              YoTools
            </span>
            <Badge variant="secondary" className="font-mono">
              MVP
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-mono text-muted-foreground sm:inline">
              Next.js · Bun · shadcn/ui
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary" />
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Social Media Signal Grabber
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Unduh Video, Musik & Foto Sosial Media dalam Satu Klik.
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground lg:col-span-4">
            Ekstraksi cepat tanpa login untuk tautan publik Facebook Reels &
            Video, Instagram, TikTok, X, serta berkas media langsung dengan
            pilihan MP4, M4A, MP3, dan foto asli.
          </p>
        </section>

        <DownloaderWorkbench />
      </main>

      <footer className="border-t bg-background/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
          <span>
            YoTools Media Downloader MVP — Gunakan hanya untuk konten publik dan
            kebutuhan pribadi yang sah.
          </span>
          <div className="flex items-center gap-3 font-mono">
            <span>API: /api/extract</span>
            <Separator orientation="vertical" className="h-3" />
            <span>Stream: /api/download</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
