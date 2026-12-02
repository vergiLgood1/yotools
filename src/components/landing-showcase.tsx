"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Marquee, MarqueeContent, MarqueeItem } from "@/components/ui/marquee";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  Code2Icon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  SparklesIcon,
  StarIcon,
  UploadIcon,
  VideoIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  siBun,
  siNextdotjs,
  siReact,
  siShadcnui,
  siTailwindcss,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";

interface CategoryTab {
  id: string;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  status: "Tersedia" | "Segera Hadir";
  href: string;
  ctaLabel: string;
  capabilities: string[];
  runtimeNote: string;
  image: string;
  icon: LucideIcon;
}

const CATEGORY_TABS: CategoryTab[] = [
  {
    id: "media",
    label: "Media & Video",
    shortLabel: "Media",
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
    image: "/images/flower.webp",
    icon: VideoIcon,
  },
  {
    id: "image",
    label: "Gambar & Desain",
    shortLabel: "Gambar",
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
    image: "/images/bloomhaze.webp",
    icon: ImageIcon,
  },
  {
    id: "document",
    label: "Dokumen & PDF",
    shortLabel: "Dokumen",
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
    image: "/images/bloomhaze2.webp",
    icon: FileTextIcon,
  },
  {
    id: "developer",
    label: "Teks & Developer",
    shortLabel: "Teks",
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
    image: "/images/bloomhaze3.webp",
    icon: Code2Icon,
  },
];

export function CategoryShowcase() {
  const [activeTab, setActiveTab] = useState<string>(CATEGORY_TABS[0].id);

  return (
    <section
      id="kategori"
      className="w-full max-w-full rounded-[28px] bg-secondary px-4 py-8 sm:rounded-[40px] sm:px-6 sm:py-12 lg:py-14"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <Badge
              variant="outline"
              className="w-fit bg-card text-brand-espresso"
            >
              Kategori Utilitas
            </Badge>
            <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
              Empat pilar{" "}
              <span className="font-serif italic text-brand-espresso">
                kebutuhan digital.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Setiap kategori menghimpun utilitas spesifik yang dirancang fokus
            pada satu tugas agar tetap cepat dan mudah dipahami.
          </p>
        </div>

        <Card className="rounded-2xl border-0 shadow-xs">
          <CardContent className="p-5 sm:p-8">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              orientation="vertical"
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Kolom kiri: CATEGORY_TABS */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-3">
                <TabsList className="flex h-auto w-full flex-col gap-2 bg-transparent p-0">
                  {CATEGORY_TABS.map((tab) => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="group flex w-full items-center justify-between rounded-xl border border-border/70 bg-muted/60 px-4 py-3 text-left text-sm font-medium text-foreground/85 transition-all duration-200 hover:bg-muted hover:text-foreground dark:border-border/80 dark:bg-muted/35 dark:hover:bg-muted/60 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground"
                    >
                      <span className="truncate">{tab.label}</span>
                      <Badge
                        variant={tab.status === "Tersedia" ? "secondary" : "outline"}
                        className={cn(
                          "pointer-events-none shrink-0 transition-colors duration-200",
                          tab.status === "Tersedia"
                            ? "border-transparent bg-background/80 text-foreground dark:bg-background/20 dark:text-foreground group-data-active:bg-primary-foreground/15 group-data-active:text-primary-foreground"
                            : "border-border bg-transparent text-muted-foreground group-data-active:border-primary-foreground/35 group-data-active:bg-primary-foreground/10 group-data-active:text-primary-foreground"
                        )}
                      >
                        {tab.status}
                      </Badge>
                    </TabsTrigger>
                  ))}
                </TabsList>

                <div className="flex flex-col gap-3">
                  <Separator />
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORY_TABS.map((item) => (
                      <Card
                        key={item.id}
                        className={cn(
                          "rounded-xl bg-background shadow-none transition-all duration-200",
                          activeTab === item.id && "border-primary/35 bg-muted/40"
                        )}
                      >
                        <CardContent className="flex flex-col items-center gap-1 p-3 text-center">
                          <item.icon
                            className={cn(
                              "size-4 transition-colors duration-200",
                              activeTab === item.id
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>

              {/* Kolom kanan: Panel konten tab + Foto per tab */}
              <div className="lg:col-span-9">
                {CATEGORY_TABS.map((tab) => (
                  <TabsContent key={tab.id} value={tab.id} className="h-full">
                    <Card className="flex h-full flex-col justify-between rounded-2xl bg-background shadow-none animate-in fade-in-0 slide-in-from-bottom-2 duration-300 ease-out">
                      <CardHeader className="gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge
                            variant={
                              tab.status === "Tersedia" ? "default" : "secondary"
                            }
                          >
                            {tab.status}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {tab.runtimeNote}
                          </span>
                        </div>
                        <CardTitle className="text-2xl font-medium tracking-[-0.02em]">
                          {tab.title}
                        </CardTitle>
                        <CardDescription className="text-sm leading-relaxed">
                          {tab.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex flex-col gap-5">
                        <div className="flex flex-wrap gap-2">
                          {tab.capabilities.map((item) => (
                            <Badge
                              key={item}
                              variant="outline"
                              className="bg-card px-3 py-1.5 font-medium"
                            >
                              <CheckCircle2Icon data-icon="inline-start" />
                              {item}
                            </Badge>
                          ))}
                        </div>

                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border/70">
                          <Image
                            src={tab.image}
                            alt={tab.title}
                            fill
                            className="object-cover object-center transition-transform duration-500 ease-out"
                            sizes="(max-width: 1024px) 100vw, 720px"
                          />
                        </div>
                      </CardContent>

                      <CardFooter className="flex-wrap justify-between gap-3 border-t border-border/70 pt-5">
                        <span className="text-xs text-muted-foreground">
                          Terintegrasi dalam satu antarmuka YoTools yang konsisten.
                        </span>
                        <Button
                          variant={tab.status === "Tersedia" ? "default" : "outline"}
                          className="rounded-xl px-5"
                          render={<Link href={tab.href} />}
                          nativeButton={false}
                        >
                          {tab.ctaLabel}
                          <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                      </CardFooter>
                    </Card>
                  </TabsContent>
                ))}
              </div>
            </Tabs>
          </CardContent>
        </Card>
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
        <Badge variant="secondary" className="text-brand-espresso">
          Cara Kerja
        </Badge>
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
              <Button
                key={item.step}
                type="button"
                variant="outline"
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "flex h-auto w-full flex-col items-start gap-1.5 rounded-2xl p-5 text-left whitespace-normal transition-all duration-200",
                  isActive
                    ? "border-foreground/25 bg-card shadow-sm"
                    : "border-border/70 bg-card/50 hover:bg-card"
                )}
              >
                <div className="flex items-center gap-3">
                  <Badge variant={isActive ? "default" : "secondary"}>
                    {item.step}
                  </Badge>
                  <span className="text-lg font-medium tracking-[-0.02em] text-foreground">
                    {item.title}
                  </span>
                </div>
                <p className="pl-9 text-sm leading-relaxed font-normal text-muted-foreground">
                  {item.description}
                </p>
              </Button>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <Card className="rounded-[28px] border-0 bg-secondary shadow-none">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <Badge
                variant="outline"
                className="bg-card font-mono text-brand-espresso"
              >
                Langkah 0{current.step} / 04
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <SparklesIcon className="size-3.5" />
                Pola Kerja YoTools
              </span>
            </CardHeader>

            <CardContent className="flex flex-col gap-6">
              <Card
                key={current.step}
                className="rounded-2xl shadow-xs animate-in fade-in-0 slide-in-from-bottom-1.5 duration-250 ease-out"
              >
                <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-yellow text-[#202020]">
                    <current.icon className="size-7" />
                  </div>
                  <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                    {current.title}
                  </h3>
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {current.description}
                  </p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-4 gap-2.5">
                {PROCESS_STEPS.map((item, idx) => {
                  const isActive = idx === activeStep;
                  return (
                    <Button
                      key={item.step}
                      type="button"
                      variant={isActive ? "secondary" : "ghost"}
                      onClick={() => setActiveStep(idx)}
                      className={cn(
                        "flex h-auto flex-col gap-1.5 rounded-xl py-3 transition-all duration-200",
                        isActive
                          ? "-translate-y-1 bg-card text-foreground shadow-sm"
                          : "bg-card/50 text-muted-foreground hover:bg-card/80"
                      )}
                    >
                      <item.icon />
                      <span className="text-[11px] font-medium">
                        Step {item.step}
                      </span>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

const TECH_STACK_ITEMS: Array<{
  name: string;
  wordmarkClassName?: string;
  icon: SimpleIcon;
}> = [
    { name: "Next.js", icon: siNextdotjs },
    { name: "React", icon: siReact },
    { name: "TypeScript", icon: siTypescript },
    { name: "Bun", icon: siBun },
    {
      name: "Tailwind CSS",
      wordmarkClassName: "italic tracking-tight",
      icon: siTailwindcss,
    },
    { name: "shadcn/ui", icon: siShadcnui },
    { name: "Vercel", icon: siVercel },
];

export function TechStackMarquee() {
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        Dibangun dengan tech stack modern
      </span>

      <Marquee autoFill speed={38} spacing="16px" className="py-1">
        <MarqueeContent>
          {TECH_STACK_ITEMS.map((tech) => (
            <MarqueeItem key={tech.name} className="w-auto">
              <div className="flex h-24 w-56 items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card/85 px-6 text-muted-foreground transition-colors duration-200 hover:border-border hover:text-foreground dark:bg-card/60 sm:h-28 sm:w-64">
                <svg
                  role="img"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-6 shrink-0 fill-current"
                >
                  <path d={tech.icon.path} />
                </svg>
                <span
                  className={cn(
                    "truncate text-lg font-semibold tracking-[-0.02em]",
                    tech.wordmarkClassName
                  )}
                >
                  {tech.name}
                </span>
              </div>
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </div>
  );
}

const TESTIMONIALS = [
  {
    name: "Raka Pratama",
    role: "Content Creator",
    initials: "RP",
    quote:
      "Antarmukanya bersih banget tanpa pop-up iklan. Tinggal tempel link, pilih format, langsung beres dalam beberapa detik.",
  },
  {
    name: "Nadia Kusuma",
    role: "UI/UX Designer",
    initials: "NK",
    quote:
      "Suka dengan konsep satu ruang kerja untuk banyak utilitas. Desainnya hangat, rapi, dan nyaman dipakai setiap hari.",
  },
  {
    name: "Dimas Wijaya",
    role: "Frontend Developer",
    initials: "DW",
    quote:
      "Cepat dan tidak perlu login sama sekali. Sangat membantu saat butuh mengolah aset media atau utilitas web dengan cepat.",
  },
  {
    name: "Sinta Maharani",
    role: "Social Media Specialist",
    initials: "SM",
    quote:
      "Ekstraksi video dan audio langsung dari browser tanpa watermark bikin alur kerja tim konten kami jauh lebih efisien.",
  },
  {
    name: "Bagas Aditya",
    role: "Mahasiswa & Freelancer",
    initials: "BA",
    quote:
      "Ringan di HP maupun laptop. Tidak sabar menunggu modul Image Optimizer dan PDF Toolkit rilis di direktori YoTools.",
  },
];

export function TestimonialsMarqueeSection() {
  return (
    <section id="testimoni" className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="text-brand-espresso">
          Testimoni
        </Badge>
        <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Dipercaya kreator, desainer, hingga{" "}
          <span className="font-serif italic text-brand-espresso">
            developer.
          </span>
        </h2>
      </div>

      <Marquee autoFill speed={35} spacing="16px" className="py-4">
        <MarqueeContent className="items-stretch py-2">
          {TESTIMONIALS.map((item) => (
            <MarqueeItem
              key={item.name}
              className="flex h-auto w-80 shrink-0 whitespace-normal sm:w-96"
            >
              <div className="flex w-full flex-col justify-between gap-3 rounded-3xl bg-secondary p-3 transition-colors duration-200 hover:bg-secondary/90">
                <div className="flex items-center gap-1 px-2 pt-1 text-brand-espresso">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarIcon key={idx} className="size-3.5 fill-current" />
                  ))}
                </div>

                <Card className="flex flex-1 flex-col justify-between rounded-2xl border-0 shadow-xs">
                  <CardContent className="p-5">
                    <p className="text-sm leading-relaxed text-foreground">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </CardContent>
                  <CardFooter className="gap-3 border-t border-border/60 px-5 py-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-brand-espresso">
                      {item.initials}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {item.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.role}
                      </span>
                    </div>
                  </CardFooter>
                </Card>
              </div>
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    id: "faq-1",
    q: "Apa itu YoTools?",
    a: "YoTools adalah kumpulan utilitas web serbaguna (all-in-one web utilities) yang dirancang ringan, bebas iklan mengganggu, dan langsung berjalan di browser tanpa perlu instalasi aplikasi.",
  },
  {
    id: "faq-2",
    q: "Apakah perlu membuat akun untuk menggunakan tools di YoTools?",
    a: "Tidak. Seluruh utilitas yang tersedia dapat langsung dipakai secara gratis tanpa registrasi, login, maupun batasan kuota harian.",
  },
  {
    id: "faq-3",
    q: "Bagaimana privasi berkas dan data saya dijaga?",
    a: "Sebagian besar tool dirancang berjalan langsung di browser Anda, sementara utilitas berbasis server memproses permintaan secara streaming tanpa menyimpan file pengguna secara permanen.",
  },
  {
    id: "faq-4",
    q: "Tool apa yang sudah aktif dan apa yang sedang disiapkan?",
    a: "Saat ini Social Media Downloader sudah aktif untuk mengekstrak video, audio, dan foto publik. Berikutnya kami sedang menyiapkan Image Optimizer, PDF Toolkit, QR & Link Studio, serta Text & JSON Formatter.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="text-brand-espresso">
          FAQ
        </Badge>
        <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Pertanyaan yang sering{" "}
          <span className="font-serif italic text-brand-espresso">
            ditanyakan.
          </span>
        </h2>
      </div>

      <Accordion defaultValue={["faq-1"]} className="flex flex-col gap-3">
        {FAQ_ITEMS.map((item) => (
          <AccordionItem
            key={item.id}
            value={item.id}
            className="rounded-2xl border border-border/80 bg-card px-5 transition-colors duration-200 not-last:border-b hover:border-border"
          >
            <AccordionTrigger className="py-4 text-base font-medium tracking-[-0.01em] hover:no-underline">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Card className="rounded-2xl border-0 bg-secondary shadow-none">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <p className="text-base font-medium text-foreground">
              Ingin langsung mencoba salah satu utilitas?
            </p>
            <p className="text-sm text-muted-foreground">
              Lihat daftar lengkap perkakas yang tersedia di direktori YoTools.
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-xl bg-card px-5 hover:bg-card/80"
            render={<Link href="/#tools" />}
            nativeButton={false}
          >
            Lihat Katalog
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}