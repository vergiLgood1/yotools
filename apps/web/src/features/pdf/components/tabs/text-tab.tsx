"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  ClipboardCopyIcon,
  DownloadIcon,
  FileTextIcon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Spinner } from "@/shared/components/ui/spinner";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadText,
} from "../../lib/client-download";
import {
  buildPlainTextFromPages,
  extractPdfTextPages,
  parsePageRanges,
  type PdfTextPage,
} from "@yotools/pdf";

export function PdfToTextTab() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);
  const [ranges, setRanges] = React.useState("");
  const [pages, setPages] = React.useState<PdfTextPage[]>([]);
  const [output, setOutput] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);

  const handleSelectFile = async (incoming: FileList | null) => {
    const selected = incoming?.[0];
    if (!selected) return;
    try {
      const buffer = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buffer);
      const count = doc.getPageCount();
      setFile(selected);
      setTotalPages(count);
      setRanges(`1-${count}`);
      setPages([]);
      setOutput("");
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handleExtract = async () => {
    if (!file || !totalPages) return;
    setIsBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const indices = parsePageRanges(
        ranges.trim() || `1-${totalPages}`,
        totalPages
      );
      const extracted = await extractPdfTextPages(
        new Uint8Array(buffer),
        indices
      );
      const text = buildPlainTextFromPages(extracted);
      setPages(extracted);
      setOutput(text);
      const hasText = extracted.some((page) => page.text.trim().length > 0);
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: extracted.length,
        feature: "pdf:text",
      });
      toast.success(
        hasText
          ? `Teks dari ${extracted.length} halaman berhasil diambil.`
          : "Selesai, tetapi PDF ini tidak memiliki teks yang bisa diekstrak."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengekstrak teks PDF."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast.success("Teks disalin ke clipboard.");
    } catch {
      toast.error("Browser menolak akses clipboard.");
    }
  };

  const handleDownload = () => {
    if (!file || !output) return;
    downloadText(
      output,
      `${buildBaseFilename(file.name, "dokumen")}-teks.txt`,
      "text/plain;charset=utf-8"
    );
    toast.success("Berkas teks diunduh.");
  };

  const totalCharacters = pages.reduce(
    (sum, page) => sum + page.text.length,
    0
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
        <div className="flex items-center gap-3">
          <UploadCloudIcon
            aria-hidden="true"
            className="size-5 text-brand-espresso"
          />
          <div>
            <p className="text-sm font-medium">
              {file ? file.name : "Pilih PDF untuk mengambil teks"}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalPages !== null
                ? `Terdeteksi ${totalPages} halaman`
                : "Ekstrak teks per halaman tanpa mengunggah berkas."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-to-text-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          Pilih PDF
          <input
            id="pdf-to-text-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => handleSelectFile(e.target.files)}
          />
        </Label>
      </div>

      {file && totalPages !== null && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="pdf-text-ranges">Rentang Halaman</Label>
            <Input
              id="pdf-text-ranges"
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              placeholder={`1-${totalPages}`}
              className="rounded-xl font-mono"
            />
          </div>
          <Button
            type="button"
            disabled={isBusy}
            className="rounded-xl"
            onClick={handleExtract}
          >
            {isBusy ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <FileTextIcon data-icon="inline-start" />
            )}
            Ekstrak Teks
          </Button>
        </div>
      )}

      {output && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-muted/30 p-4">
            <div>
              <p className="text-sm font-medium">Hasil Ekstraksi Teks</p>
              <p className="font-mono text-xs text-muted-foreground">
                {pages.length} halaman · {totalCharacters.toLocaleString("id-ID")}{" "}
                karakter
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                onClick={handleCopy}
              >
                <ClipboardCopyIcon data-icon="inline-start" />
                Salin
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-xl"
                onClick={handleDownload}
              >
                <DownloadIcon data-icon="inline-start" />
                Unduh .txt
              </Button>
            </div>
          </div>
          <pre className="max-h-[420px] overflow-auto rounded-2xl border border-border/80 bg-card p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
