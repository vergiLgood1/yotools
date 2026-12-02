import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";
import { ToolsDirectory } from "@/components/tools-directory";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Katalog Tools",
  description:
    "Jelajahi seluruh kumpulan utilitas web YoTools — media, gambar, dokumen PDF, teks, dan developer tools.",
};

export default function ToolsPage() {
  return (
    <div className="flex min-h-screen flex-col studio-grid-bg">
      <SiteNavbar activePath="/tools" />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-16 sm:px-6 sm:py-20">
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

      <SiteFooter />
    </div>
  );
}
