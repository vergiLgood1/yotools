import Link from "next/link";
import { ArrowRightIcon, LayersIcon, ShieldCheckIcon } from "lucide-react";
import { TechStackMarquee } from "@/components/landing/tech-stack-marquee";

const PLATFORM_STATS = [
  { value: "4", label: "Kategori utilitas utama" },
  { value: "0", label: "Login atau akun diperlukan" },
  { value: "100%", label: "Berjalan langsung di browser" },
  { value: "Gratis", label: "Akses tanpa batasan harian" },
];

export function AboutSection() {
  return (
    <section id="tentang" className="flex flex-col gap-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
          Tentang YoTools
        </span>
        <h2 className="max-w-3xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Direktori utilitas ringan untuk{" "}
          <span className="font-serif italic text-brand-espresso">
            produktivitas harian.
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-secondary p-6 lg:col-span-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-card text-foreground shadow-xs">
            <LayersIcon className="size-5" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-lg font-medium tracking-[-0.02em] text-foreground">
              Arsitektur Modular
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Setiap tool berdiri independen sehingga cepat dimuat dan mudah
              diperluas tanpa membebani halaman lain.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-6">
          <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6">
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Kebanyakan situs perkakas web dipenuhi pop-up dan langkah
              berbelit. YoTools menyatukan berbagai utilitas digital dalam satu
              antarmuka yang bersih, konsisten, dan langsung siap dipakai di
              peramban.
            </p>
            <Link
              href="/tools"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand-espresso hover:underline"
            >
              Lihat semua tools
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {PLATFORM_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col gap-1 rounded-2xl bg-secondary p-5"
              >
                <span className="text-3xl font-medium tracking-[-0.04em] tabular-nums text-foreground sm:text-4xl">
                  {stat.value}
                </span>
                <span className="text-xs text-muted-foreground sm:text-sm">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 lg:col-span-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-brand-yellow text-[#202020]">
            <ShieldCheckIcon className="size-5" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-lg font-medium tracking-[-0.02em] text-foreground">
              Privat Secara Default
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pemrosesan dilakukan secara lokal atau streaming tanpa menyimpan
              berkas pengguna secara permanen.
            </p>
          </div>
        </div>
      </div>

      <TechStackMarquee />
    </section>
  );
}
