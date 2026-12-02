"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  Code2Icon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  SparklesIcon,
  UploadIcon,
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
  status: "Tersedia" | "Segera Hadir";
  href: string;
  ctaLabel: string;
  capabilities: string[];
  runtimeNote: string;
}

const CATEGORY_TABS: CategoryTab[] = [
  {
    id: "media",
    label: "Media & Video",
    title: "Ekstraksi & Konversi Media Web",
    description:
      "Kategori untuk mengambil dan mengonversi aset media publik — mulai dari video berbagai resolusi, trek audio MP3/M4A, hingga foto carousel.",
    status: "Tersedia",
    href: "/downloader",
    ctaLabel: "Buka Media Downloader",
    capabilities: [
      "Video MP4 HD / SD",
      "Ekstrak Audio MP3 / M4A",
      "Foto & Carousel",
      "Streaming Proxy Aman",
    ],
    runtimeNote: "1 tool aktif · Edge Streaming",
  },
  {
    id: "image",
    label: "Gambar & Desain",
    title: "Optimasi & Konversi Aset Visual",
    description:
      "Kategori perkakas untuk memperkecil ukuran gambar, mengubah dimensi, dan mengonversi format modern seperti WebP, PNG, serta JPG.",
    status: "Segera Hadir",
    href: "/#tools",
    ctaLabel: "Lihat di Katalog",
    capabilities: [
      "Kompresi Lossless / Lossy",
      "Konversi WebP, PNG, JPG",
      "Ubah Ukuran Massal",
      "Tanpa Upload ke Server",
    ],
    runtimeNote: "Pemrosesan lokal di browser",
  },
  {
    id: "document",
    label: "Dokumen & PDF",
    title: "Pengolah Dokumen Ringan & Privat",
    description:
      "Kelola berkas PDF dan dokumen kerja sehari-hari dengan cepat — gabungkan halaman, pisahkan dokumen, atau perkecil ukuran file untuk dikirim.",
    status: "Segera Hadir",
    href: "/#tools",
    ctaLabel: "Lihat di Katalog",
    capabilities: [
      "Gabung & Pisah PDF",
      "Kompres Ukuran Dokumen",
      "Ekstrak Halaman Tertentu",
      "Privasi Terjaga",
    ],
    runtimeNote: "Pemrosesan lokal di browser",
  },
  {
    id: "developer",
    label: "Teks & Developer",
    title: "Utilitas Teks, Kode, & Tautan",
    description:
      "Kumpulan utilitas cepat untuk kebutuhan teknis maupun produktivitas: validasi JSON, generator QR code, konverter warna, dan pembersih teks.",
    status: "Segera Hadir",
    href: "/#tools",
    ctaLabel: "Lihat di Katalog",
    capabilities: [
      "JSON & Code Formatter",
      "QR Code Generator",
      "Base64 & URL Encoder",
      "Konverter Warna & Unit",
    ],
    runtimeNote: "Instan · Zero-latency",
  },
];

export function CategoryShowcase() {
  const [activeId, setActiveId] = useState<string>(CATEGORY_TABS[0].id);
  const activeTab =
    CATEGORY_TABS.find((t) => t.id === activeId) ?? CATEGORY_TABS[0];

  return (
    <section
      id="kategori"
      className="w-full max-w-full rounded-[28px] bg-secondary px-4 py-8 sm:rounded-[40px] sm:px-6 sm:py-12 lg:py-14"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-3">
          <span className="inline-flex w-fit items-center rounded-lg bg-card px-3 py-1 text-xs font-medium text-brand-espresso">
            Kategori Utilitas
          </span>
          <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
            Empat pilar{" "}
            <span className="font-serif italic text-brand-espresso">
              kebutuhan digital.
            </span>
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Setiap kategori menghimpun utilitas spesifik yang dirancang fokus pada
          satu tugas agar tetap cepat dan mudah dipahami.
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
              { icon: VideoIcon, label: "Media" },
              { icon: ImageIcon, label: "Gambar" },
              { icon: FileTextIcon, label: "Dokumen" },
              { icon: Code2Icon, label: "Teks" },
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
                variant={activeTab.status === "Tersedia" ? "default" : "secondary"}
                className="rounded-lg px-2.5 py-1 text-xs"
              >
                {activeTab.status}
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                {activeTab.runtimeNote}
              </span>
            </div>

            <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
              {activeTab.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {activeTab.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {activeTab.capabilities.map((item) => (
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
              Terintegrasi dalam satu antarmuka YoTools yang konsisten.
            </span>
            <Button
              variant={activeTab.status === "Tersedia" ? "default" : "outline"}
              className="rounded-xl px-5"
              render={<Link href={activeTab.href} />}
              nativeButton={false}
            >
              {activeTab.ctaLabel}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Pilih Utilitas.",
    description:
      "Buka direktori YoTools dan pilih perkakas yang sesuai dengan tugas Anda — media, gambar, dokumen, atau teks.",
    icon: LayersIcon,
  },
  {
    step: "2",
    title: "Masukkan Input.",
    description:
      "Unggah berkas dari perangkat, tempel teks/kode, atau masukkan tautan yang ingin diproses.",
    icon: UploadIcon,
  },
  {
    step: "3",
    title: "Proses Instan.",
    description:
      "Utilitas memproses data secara langsung di browser atau edge server dengan validasi keamanan ketat.",
    icon: ZapIcon,
  },
  {
    step: "4",
    title: "Ambil Hasilnya.",
    description:
      "Unduh berkas hasil atau salin keluaran yang sudah rapi tanpa watermark dan tanpa perlu akun.",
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
          Alur seragam untuk semua{" "}
          <span className="font-serif italic text-brand-espresso">
            kebutuhan Anda.
          </span>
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
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <SparklesIcon className="size-3.5" />
                Pola Kerja YoTools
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
    q: "Apa itu YoTools?",
    a: "YoTools adalah kumpulan utilitas web serbaguna (all-in-one web utilities) yang dirancang ringan, bebas iklan mengganggu, dan langsung berjalan di browser tanpa perlu instalasi aplikasi.",
  },
  {
    q: "Apakah perlu membuat akun untuk menggunakan tools di YoTools?",
    a: "Tidak. Seluruh utilitas yang tersedia dapat langsung dipakai secara gratis tanpa registrasi, login, maupun batasan kuota harian.",
  },
  {
    q: "Bagaimana privasi berkas dan data saya dijaga?",
    a: "Sebagian besar tool dirancang berjalan langsung di browser Anda, sementara utilitas berbasis server memproses permintaan secara streaming tanpa menyimpan file pengguna secara permanen.",
  },
  {
    q: "Tool apa yang sudah aktif dan apa yang sedang disiapkan?",
    a: "Saat ini Social Media Downloader sudah aktif untuk mengekstrak video, audio, dan foto publik. Berikutnya kami sedang menyiapkan Image Optimizer, PDF Toolkit, QR & Link Studio, serta Text & JSON Formatter.",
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
            Ingin langsung mencoba salah satu utilitas?
          </p>
          <p className="text-sm text-muted-foreground">
            Lihat daftar lengkap perkakas yang tersedia di direktori YoTools.
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-xl border-border bg-card px-5 hover:bg-card/80"
          render={<Link href="/#tools" />}
          nativeButton={false}
        >
          Lihat Katalog
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </section>
  );
}
