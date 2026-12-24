import type { Metadata } from "next";
import { ImageOptimizerWorkbench } from "@/features/image-optimizer/components/image-optimizer-workbench";
import { ToolPageShell } from "@/shared/components/layout/tool-page-shell";

export const metadata: Metadata = {
  title: "Image Optimizer",
  description:
    "Kompres dan konversi gambar JPG, PNG, WebP, serta resize dimensi 100% lokal di browser tanpa upload ke server.",
  alternates: {
    canonical: "/image-optimizer",
  },
  openGraph: {
    url: "/image-optimizer",
    title: "Image Optimizer | YoTools",
    description:
      "Kompres dan konversi gambar JPG, PNG, WebP, serta resize dimensi 100% lokal di browser tanpa upload ke server.",
  },
  twitter: {
    title: "Image Optimizer | YoTools",
    description:
      "Kompres dan konversi gambar JPG, PNG, WebP, serta resize dimensi 100% lokal di browser tanpa upload ke server.",
  },
};

export default function ImageOptimizerPage() {
  return (
    <ToolPageShell
      path="/image-optimizer"
      badgeLabel="Image Optimizer"
      titlePrefix="Kompres & konversi gambar"
      titleAccent="langsung di browser."
      description="Perkecil ukuran berkas foto ke WebP, JPG, atau PNG dengan pengaturan kualitas dan dimensi maksimal tanpa mengirim gambar ke server."
      appName="YoTools Image Optimizer"
      applicationCategory="MultimediaApplication"
    >
      <ImageOptimizerWorkbench />
    </ToolPageShell>
  );
}
