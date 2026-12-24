import {
  Code2Icon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  type LucideIcon,
  UploadIcon,
  VideoIcon,
  ZapIcon,
} from "lucide-react";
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

export interface CategoryTab {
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

export const CATEGORY_TABS: CategoryTab[] = [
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
      "Perkakas lokal untuk memperkecil ukuran gambar, mengubah dimensi, mengonversi WebP/JPG/PNG, serta memeriksa warna HEX/OKLCH dan kontras WCAG.",
    status: "Tersedia",
    href: "/image-optimizer",
    ctaLabel: "Buka Image Optimizer",
    capabilities: [
      "Kompresi WebP, PNG, JPG",
      "Konverter HEX, RGB, OKLCH",
      "Cek Kontras WCAG & REM",
      "100% Lokal di Browser",
    ],
    runtimeNote: "2 tool aktif · 100% Browser",
    image: "/images/bloomhaze.webp",
    icon: ImageIcon,
  },
  {
    id: "document",
    label: "Dokumen & PDF",
    shortLabel: "Dokumen",
    title: "Pengolah Dokumen Ringan & Privat",
    description:
      "Kelola berkas PDF dengan cepat tanpa unggah ke server — gabung, pisah, atur halaman, ekstrak teks, konversi, watermark, tanda tangan, isi form, dan kompres dokumen.",
    status: "Tersedia",
    href: "/pdf-toolkit",
    ctaLabel: "Buka PDF Toolkit",
    capabilities: [
      "Gabung & Pisah Halaman PDF",
      "Atur Halaman, Watermark, Tanda Tangan",
      "PDF ↔ Gambar, Teks, Markdown & HTML",
      "Isi Form & Kompres PDF",
      "Privasi Terjaga 100%",
    ],
    runtimeNote: "1 tool aktif · 100% Browser",
    image: "/images/bloomhaze2.webp",
    icon: FileTextIcon,
  },
  {
    id: "developer",
    label: "Teks & Developer",
    shortLabel: "Teks",
    title: "Utilitas Teks, Kode, & Tautan",
    description:
      "Kumpulan utilitas cepat untuk produktivitas & developer: validasi JSON, generator QR code PNG/SVG (URL, Wi-Fi, WhatsApp), Base64, dan pembersih teks.",
    status: "Tersedia",
    href: "/json",
    ctaLabel: "Buka JSON & Teks Studio",
    capabilities: [
      "JSON Formatter & Validator",
      "QR Code URL, Wi-Fi & WA",
      "Base64 & URL Encoder",
      "Konversi Case & Teks",
    ],
    runtimeNote: "2 tool aktif · 100% Browser",
    image: "/images/bloomhaze3.webp",
    icon: Code2Icon,
  },
];

export const PROCESS_STEPS = [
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

export const TECH_STACK_ITEMS: Array<{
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

export const TESTIMONIALS = [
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

export const FAQ_ITEMS = [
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
