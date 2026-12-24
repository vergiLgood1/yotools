import type { Metadata } from "next";
import { ColorUnitWorkbench } from "@/features/color-converter/components/color-unit-workbench";
import { ToolPageShell } from "@/shared/components/layout/tool-page-shell";

export const metadata: Metadata = {
  title: "Color & Unit Converter",
  description:
    "Konversi palet warna HEX, RGB, HSL, OKLCH, cek kontras WCAG 2.2 AA/AAA, serta konversi satuan CSS PX, REM, EM, PT, dan VW/VH.",
  alternates: {
    canonical: "/color-converter",
  },
  openGraph: {
    url: "/color-converter",
    title: "Color & Unit Converter | YoTools",
    description:
      "Konversi palet warna HEX, RGB, HSL, OKLCH, cek kontras WCAG 2.2 AA/AAA, serta konversi satuan CSS PX, REM, EM, PT, dan VW/VH.",
  },
  twitter: {
    title: "Color & Unit Converter | YoTools",
    description:
      "Konversi palet warna HEX, RGB, HSL, OKLCH, cek kontras WCAG 2.2 AA/AAA, serta konversi satuan CSS PX, REM, EM, PT, dan VW/VH.",
  },
};

export default function ColorConverterPage() {
  return (
    <ToolPageShell
      path="/color-converter"
      badgeLabel="Color & Unit Converter"
      titlePrefix="Konversi warna & satuan"
      titleAccent="presisi & cepat."
      description="Ubah format warna HEX, RGB, HSL, hingga OKLCH, uji rasio kontras WCAG 2.2, serta hitung konversi PX, REM, dan VW langsung di browser."
      appName="YoTools Color & Unit Converter"
      applicationCategory="DesignApplication"
    >
      <ColorUnitWorkbench />
    </ToolPageShell>
  );
}
