import type { Metadata } from "next";
import { QrStudioWorkbench } from "@/features/qr/components/qr-studio-workbench";
import { ToolPageShell } from "@/shared/components/layout/tool-page-shell";

export const metadata: Metadata = {
  title: "QR & Link Studio",
  description:
    "Buat QR code PNG & SVG resolusi tinggi untuk tautan UTM, Wi-Fi, dan WhatsApp link otomatis 100% di browser.",
  alternates: {
    canonical: "/qr",
  },
  openGraph: {
    url: "/qr",
    title: "QR & Link Studio | YoTools",
    description:
      "Buat QR code PNG & SVG resolusi tinggi untuk tautan UTM, Wi-Fi, dan WhatsApp link otomatis 100% di browser.",
  },
  twitter: {
    title: "QR & Link Studio | YoTools",
    description:
      "Buat QR code PNG & SVG resolusi tinggi untuk tautan UTM, Wi-Fi, dan WhatsApp link otomatis 100% di browser.",
  },
};

export default function QrPage() {
  return (
    <ToolPageShell
      path="/qr"
      badgeLabel="QR & Link Studio"
      titlePrefix="Buat QR Code & Tautan"
      titleAccent="instan & privat."
      description="Hasilkan QR code SVG dan PNG untuk tautan berparameter UTM, akses Wi-Fi, hingga link WhatsApp dengan pesan otomatis langsung di browser."
      appName="YoTools QR & Link Studio"
    >
      <QrStudioWorkbench />
    </ToolPageShell>
  );
}
