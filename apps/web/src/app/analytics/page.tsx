import type { Metadata } from "next";
import { AnalyticsShowcase } from "@/features/analytics/components/analytics-showcase";
import { ToolPageShell } from "@/shared/components/layout/tool-page-shell";

export const metadata: Metadata = {
  title: "Analytics Showcase",
  description:
    "Pantau statistik pemakaian tool YoTools, peringkat top tools, total ukuran berkas yang dihemat, dan kesiapan katalog secara otomatis.",
  alternates: {
    canonical: "/analytics",
  },
  openGraph: {
    url: "/analytics",
    title: "Analytics Showcase | YoTools",
    description:
      "Pantau statistik pemakaian tool YoTools, peringkat top tools, total ukuran berkas yang dihemat, dan kesiapan katalog secara otomatis.",
  },
  twitter: {
    title: "Analytics Showcase | YoTools",
    description:
      "Pantau statistik pemakaian tool YoTools, peringkat top tools, total ukuran berkas yang dihemat, dan kesiapan katalog secara otomatis.",
  },
};

export default function AnalyticsPage() {
  return (
    <ToolPageShell
      path="/analytics"
      badgeLabel="Analytics Showcase"
      titlePrefix="Statistik pemakaian &"
      titleAccent="performa katalog."
      description="Menghitung otomatis berapa kali setiap tool dipakai, peringkat top tools, penghematan ukuran berkas, dan distribusi ekosistem YoTools secara privat di browser."
      appName="YoTools Analytics Showcase"
    >
      <AnalyticsShowcase />
    </ToolPageShell>
  );
}
