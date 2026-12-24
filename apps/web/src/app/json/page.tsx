import type { Metadata } from "next";
import { TextJsonWorkbench } from "@/features/json/components/text-json-workbench";
import { ToolPageShell } from "@/shared/components/layout/tool-page-shell";

export const metadata: Metadata = {
  title: "Text & JSON Formatter",
  description:
    "Rapikan dan validasi JSON, encode/decode Base64 & URL, serta ubah format teks (camelCase, snake_case, spasi) 100% di browser.",
  alternates: {
    canonical: "/json",
  },
  openGraph: {
    url: "/json",
    title: "Text & JSON Formatter | YoTools",
    description:
      "Rapikan dan validasi JSON, encode/decode Base64 & URL, serta ubah format teks (camelCase, snake_case, spasi) 100% di browser.",
  },
  twitter: {
    title: "Text & JSON Formatter | YoTools",
    description:
      "Rapikan dan validasi JSON, encode/decode Base64 & URL, serta ubah format teks (camelCase, snake_case, spasi) 100% di browser.",
  },
};

export default function JsonToolsPage() {
  return (
    <ToolPageShell
      path="/json"
      badgeLabel="Text & JSON Formatter"
      titlePrefix="Rapikan JSON, Base64 & Teks"
      titleAccent="dalam sekejap."
      description="Validasi dan format struktur JSON, konversi Base64 atau URL encoding UTF-8, serta bersihkan format teks secara instan di browser."
      appName="YoTools Text & JSON Formatter"
      applicationCategory="DeveloperApplication"
    >
      <TextJsonWorkbench />
    </ToolPageShell>
  );
}
