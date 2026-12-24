import {
  Code2Icon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  type LucideIcon,
  PaletteIcon,
  QrCodeIcon,
} from "lucide-react";

export type ToolCategoryId =
  | "all"
  | "media"
  | "image"
  | "document"
  | "developer"
  | "link";

export type ToolStatus = "Aktif" | "Segera Hadir";

export interface ToolItem {
  id: string;
  title: string;
  categoryId: Exclude<ToolCategoryId, "all">;
  category: string;
  description: string;
  status: ToolStatus;
  runtime: "Edge & Browser" | "100% Browser";
  href?: string;
  tags: string[];
  icon: LucideIcon;
}

export const TOOL_CATEGORIES: Array<{ id: ToolCategoryId; label: string }> = [
  { id: "all", label: "Semua" },
  { id: "media", label: "Media & Video" },
  { id: "image", label: "Gambar & Desain" },
  { id: "document", label: "Dokumen & PDF" },
  { id: "developer", label: "Teks & Developer" },
  { id: "link", label: "Tautan & QR" },
];

export const TOOLS_CATALOG: ToolItem[] = [
  {
    id: "media-downloader",
    title: "Social Media Downloader",
    categoryId: "media",
    category: "Media & Video",
    description:
      "Ekstrak video MP4, audio MP3/M4A, dan foto dari tautan media sosial publik dalam satu tempat.",
    status: "Aktif",
    runtime: "Edge & Browser",
    href: "/downloader",
    tags: ["MP4", "MP3", "M4A", "Facebook", "Instagram", "TikTok", "X"],
    icon: DownloadIcon,
  },
  {
    id: "image-optimizer",
    title: "Image Optimizer",
    categoryId: "image",
    category: "Gambar & Desain",
    description:
      "Kompres ukuran berkas gambar serta konversi antar format JPG, PNG, dan WebP secara lokal.",
    status: "Aktif",
    runtime: "100% Browser",
    href: "/image-optimizer",
    tags: ["WebP", "PNG", "JPG", "Kompresi", "Resize"],
    icon: ImageIcon,
  },
  {
    id: "pdf-toolkit",
    title: "PDF Toolkit",
    categoryId: "document",
    category: "Dokumen & PDF",
    description:
      "Gabung, pisah, atur halaman, ekstrak teks, konversi PDF ke gambar/Markdown/HTML, tambah watermark, tanda tangan, isi form, dan kompres dokumen.",
    status: "Aktif",
    runtime: "100% Browser",
    href: "/pdf-toolkit",
    tags: [
      "Merge PDF",
      "Split PDF",
      "PDF to Image",
      "Organize",
      "Watermark",
      "Form",
      "Compress",
      "Dokumen",
    ],
    icon: FileTextIcon,
  },
  {
    id: "qr-link-studio",
    title: "QR & Link Studio",
    categoryId: "link",
    category: "Tautan & QR",
    description:
      "Buat QR code resolusi tinggi untuk tautan, Wi-Fi, atau kartu digital lengkap dengan parameter UTM.",
    status: "Aktif",
    runtime: "100% Browser",
    href: "/qr",
    tags: ["QR Code", "SVG", "PNG", "UTM Builder", "WhatsApp"],
    icon: QrCodeIcon,
  },
  {
    id: "text-json-formatter",
    title: "Text & JSON Formatter",
    categoryId: "developer",
    category: "Teks & Developer",
    description:
      "Rapikan struktur JSON, encode/decode Base64, dan bersihkan format teks mentah secara instan.",
    status: "Aktif",
    runtime: "100% Browser",
    href: "/json",
    tags: ["JSON", "Base64", "URL Encode", "Formatter"],
    icon: Code2Icon,
  },
  {
    id: "color-unit-converter",
    title: "Color & Unit Converter",
    categoryId: "image",
    category: "Gambar & Desain",
    description:
      "Konversi palet warna (HEX, RGB, OKLCH) serta satuan ukuran desain web dengan presisi.",
    status: "Aktif",
    runtime: "100% Browser",
    href: "/color-converter",
    tags: ["HEX", "RGB", "OKLCH", "REM", "PX"],
    icon: PaletteIcon,
  },
];
