import { BrandLogo } from "@/components/brand-logo";
import {
  CategoryShowcase,
  FaqSection,
  HowItWorksSection,
} from "@/components/landing-showcase";
import { SiteNavbar } from "@/components/site-navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRightIcon,
  Code2Icon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  PaletteIcon,
  QrCodeIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const PLATFORM_STATS = [
  { value: "4", label: "Kategori utilitas utama" },
  { value: "0", label: "Login atau akun diperlukan" },
  { value: "100%", label: "Berjalan langsung di browser" },
  { value: "Gratis", label: "Akses tanpa batasan harian" },
];

const UTILITY_PILLARS = [
  "Media & Video",
  "Gambar & Desain",
  "Dokumen & PDF",
  "Teks & Developer",
  "Tautan & QR",
];

const TOOLS_CATALOG = [
  {
    title: "Social Media Downloader",
    category: "Media & Video",
    description:
      "Ekstrak video MP4, audio MP3/M4A, dan foto dari tautan media sosial publik dalam satu tempat.",
    status: "Aktif" as const,
    href: "/downloader",
    icon: DownloadIcon,
  },
  {
    title: "Image Optimizer",
    category: "Gambar & Desain",
    description:
      "Kompres ukuran berkas gambar serta konversi antar format JPG, PNG, dan WebP secara lokal.",
    status: "Segera Hadir" as const,
    icon: ImageIcon,
  },
  {
    title: "PDF Toolkit",
    category: "Dokumen & PDF",
    description:
      "Gabungkan beberapa berkas PDF, pisahkan halaman tertentu, dan perkecil ukuran dokumen.",
    status: "Segera Hadir" as const,
    icon: FileTextIcon,
  },
  {
    title: "QR & Link Studio",
    category: "Tautan & QR",
    description:
      "Buat QR code resolusi tinggi untuk tautan, Wi-Fi, atau kartu digital lengkap dengan parameter UTM.",
    status: "Segera Hadir" as const,
    icon: QrCodeIcon,
  },
  {
    title: "Text & JSON Formatter",
    category: "Teks & Developer",
    description:
      "Rapikan struktur JSON, encode/decode Base64, dan bersihkan format teks mentah secara instan.",
    status: "Segera Hadir" as const,
    icon: Code2Icon,
  },
  {
    title: "Color & Unit Converter",
    category: "Gambar & Desain",
    description:
      "Konversi palet warna (HEX, RGB, OKLCH) serta satuan ukuran desain web dengan presisi.",
    status: "Segera Hadir" as const,
    icon: PaletteIcon,
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteNavbar activePath="/" />

      <main className="flex w-full flex-1 flex-col gap-20 sm:gap-28">
        {/* 1. HERO — Tools-first, pas 1 layar bersama SiteNavbar */}
        <div className="w-full max-w-full px-3 pb-3 sm:px-5 sm:pb-5">
          <section className="relative flex min-h-[540px] w-full max-w-full overflow-hidden rounded-[28px] sm:rounded-[36px] lg:h-[calc(100svh-5.25rem)]">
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
              {/* Badge + Headline atas-kiri */}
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

              {/* Subcopy kiri-bawah + Directory Quick-Access Card kanan-bawah */}
              <div className="grid w-full max-w-full grid-cols-1 items-end gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="max-w-sm text-sm leading-relaxed text-white/80 sm:text-base">
                    Olah media, gambar, dokumen, dan teks langsung di browser —
                    ringan, bebas iklan mengganggu, dan tanpa akun.
                  </p>
                </div>

                <div className="lg:col-span-6 lg:w-full lg:max-w-sm lg:justify-self-end">
                  <Link
                    href="/#tools"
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

        {/* Konten tengah tetap max-w-6xl */}
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 sm:gap-28 sm:px-6">
          {/* 2. Ringkasan Platform & Prinsip Arsitektur */}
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
                    Setiap tool berdiri independen sehingga cepat dimuat dan
                    mudah diperluas tanpa membebani halaman lain.
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6">
                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Kebanyakan situs perkakas web dipenuhi pop-up dan langkah
                    berbelit. YoTools menyatukan berbagai utilitas digital dalam
                    satu antarmuka yang bersih, konsisten, dan langsung siap
                    dipakai di peramban.
                  </p>
                  <Link
                    href="/#tools"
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
                    Pemrosesan dilakukan secara lokal atau streaming tanpa
                    menyimpan berkas pengguna secara permanen.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                Cakupan kategori utilitas di YoTools
              </span>
              <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {UTILITY_PILLARS.map((pillar) => (
                  <div
                    key={pillar}
                    className="flex items-center justify-center rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-medium text-foreground"
                  >
                    {pillar}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. Katalog Tools Setara (Tools-first, semua tool sejajar) */}
          <section id="tools" className="flex flex-col gap-10">
            <div className="flex flex-col items-center gap-3 text-center">
              <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
                Katalog Tools
              </span>
              <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
                Semua perkakas dalam{" "}
                <span className="font-serif italic text-brand-espresso">
                  satu direktori.
                </span>
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pilih utilitas yang Anda butuhkan. Modul baru ditambahkan secara
                bertahap dengan standar antarmuka yang sama.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {TOOLS_CATALOG.map((tool) => (
                <div
                  key={tool.title}
                  className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 transition-shadow hover:shadow-sm sm:p-7"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-brand-espresso">
                        <tool.icon className="size-5" />
                      </div>
                      <Badge
                        variant={tool.status === "Aktif" ? "default" : "secondary"}
                        className="rounded-lg"
                      >
                        {tool.status}
                      </Badge>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {tool.category}
                      </span>
                      <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                        {tool.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  {tool.href ? (
                    <Button
                      className="w-fit rounded-xl px-5"
                      render={<Link href={tool.href} />}
                      nativeButton={false}
                    >
                      Buka Tool
                      <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">
                      Masuk dalam roadmap rilis berikutnya
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 4. Eksplorasi Kategori Utilitas — card full-width, konten max-w-6xl */}
        <div className="w-full max-w-full px-3 sm:px-5">
          <CategoryShowcase />
        </div>

        {/* Konten bawah tetap max-w-6xl */}
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 sm:gap-28 sm:px-6">
          {/* 5. Alur Kerja Umum */}
          <HowItWorksSection />

          {/* 6. FAQ Platform */}
          <FaqSection />
        </div>

        {/* 7. Final CTA & Footer — pas 1 layar bersama SiteNavbar */}
        <div className="w-full max-w-full px-3 pb-3 sm:px-5 sm:pb-5">
          <footer className="relative flex min-h-[540px] w-full max-w-full overflow-hidden rounded-[28px] border border-border/60 bg-[#fff4d6] dark:bg-[#1c1916] sm:rounded-[36px] lg:min-h-[calc(100svh-5.25rem)]">
            <Image
              src="/images/footer-fantasy.jpg"
              alt="Fantasy mountain landscape backdrop"
              fill
              className="object-cover object-bottom"
              sizes="100vw"
            />

            <div className="absolute inset-0 bg-gradient-to-b from-[#fff4d6] via-[#fff4d6]/85 via-55% to-black/45 dark:from-[#1c1916] dark:via-[#1c1916]/85 dark:to-black/65" />

            <div className="relative flex w-full max-w-full flex-1 flex-col justify-between px-6 pt-10 pb-6 sm:px-10 sm:pt-12 sm:pb-7 lg:px-12 lg:pt-14">
              <div className="flex flex-col items-center gap-5 text-center">
                <div className="flex items-center gap-2">
                  <BrandLogo size={16} />
                  <span className="text-base font-medium tracking-tight text-foreground">
                    YoTools
                  </span>
                </div>

                <h2 className="max-w-2xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[60px]">
                  Satu ruang kerja untuk
                  <br />
                  semua kebutuhan{" "}
                  <span className="font-serif italic font-medium text-brand-espresso">
                    digital.
                  </span>
                </h2>

                <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Jelajahi direktori perkakas YoTools yang terus berkembang —
                  ringan, privat, dan siap pakai kapan saja.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Button
                    size="lg"
                    className="rounded-xl px-6"
                    render={<Link href="/#tools" />}
                    nativeButton={false}
                  >
                    Jelajahi Katalog Tools
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-xl border-border/80 bg-card px-6 hover:bg-card/90"
                    render={<Link href="/downloader" />}
                    nativeButton={false}
                  >
                    Buka Downloader
                  </Button>
                </div>
              </div>

              <div className="mx-auto mt-10 grid w-full max-w-xl grid-cols-3 gap-6 text-xs sm:mt-12 sm:gap-10 sm:text-sm">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Navigasi
                  </span>
                  <div className="flex flex-col gap-2 font-medium text-foreground">
                    <Link href="/#tentang" className="hover:underline">
                      Tentang
                    </Link>
                    <Link href="/#tools" className="hover:underline">
                      Katalog Tools
                    </Link>
                    <Link href="/#kategori" className="hover:underline">
                      Kategori
                    </Link>
                    <Link href="/#faq" className="hover:underline">
                      FAQ
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Kategori
                  </span>
                  <div className="flex flex-col gap-2 font-medium text-foreground">
                    <Link href="/downloader" className="hover:underline">
                      Media &amp; Video
                    </Link>
                    <Link href="/#tools" className="hover:underline">
                      Gambar &amp; Desain
                    </Link>
                    <Link href="/#tools" className="hover:underline">
                      Dokumen &amp; PDF
                    </Link>
                    <Link href="/#tools" className="hover:underline">
                      Teks &amp; Developer
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Info
                  </span>
                  <div className="flex flex-col gap-2 font-medium text-foreground">
                    <Link href="/#cara-kerja" className="hover:underline">
                      Cara Kerja
                    </Link>
                    <Link href="/#faq" className="hover:underline">
                      Privasi Data
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex flex-col items-start justify-between gap-2 text-xs text-white/90 drop-shadow-xs sm:mt-16 sm:flex-row sm:items-center">
                <span>© 2026 YoTools. All rights reserved.</span>
                <span className="font-mono">Next.js · Bun · shadcn/ui</span>
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
