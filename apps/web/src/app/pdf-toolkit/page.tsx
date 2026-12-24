import type { Metadata } from "next";
import { PdfToolkitWorkbench } from "@/features/pdf/components/pdf-toolkit-workbench";
import { ToolPageShell } from "@/shared/components/layout/tool-page-shell";

export const metadata: Metadata = {
  title: "PDF Toolkit",
  description:
    "Gabung, pisah, atur halaman, ekstrak teks, konversi PDF ke gambar/Markdown/HTML, watermark, tanda tangan, isi form, dan kompres PDF 100% lokal di browser.",
  alternates: {
    canonical: "/pdf-toolkit",
  },
  openGraph: {
    url: "/pdf-toolkit",
    title: "PDF Toolkit | YoTools",
    description:
      "Gabung, pisah, atur halaman, konversi PDF, watermark, tanda tangan, isi form, dan kompres PDF 100% lokal di browser.",
  },
  twitter: {
    title: "PDF Toolkit | YoTools",
    description:
      "Gabung, pisah, atur halaman, konversi PDF, watermark, tanda tangan, isi form, dan kompres PDF 100% lokal di browser.",
  },
};

export default function PdfToolkitPage() {
  return (
    <ToolPageShell
      path="/pdf-toolkit"
      badgeLabel="PDF Toolkit"
      titlePrefix="Kelola dokumen PDF"
      titleAccent="privat & tanpa batas."
      description="Gabung, pisah, atur halaman, ekstrak teks, konversi PDF ke gambar/Markdown/HTML, tambah watermark dan tanda tangan, isi form, serta kompres PDF langsung di browser tanpa unggah ke server."
      appName="YoTools PDF Toolkit"
      applicationCategory="BusinessApplication"
    >
      <PdfToolkitWorkbench />
    </ToolPageShell>
  );
}
