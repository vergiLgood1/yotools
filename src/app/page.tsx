import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  MusicIcon,
  QrCodeIcon,
  RadioIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import {
  CategoryShowcase,
  FaqSection,
  HowItWorksSection,
} from "@/components/landing-showcase";
import { SiteNavbar } from "@/components/site-navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STATS = [
  { value: "5+", label: "Platform sosial media didukung" },
  { value: "0", label: "Login atau akun diperlukan" },
  { value: "100%", label: "Berjalan langsung di browser" },
  { value: "Gratis", label: "Akses cepat tanpa batasan" },
];

const SUPPORTED_PLATFORMS = [
  "Facebook",
  "Instagram",
  "TikTok",
  "X / Twitter",
  "Direct Media",
];

const UPCOMING_TOOLS = [
  {
    title: "Audio & MP3 Extractor",
    description:
      "Ambil audio M4A murni atau konversi video menjadi MP3 192 kbps secara instan.",
    status: "Aktif di Downloader",
    href: "/downloader",
    icon: MusicIcon,
  },
  {
    title: "Image & Format Optimizer",
    description:
      "Kompres ukuran foto dan konversi antar format JPG, PNG, serta WebP tanpa kehilangan detail.",
    status: "Segera Hadir",
    icon: ImageIcon,
  },
  {
    title: "PDF & Document Toolkit",
    description:
      "Gabungkan, pisahkan, dan perkecil ukuran dokumen PDF langsung dari peramban.",
    status: "Segera Hadir",
    icon: FileTextIcon,
  },
  {
    title: "QR & Link Studio",
    description:
      "Buat QR code custom resolusi tinggi untuk tautan, Wi-Fi, dan kartu nama digital.",
    status: "Segera Hadir",
    icon: QrCodeIcon,
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteNavbar activePath="/" />

      <main className="flex w-full flex-1 flex-col gap-20 sm:gap-28">
        {/* 1. HERO — pas 1 layar bersama SiteNavbar sehingga keempat sudut card terlihat */}
        <div className="w-full max-w-full px-3 pb-3 sm:px-5 sm:pb-5">
          <section className="relative flex min-h-[540px] w-full max-w-full overflow-hidden rounded-[28px] sm:rounded-[36px] lg:h-[calc(100svh-5.25rem)]">
            {/* Background photo */}
            <Image
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=85"
              alt="YoTools hero background"
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
            />

            {/* Dark gradient overlay — lebih gelap di bawah agar teks terbaca */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15" />

            {/* Konten hero (mengisi penuh card hero) */}
            <div className="relative flex w-full max-w-full flex-1 flex-col justify-between p-6 sm:p-10 lg:p-12">
              {/* Badge + Headline atas-kiri (seperti Pulma) */}
              <div className="flex flex-col gap-4">
                <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-brand-yellow/90 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#431505] backdrop-blur-xs">
                  <span className="size-1.5 rounded-full bg-[#431505]" />
                  Platform Utilitas Web · Gratis &amp; Tanpa Login
                </span>
                <h1 className="max-w-3xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-[62px]">
                  Utilitas digital harian,
                  <br />
                  cepat, rapi, dan{" "}
                  <span className="font-serif italic text-brand-yellow">
                    praktis.
                  </span>
                </h1>
              </div>

              {/* Subcopy kiri-bawah + Floating card kanan-bawah */}
              <div className="grid w-full max-w-full grid-cols-1 items-end gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="max-w-sm text-sm leading-relaxed text-white/80 sm:text-base">
                    Mulai dari pengunduh media sosial hingga berbagai perkakas web
                    modern — semua langsung di browser tanpa akun.
                  </p>
                </div>

                {/* Floating card kanan-bawah — persis seperti Pulma */}
                <div className="lg:col-span-6 lg:justify-self-end lg:w-full lg:max-w-sm">
                  <Link
                    href="/downloader"
                    className="group flex flex-col gap-3 rounded-[20px] border border-white/20 bg-white/95 p-4 shadow-2xl shadow-black/30 backdrop-blur-sm transition-transform hover:-translate-y-0.5 dark:bg-card/95 sm:p-5"
                  >
                    <p className="text-xs font-medium text-muted-foreground">
                      Tool Aktif Pertama ↗
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-yellow text-[#202020]">
                        <DownloadIcon className="size-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Social Media Downloader
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Facebook · Instagram · TikTok · X
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["MP4 HD", "MP3 Audio", "Foto Original", "No-Watermark"].map(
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
                      <span>Tempel link &amp; unduh sekarang</span>
                      <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Konten lainnya tetap max-w-6xl */}
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 sm:gap-28 sm:px-6">

        {/* 2. About Us, Stats & Platform Logos */}
        <section className="flex flex-col gap-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
              Tentang YoTools
            </span>
            <h2 className="max-w-3xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
              Dibangun untuk menyelesaikan pekerjaan web{" "}
              <span className="font-serif italic text-brand-espresso">
                tanpa distraksi.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Left visual card */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl bg-secondary p-6 lg:col-span-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-card text-foreground shadow-xs">
                <LayersIcon className="size-5" />
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-lg font-medium tracking-[-0.02em] text-foreground">
                  Arsitektur Modular
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Setiap perkakas dibangun terpisah agar cepat dimuat dan mudah
                  ditambah seiring kebutuhan baru.
                </p>
              </div>
            </div>

            {/* Center editorial copy + 2x2 stat cards */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6">
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Banyak situs utilitas penuh dengan pop-up dan langkah berbelit.
                  YoTools hadir dengan antarmuka bersih, responsif, dan aman
                  — dimulai dari Media Downloader lintas platform dan akan terus
                  bertambah menjadi ruang kerja utilitas lengkap.
                </p>
                <Link
                  href="/downloader"
                  className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand-espresso hover:underline"
                >
                  Coba Media Downloader
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {STATS.map((stat) => (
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

            {/* Right visual card */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 lg:col-span-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-brand-yellow text-[#202020]">
                <ShieldCheckIcon className="size-5" />
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-lg font-medium tracking-[-0.02em] text-foreground">
                  Privasi &amp; Keamanan
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Validasi URL ketat mencegah SSRF dan tidak ada file pengguna
                  yang disimpan permanen di server.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Didukung untuk berbagai platform &amp; format
            </span>
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {SUPPORTED_PLATFORMS.map((platform) => (
                <div
                  key={platform}
                  className="flex items-center justify-center rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-medium text-foreground"
                >
                  {platform}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Katalog Tools (Pulma Our Work adaptation) */}
        <section id="tools" className="flex flex-col gap-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
              Katalog Tools
            </span>
            <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
              Perkakas siap pakai,{" "}
              <span className="font-serif italic text-brand-espresso">
                terus bertumbuh.
              </span>
            </h2>
          </div>

          {/* Featured Tool Card */}
          <div className="grid grid-cols-1 items-center gap-8 rounded-[28px] bg-secondary p-6 sm:rounded-[32px] sm:p-10 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-6">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-espresso px-2.5 py-1 text-xs font-medium text-[#fffcf5]">
                  <SparklesIcon className="size-3" />
                  Tool Unggulan · Aktif
                </span>
              </div>

              <h3 className="text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
                Social Media Downloader
              </h3>

              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Ekstrak dan unduh video HD/SD, audio M4A/MP3, serta foto
                carousel dari Facebook, Instagram, TikTok (no-watermark), X,
                maupun tautan berkas media langsung.
              </p>

              <div className="flex flex-wrap gap-2">
                {["Facebook", "Instagram", "TikTok", "X / Twitter", "MP4 / MP3"].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-lg bg-card px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {chip}
                    </span>
                  )
                )}
              </div>

              <div className="pt-2">
                <Button
                  size="lg"
                  className="rounded-xl px-6"
                  render={<Link href="/downloader" />}
                  nativeButton={false}
                >
                  Buka Tool
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-border/70 pb-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    yotools.app/downloader
                  </span>
                  <Badge variant="secondary" className="rounded-md">
                    Serverless Ready
                  </Badge>
                </div>
                <div className="rounded-xl border border-border bg-background px-4 py-3 font-mono text-xs text-muted-foreground">
                  https://www.instagram.com/reel/...
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-secondary p-3">
                    <p className="text-xs font-medium text-foreground">Video MP4</p>
                    <p className="text-[11px] text-muted-foreground">HD / SD</p>
                  </div>
                  <div className="rounded-xl bg-secondary p-3">
                    <p className="text-xs font-medium text-foreground">Audio MP3</p>
                    <p className="text-[11px] text-muted-foreground">192 kbps</p>
                  </div>
                  <div className="rounded-xl bg-secondary p-3">
                    <p className="text-xs font-medium text-foreground">Foto JPG</p>
                    <p className="text-[11px] text-muted-foreground">Original</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2x2 Grid of Tools */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {UPCOMING_TOOLS.map((tool) => (
              <div
                key={tool.title}
                className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 transition-shadow hover:shadow-sm sm:p-7"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-brand-espresso">
                      <tool.icon className="size-5" />
                    </div>
                    <Badge
                      variant={tool.href ? "default" : "secondary"}
                      className="rounded-lg"
                    >
                      {tool.status}
                    </Badge>
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                      {tool.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {tool.description}
                    </p>
                  </div>
                </div>

                {tool.href ? (
                  <Link
                    href={tool.href}
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
                  >
                    Buka di Downloader
                    <ArrowRightIcon className="size-3.5" />
                  </Link>
                ) : (
                  <span className="text-xs font-medium text-muted-foreground">
                    Masuk dalam roadmap pengembangan berikutnya
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 4. Interactive Tool Categories (Pulma Our Services adaptation) */}
        <CategoryShowcase />

        {/* 5. Interactive How It Works (Pulma How We Work adaptation) */}
        <HowItWorksSection />

        {/* 6. FAQ Accordion + Banner */}
        <FaqSection />
        </div>

        {/* 7. Final CTA & Footer — pas 1 layar bersama SiteNavbar sehingga keempat sudut card terlihat */}
        <div className="w-full max-w-full px-3 pb-3 sm:px-5 sm:pb-5">
          <footer className="relative flex min-h-[540px] w-full max-w-full overflow-hidden rounded-[28px] border border-border/60 bg-[#fff4d6] dark:bg-[#1c1916] sm:rounded-[36px] lg:min-h-[calc(100svh-5.25rem)]">
            {/* Mountain landscape backdrop anchored at bottom */}
            <Image
              src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85"
              alt="Mountain landscape backdrop"
              fill
              className="object-cover object-bottom"
              sizes="100vw"
            />

            {/* Top cream sky fade into landscape */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#fff4d6] via-[#fff4d6]/85 via-55% to-black/45 dark:from-[#1c1916] dark:via-[#1c1916]/85 dark:to-black/65" />

            <div className="relative flex w-full max-w-full flex-1 flex-col justify-between px-6 pt-10 pb-6 sm:px-10 sm:pt-12 sm:pb-7 lg:px-12 lg:pt-14">
            {/* Centered brand, headline, and dual CTAs */}
            <div className="flex flex-col items-center gap-5 text-center">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <RadioIcon className="size-3.5" />
                </div>
                <span className="text-base font-medium tracking-tight text-foreground">
                  YoTools
                </span>
              </div>

              <h2 className="max-w-2xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[60px]">
                Mulai kerja lebih cepat
                <br />
                dengan{" "}
                <span className="font-serif italic font-medium text-brand-espresso">
                  kemudahan.
                </span>
              </h2>

              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Gunakan Media Downloader sekarang dan nantikan modul perkakas
                baru yang akan terus ditambahkan ke YoTools.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Button
                  size="lg"
                  className="rounded-xl px-6"
                  render={<Link href="/downloader" />}
                  nativeButton={false}
                >
                  Buka Downloader
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-xl border-border/80 bg-card px-6 hover:bg-card/90"
                  render={<Link href="/#tools" />}
                  nativeButton={false}
                >
                  Lihat Katalog
                </Button>
              </div>
            </div>

            {/* Centered 3-column link directory */}
            <div className="mx-auto mt-10 grid w-full max-w-xl grid-cols-3 gap-6 text-xs sm:mt-12 sm:gap-10 sm:text-sm">
              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Navigasi
                </span>
                <div className="flex flex-col gap-2 font-medium text-foreground">
                  <Link href="/" className="hover:underline">
                    Beranda
                  </Link>
                  <Link href="/#tools" className="hover:underline">
                    Katalog Tools
                  </Link>
                  <Link href="/#kategori" className="hover:underline">
                    Kapabilitas
                  </Link>
                  <Link href="/#faq" className="hover:underline">
                    FAQ
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Tools Aktif
                </span>
                <div className="flex flex-col gap-2 font-medium text-foreground">
                  <Link href="/downloader" className="hover:underline">
                    Media Downloader
                  </Link>
                  <Link href="/downloader" className="hover:underline">
                    Audio Extractor
                  </Link>
                  <span className="text-foreground/60">Image Optimizer</span>
                  <span className="text-foreground/60">PDF Toolkit</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Legal
                </span>
                <div className="flex flex-col gap-2 font-medium text-foreground">
                  <Link href="/#faq" className="hover:underline">
                    Ketentuan Pakai
                  </Link>
                  <Link href="/#faq" className="hover:underline">
                    Privasi Data
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom copyright bar over landscape */}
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
