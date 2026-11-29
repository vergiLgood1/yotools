"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  Link2Icon,
  MusicIcon,
  SparklesIcon,
  VideoIcon,
  ZapIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CategoryTab {
  id: string;
  label: string;
  title: string;
  description: string;
  status: "Aktif" | "Segera Hadir";
  href?: string;
  deliverables: string[];
  highlightMetric: string;
}

const CATEGORY_TABS: CategoryTab[] = [
  {
    id: "media",
    label: "Media & Video",
    title: "Unduh Video Sosial Media Tanpa Ribet",
    description:
      "Ekstrak tautan video publik dari Facebook, Instagram Reels, TikTok (no-watermark), dan X/Twitter langsung ke perangkat Anda dalam resolusi terbaik.",
    status: "Aktif",
    href: "/downloader",
    deliverables: ["MP4 HD / SD", "No-Watermark TikTok", "Reels & Carousel", "Proxy Anti-Hotlink"],
    highlightMetric: "5+ Platform Didukung",
  },
  {
    id: "audio",
    label: "Audio & Musik",
    title: "Ekstrak Audio Murni & Konversi MP3",
    description:
      "Ambil trek audio M4A asli dari video atau konversi langsung menjadi berkas MP3 siap putar di pemutar musik maupun proyek editing Anda.",
    status: "Aktif",
    href: "/downloader",
    deliverables: ["M4A Original", "MP3 192 kbps", "TikTok Sound", "Tanpa Aplikasi Tambahan"],
    highlightMetric: "Ekstrak 1-Klik",
  },
  {
    id: "image",
    label: "Gambar & Foto",
    title: "Unduh Foto Resolusi Asli & Optimasi",
    description:
      "Simpan foto carousel Instagram, slideshow TikTok, atau thumbnail definisi tinggi. Dukungan kompresi dan konversi WebP/PNG akan segera menyusul.",
    status: "Aktif",
    href: "/downloader",
    deliverables: ["JPG Original", "Multi-Slide Carousel", "Cover Thumbnail", "Kompresor Gambar (Segera)"],
    highlightMetric: "Resolusi Penuh",
  },
  {
    id: "utilities",
    label: "Utilitas Web",
    title: "Perkakas Produktivitas Harian di Browser",
    description:
      "YoTools sedang memperluas modul untuk kebutuhan sehari-hari: generator QR code, pengolah dokumen PDF ringan, serta formatter teks & JSON.",
    status: "Segera Hadir",
    deliverables: ["QR Code Studio", "Merge & Compress PDF", "JSON & Text Tools", "100% Client-Side"],
    highlightMetric: "Dalam Pengembangan",
  },
];

export function CategoryShowcase() {
  const [activeId, setActiveId] = useState<string>(CATEGORY_TABS[0].id);
  const activeTab = CATEGORY_TABS.find((t) => t.id === activeId) ?? CATEGORY_TABS[0];

  return (
    <section
      id="kategori"
      className="rounded-[28px] bg-secondary p-6 sm:rounded-[40px] sm:p-10 lg:p-12"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-3">
          <span className="inline-flex w-fit items-center rounded-lg bg-card px-3 py-1 text-xs font-medium text-brand-espresso">
            Kapabilitas
          </span>
          <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
            Satu ekosistem untuk{" "}
            <span className="font-serif italic text-brand-espresso">
              beragam kebutuhan.
            </span>
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Setiap tool di YoTools dirancang ringan, bebas iklan mengganggu, dan
          langsung berjalan di browser tanpa instalasi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 rounded-2xl bg-card p-5 shadow-xs sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="flex flex-col gap-2">
            {CATEGORY_TABS.map((tab) => {
              const isActive = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/60 text-foreground hover:bg-secondary"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px]",
                      isActive
                        ? "bg-primary-foreground/15 text-primary-foreground"
                        : "bg-card text-muted-foreground"
                    )}
                  >
                    {tab.status}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-4 gap-2.5 border-t border-border/70 pt-5">
            {[
              { icon: VideoIcon, label: "Video" },
              { icon: MusicIcon, label: "Audio" },
              { icon: ImageIcon, label: "Foto" },
              { icon: FileTextIcon, label: "Docs" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-border/70 bg-background py-3 text-xs text-muted-foreground"
              >
                <item.icon className="size-4 text-foreground" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border/70 bg-background p-6 lg:col-span-7">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={activeTab.status === "Aktif" ? "default" : "secondary"}
                className="rounded-lg px-2.5 py-1 text-xs"
              >
                {activeTab.status}
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                {activeTab.highlightMetric}
              </span>
            </div>

            <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
              {activeTab.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {activeTab.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {activeTab.deliverables.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  <CheckCircle2Icon className="size-3.5 text-brand-espresso" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5">
            <span className="text-xs text-muted-foreground">
              Berjalan di arsitektur serverless &amp; aman dari SSRF.
            </span>
            {activeTab.href ? (
              <Button
                className="rounded-xl px-5"
                render={<Link href={activeTab.href} />}
                nativeButton={false}
              >
                Coba Sekarang
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            ) : (
              <Button variant="outline" className="rounded-xl px-5" disabled>
                Segera Hadir
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Pilih Tool.",
    description:
      "Buka tool yang Anda butuhkan dari beranda YoTools — mulai dari Media Downloader hingga utilitas berikutnya.",
    icon: SparklesIcon,
  },
  {
    step: "2",
    title: "Tempel Tautan.",
    description:
      "Salin URL video, reel, foto, atau unggah berkas yang ingin diproses tanpa perlu registrasi akun.",
    icon: Link2Icon,
  },
  {
    step: "3",
    title: "Ekstraksi Otomatis.",
    description:
      "Sistem kami memvalidasi URL secara aman dan menyiapkan pilihan format terbaik (MP4, MP3, M4A, JPG).",
    icon: ZapIcon,
  },
  {
    step: "4",
    title: "Unduh ke Perangkat.",
    description:
      "Klik unduh dan pantau progresnya secara real-time hingga file tersimpan rapi di perangkat Anda.",
    icon: DownloadIcon,
  },
];

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = PROCESS_STEPS[activeStep] ?? PROCESS_STEPS[0];

  return (
    <section id="cara-kerja" className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
          Cara Kerja
        </span>
        <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Dari tautan mentah ke file siap pakai dalam{" "}
          <span className="font-serif italic text-brand-espresso">hitungan detik.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-6">
          {PROCESS_STEPS.map((item, idx) => {
            const isActive = idx === activeStep;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "flex flex-col gap-1.5 rounded-2xl border p-5 text-left transition-all",
                  isActive
                    ? "border-foreground/20 bg-card shadow-sm"
                    : "border-border/70 bg-card/50 hover:bg-card"
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg text-xs font-medium",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {item.step}
                  </span>
                  <span className="text-lg font-medium tracking-[-0.02em] text-foreground">
                    {item.title}
                  </span>
                </div>
                <p className="pl-10 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <div className="flex flex-col justify-between gap-8 rounded-[28px] bg-secondary p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-card px-3 py-1 font-mono text-xs text-brand-espresso">
                Langkah 0{current.step} / 04
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                Alur Kerja YoTools
              </span>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-2xl bg-card p-8 text-center shadow-xs">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-yellow text-[#202020]">
                <current.icon className="size-7" />
              </div>
              <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                {current.title}
              </h3>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                {current.description}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {PROCESS_STEPS.map((item, idx) => {
                const isActive = idx === activeStep;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl py-3 transition-all",
                      isActive
                        ? "-translate-y-1 bg-card text-foreground shadow-sm"
                        : "bg-card/50 text-muted-foreground hover:bg-card/80"
                    )}
                  >
                    <item.icon className="size-4" />
                    <span className="text-[11px] font-medium">Step {item.step}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    q: "Apakah YoTools gratis digunakan tanpa login?",
    a: "Ya. Semua tool yang tersedia di YoTools dapat langsung digunakan secara gratis di browser tanpa perlu membuat akun atau login.",
  },
  {
    q: "Platform apa saja yang didukung Media Downloader saat ini?",
    a: "Saat ini mendukung tautan publik Facebook (termasuk /share/v/ dan /reel/), Instagram (Post, Reel, Carousel), TikTok (video no-watermark & slideshow), X/Twitter, serta tautan berkas media langsung.",
  },
  {
    q: "Apakah YoTools menyimpan video atau file yang saya unduh?",
    a: "Tidak. Media diproses secara streaming langsung dari CDN sumber ke perangkat Anda dan riwayat unduhan hanya disimpan secara lokal di browser Anda (localStorage).",
  },
  {
    q: "Tool apa lagi yang akan hadir di YoTools?",
    a: "YoTools dirancang sebagai hub utilitas web yang terus berkembang — berikutnya kami menyiapkan Image Optimizer, PDF & Document Utility, serta QR & Link Studio.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-brand-espresso">
          FAQ
        </span>
        <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Pertanyaan yang sering{" "}
          <span className="font-serif italic text-brand-espresso">ditanyakan.</span>
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl border border-border bg-card transition-shadow hover:shadow-xs"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="text-base font-medium tracking-[-0.01em] text-foreground">
                  {item.q}
                </span>
                <ChevronDownIcon
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
              {isOpen && (
                <div className="border-t border-border/60 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-secondary p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-base font-medium text-foreground">
            Siap mencoba tool pertama kami?
          </p>
          <p className="text-sm text-muted-foreground">
            Langsung tempel tautan media publik Anda di Media Downloader.
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-xl border-border bg-card px-5 hover:bg-card/80"
          render={<Link href="/downloader" />}
          nativeButton={false}
        >
          Buka Downloader
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </section>
  );
}
