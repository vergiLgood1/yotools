import type { Metadata } from "next";
import { PdfToolkitWorkbench } from "@/components/pdf-toolkit-workbench";
import { ToolPageShell } from "@/components/tool-page-shell";

export const metadata: Metadata = {
  title: "PDF Toolkit",
  description:
    "Gabungkan beberapa PDF, pisahkan halaman tertentu, konversi gambar JPG/PNG ke PDF maupun PDF ke PNG/JPG, dan optimasi PDF 100% lokal di browser.",
  alternates: {
    canonical: "/pdf-toolkit",
  },
  openGraph: {
    url: "/pdf-toolkit",
    title: "PDF Toolkit | YoTools",
    description:
      "Gabungkan beberapa PDF, pisahkan halaman tertentu, konversi gambar JPG/PNG ke PDF, dan optimasi PDF 100% lokal di browser.",
  },
  twitter: {
    title: "PDF Toolkit | YoTools",
    description:
      "Gabungkan beberapa PDF, pisahkan halaman tertentu, konversi gambar JPG/PNG ke PDF, dan optimasi PDF 100% lokal di browser.",
  },
};

export default function PdfToolkitPage() {
  return (
    <ToolPageShell
      path="/pdf-toolkit"
      badgeLabel="PDF Toolkit"
      titlePrefix="Kelola dokumen PDF"
      titleAccent="privat & tanpa batas."
      description="Gabung beberapa PDF, ekstrak halaman tertentu, ubah gambar menjadi PDF atau PDF menjadi gambar PNG/JPG, dan bersihkan metadata dokumen langsung di browser tanpa unggah ke server."
      appName="YoTools PDF Toolkit"
      applicationCategory="BusinessApplication"
    >
      <PdfToolkitWorkbench />
    </ToolPageShell>
  );
}
