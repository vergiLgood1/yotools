"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  DownloadIcon,
  Minimize2Icon,
  TriangleAlertIcon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { Progress } from "@/shared/components/ui/progress";
import { Spinner } from "@/shared/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadBytes,
} from "../../lib/client-download";
import { compressPdfByRasterizing } from "@yotools/pdf";
import { formatBytes } from "@yotools/shared";

const DPI_OPTIONS = [
  { value: "96", label: "96 DPI" },
  { value: "150", label: "150 DPI" },
  { value: "200", label: "200 DPI" },
] as const;

interface CompressResult {
  bytes: Uint8Array;
  pageCount: number;
  originalSize: number;
  compressedSize: number;
  filename: string;
}

export function PdfCompressTab() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);
  const [dpi, setDpi] = React.useState("150");
  const [quality, setQuality] = React.useState(70);
  const [progress, setProgress] = React.useState<{
    completed: number;
    total: number;
  } | null>(null);
  const [result, setResult] = React.useState<CompressResult | null>(null);
  const [isBusy, setIsBusy] = React.useState(false);

  const handleSelectFile = async (incoming: FileList | null) => {
    const selected = incoming?.[0];
    if (!selected) return;
    try {
      const buffer = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buffer);
      setFile(selected);
      setTotalPages(doc.getPageCount());
      setResult(null);
      setProgress(null);
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setIsBusy(true);
    setResult(null);
    setProgress(null);
    try {
      const buffer = await file.arrayBuffer();
      setProgress({ completed: 0, total: totalPages ?? 1 });
      const compressed = await compressPdfByRasterizing(buffer, {
        dpi: Number(dpi),
        quality: quality / 100,
        onProgress: (completed, total) =>
          setProgress({ completed, total }),
      });
      const filename = `${buildBaseFilename(file.name, "dokumen")}-compressed.pdf`;
      const nextResult: CompressResult = {
        bytes: compressed.bytes,
        pageCount: compressed.pageCount,
        originalSize: file.size,
        compressedSize: compressed.bytes.byteLength,
        filename,
      };
      setResult(nextResult);
      downloadBytes(compressed.bytes, filename, "application/pdf");
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: compressed.pageCount,
        bytesSaved: Math.max(0, file.size - compressed.bytes.byteLength),
        feature: "pdf:compress",
      });
      const saved = Math.round(
        ((file.size - compressed.bytes.byteLength) / file.size) * 100
      );
      toast.success(
        saved > 0
          ? `PDF dikompres ${saved}% dan diunduh.`
          : "PDF selesai diproses dan diunduh."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengompres PDF."
      );
    } finally {
      setIsBusy(false);
      setProgress(null);
    }
  };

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
              {file ? file.name : "Pilih PDF untuk dikompres ulang"}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalPages !== null
                ? `${totalPages} halaman · ${formatBytes(file?.size ?? 0)}`
                : "Render ulang halaman menjadi JPG agar ukuran turun."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-compress-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          Pilih PDF
          <input
            id="pdf-compress-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => handleSelectFile(e.target.files)}
          />
        </Label>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-muted-foreground">
        <TriangleAlertIcon
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-amber-600"
        />
        <p>
          Mode kompresi ini merender setiap halaman menjadi gambar JPG. Ukuran
          biasanya turun signifikan, tetapi teks tidak lagi bisa diseleksi atau
          dicari. Gunakan tab Optimasi PDF bila ingin mempertahankan teks.
        </p>
      </div>

      {file && totalPages !== null && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label>Resolusi Render</Label>
              <ToggleGroup
                value={[dpi]}
                onValueChange={(vals) => {
                  const next = vals[0];
                  if (next) setDpi(next);
                }}
                variant="outline"
                size="sm"
                className="justify-start"
              >
                {DPI_OPTIONS.map((option) => (
                  <ToggleGroupItem key={option.value} value={option.value}>
                    {option.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="pdf-compress-quality">Kualitas JPG</Label>
                <span className="font-mono text-xs">{quality}%</span>
              </div>
              <input
                id="pdf-compress-quality"
                type="range"
                min={30}
                max={92}
                step={2}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-brand-espresso"
              />
            </div>
          </div>

          {progress && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-muted/30 p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium">
                  Mengompres halaman {progress.completed} dari{" "}
                  {progress.total}
                </span>
                <span className="font-mono text-muted-foreground">
                  {progress.total > 0
                    ? Math.round(
                        (progress.completed / progress.total) * 100
                      )
                    : 0}
                  %
                </span>
              </div>
              <Progress
                value={
                  progress.total > 0
                    ? (progress.completed / progress.total) * 100
                    : 0
                }
                className="[&_[data-slot=progress-track]]:h-1.5"
              />
            </div>
          )}

          {result && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/30 p-4">
              <div>
                <p className="text-sm font-medium">{result.filename}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {result.pageCount} halaman ·{" "}
                  {formatBytes(result.originalSize)} →{" "}
                  {formatBytes(result.compressedSize)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {result.compressedSize <= result.originalSize
                    ? `Hemat ${Math.round(
                        ((result.originalSize - result.compressedSize) /
                          result.originalSize) *
                          100
                      )}%`
                    : "Ukuran naik"}
                </Badge>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() =>
                    downloadBytes(
                      result.bytes,
                      result.filename,
                      "application/pdf"
                    )
                  }
                >
                  <DownloadIcon data-icon="inline-start" />
                  Unduh Lagi
                </Button>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="button"
              disabled={isBusy}
              className="rounded-xl"
              onClick={handleSubmit}
            >
              {isBusy ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Minimize2Icon data-icon="inline-start" />
              )}
              Kompres &amp; Unduh PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
