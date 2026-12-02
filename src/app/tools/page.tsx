import type { Metadata } from "next";
import { SiteNavbar } from "@/components/site-navbar";
import { ToolsDirectory } from "@/components/tools-directory";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Katalog Tools",
  description:
    "Jelajahi seluruh kumpulan utilitas web YoTools — media, gambar, dokumen PDF, teks, dan developer tools.",
};

export default function ToolsPage() {
  return (
    <div className="flex min-h-screen flex-col studio-grid-bg">
      <SiteNavbar activePath="/tools" />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-8">
            <Badge variant="secondary" className="w-fit text-brand-espresso">
              Direktori Utilitas YoTools
            </Badge>
            <h1 className="text-3xl font-medium tracking-[-0.04em] sm:text-5xl">
              Semua perkakas web dalam{" "}
              <span className="font-serif italic font-medium text-brand-espresso">
                satu katalog.
              </span>
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground lg:col-span-4">
            Cari berdasarkan nama, format berkas, atau filter menurut kategori
            dan status ketersediaan. Semua utilitas berjalan tanpa login.
          </p>
        </section>

        <ToolsDirectory />
      </main>

      <footer className="border-t bg-background/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
          <span>
            © 2026 YoTools — Kumpulan utilitas digital cepat &amp; privat.
          </span>
          <div className="flex items-center gap-3">
            <span>Serverless &amp; Browser</span>
            <Separator orientation="vertical" className="h-3" />
            <span>Tanpa Login</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
