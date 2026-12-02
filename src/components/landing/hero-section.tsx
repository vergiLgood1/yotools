import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, LayersIcon } from "lucide-react";

export function HeroSection() {
  return (
    <div className="w-full max-w-full px-4 pb-4 sm:px-8 sm:pb-6">
      <section className="relative flex min-h-[540px] w-full max-w-full overflow-hidden rounded-[28px] sm:rounded-[40px] lg:h-[calc(100svh-5.5rem)]">
        <Image
          src="/images/hero-fantasy.jpg"
          alt="YoTools fantasy botanical hero artwork"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15" />

        <div className="relative flex w-full max-w-full flex-1 flex-col justify-between p-6 sm:p-10 lg:p-12">
          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-brand-yellow/90 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#431505] backdrop-blur-xs">
              <span className="size-1.5 rounded-full bg-[#431505]" />
              YoTools · Koleksi Utilitas Web
            </span>
            <h1 className="max-w-3xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-[62px]">
              Satu ruang kerja untuk semua
              <br />
              utilitas digital yang{" "}
              <span className="font-serif italic text-brand-yellow">
                praktis.
              </span>
            </h1>
          </div>

          <div className="grid w-full max-w-full grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="max-w-sm text-sm leading-relaxed text-white/80 sm:text-base">
                Olah media, gambar, dokumen, dan teks langsung di browser —
                ringan, bebas iklan mengganggu, dan tanpa akun.
              </p>
            </div>

            <div className="lg:col-span-6 lg:w-full lg:max-w-sm lg:justify-self-end">
              <Link
                href="/tools"
                className="group flex flex-col gap-3 rounded-[20px] border border-white/20 bg-white/95 p-4 shadow-2xl shadow-black/30 backdrop-blur-sm transition-transform hover:-translate-y-0.5 dark:bg-card/95 sm:p-5"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  Direktori YoTools ↗
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-yellow text-[#202020]">
                    <LayersIcon className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      All-in-One Web Utilities
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Media · Gambar · Dokumen · Teks
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["Tanpa Login", "Serverless & Lokal", "Gratis"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-secondary px-2 py-1 text-[11px] font-medium text-secondary-foreground"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-xs font-medium text-foreground">
                  <span>Jelajahi katalog tools</span>
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
