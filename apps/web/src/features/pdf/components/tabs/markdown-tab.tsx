"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  ClipboardCopyIcon,
  DownloadIcon,
  FileCode2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Spinner } from "@/shared/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadText,
} from "../../lib/client-download";
import {
  buildHtmlFromPages,
  buildMarkdownFromPages,
  extractPdfTextPages,
  parsePageRanges,
  type PdfTextPage,
} from "@yotools/pdf";

type ExportFormat = "markdown" | "html";

export function PdfMarkdownTab() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);
  const [ranges, setRanges] = React.useState("");
  const [format, setFormat] = React.useState<ExportFormat>("markdown");
  const [pages, setPages] = React.useState<PdfTextPage[]>([]);
  const [isBusy, setIsBusy] = React.useState(false);

  const output = React.useMemo(() => {
    if (pages.length === 0) return "";
    return format === "markdown"
      ? buildMarkdownFromPages(pages)
      : buildHtmlFromPages(pages);
  }, [pages, format]);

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
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handleConvert = async () => {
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
      setPages(extracted);
      const hasText = extracted.some((page) => page.text.trim().length > 0);
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: extracted.length,
        feature: format === "markdown" ? "pdf:markdown" : "pdf:html",
      });
      toast.success(
        hasText
          ? `PDF dikonversi ke ${format === "markdown" ? "Markdown" : "HTML"}.`
          : "Selesai, tetapi PDF ini tidak memiliki teks yang bisa dikonversi."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengonversi PDF."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast.success("Hasil disalin ke clipboard.");
    } catch {
      toast.error("Browser menolak akses clipboard.");
    }
  };

  const handleDownload = () => {
    if (!file || !output) return;
    const extension = format === "markdown" ? "md" : "html";
    downloadText(
      output,
      `${buildBaseFilename(file.name, "dokumen")}-teks.${extension}`,
      format === "markdown"
        ? "text/markdown;charset=utf-8"
        : "text/html;charset=utf-8"
    );
    toast.success(`Berkas .${extension} diunduh.`);
  };

  const hasText = output.trim().length > 0;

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
              {file ? file.name : "Pilih PDF untuk diubah ke Markdown / HTML"}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalPages !== null
                ? `Terdeteksi ${totalPages} halaman · struktur heading mengikuti ukuran font`
                : "Konversi teks PDF menjadi catatan Markdown atau halaman HTML."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-markdown-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          Pilih PDF
          <input
            id="pdf-markdown-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => {
              void handleSelectFile(e.target.files);
              e.currentTarget.value = "";
            }}
          />
        </Label>
      </div>

      {file && totalPages !== null && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          <div className="flex flex-col gap-2">
            <Label htmlFor="pdf-markdown-ranges">Rentang Halaman</Label>
            <Input
              id="pdf-markdown-ranges"
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              placeholder={`1-${totalPages}`}
              className="rounded-xl font-mono"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Format Keluaran</Label>
            <ToggleGroup
              value={[format]}
              onValueChange={(vals) => {
                const next = vals[0] as ExportFormat | undefined;
                if (next) setFormat(next);
              }}
              variant="outline"
              size="sm"
              className="justify-start"
            >
              <ToggleGroupItem value="markdown">Markdown</ToggleGroupItem>
              <ToggleGroupItem value="html">HTML</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <Button
            type="button"
            disabled={isBusy}
            className="rounded-xl md:justify-self-end"
            onClick={handleConvert}
          >
            {isBusy ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <FileCode2Icon data-icon="inline-start" />
            )}
            Konversi ke {format === "markdown" ? "Markdown" : "HTML"}
          </Button>
        </div>
      )}

      {pages.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-muted/30 p-4">
            <div>
              <p className="text-sm font-medium">
                Hasil {format === "markdown" ? "Markdown" : "HTML"}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {pages.length} halaman · {output.length.toLocaleString("id-ID")}{" "}
                karakter
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                disabled={!hasText}
                onClick={handleCopy}
              >
                <ClipboardCopyIcon data-icon="inline-start" />
                Salin
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-xl"
                disabled={!hasText}
                onClick={handleDownload}
              >
                <DownloadIcon data-icon="inline-start" />
                Unduh .{format === "markdown" ? "md" : "html"}
              </Button>
            </div>
          </div>

          {hasText ? (
            format === "html" ? (
              <div className="flex flex-col gap-3">
                <iframe
                  title="Pratinjau HTML"
                  srcDoc={output}
                  sandbox=""
                  className="h-[420px] w-full rounded-2xl border border-border/80 bg-white"
                />
                <details className="rounded-2xl border border-border/80 bg-card p-4">
                  <summary className="cursor-pointer text-xs font-medium">
                    Lihat kode HTML
                  </summary>
                  <pre className="mt-3 max-h-[320px] overflow-auto font-mono text-xs leading-relaxed whitespace-pre-wrap">
                    {output}
                  </pre>
                </details>
              </div>
            ) : (
              <pre className="max-h-[420px] overflow-auto rounded-2xl border border-border/80 bg-card p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {output}
              </pre>
            )
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
              PDF ini tidak memiliki teks yang bisa dikonversi. Jika PDF berupa
              hasil scan, gunakan OCR terlebih dahulu.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
