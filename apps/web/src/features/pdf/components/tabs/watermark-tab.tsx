"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import { StampIcon, UploadCloudIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { Spinner } from "@/shared/components/ui/spinner";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadBytes,
} from "../../lib/client-download";
import { addWatermarkAndPageNumbers, parsePageRanges } from "@yotools/pdf";

export function PdfWatermarkTab() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);
  const [ranges, setRanges] = React.useState("");
  const [watermarkText, setWatermarkText] = React.useState("DRAFT");
  const [opacity, setOpacity] = React.useState(16);
  const [watermarkSize, setWatermarkSize] = React.useState("56");
  const [angle, setAngle] = React.useState("-35");
  const [pageNumberFormat, setPageNumberFormat] =
    React.useState("{n} / {total}");
  const [pageNumberSize, setPageNumberSize] = React.useState("11");
  const [startNumber, setStartNumber] = React.useState("1");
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
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handleSubmit = async () => {
    if (!file || !totalPages) return;
    setIsBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const indices = parsePageRanges(
        ranges.trim() || `1-${totalPages}`,
        totalPages
      );
      const bytes = await addWatermarkAndPageNumbers(buffer, {
        watermarkText,
        watermarkOpacity: opacity / 100,
        watermarkFontSize: Number(watermarkSize) || 56,
        watermarkAngle: Number(angle) || 0,
        pageNumberFormat,
        pageNumberFontSize: Number(pageNumberSize) || 11,
        startNumber: Number(startNumber) || 1,
        pageIndices: indices,
      });
      downloadBytes(
        bytes,
        `${buildBaseFilename(file.name, "dokumen")}-watermark.pdf`,
        "application/pdf"
      );
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: indices.length,
        feature: "pdf:watermark",
      });
      toast.success("Watermark & nomor halaman berhasil ditambahkan.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menambahkan watermark."
      );
    } finally {
      setIsBusy(false);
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
              {file ? file.name : "Pilih PDF untuk diberi watermark"}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalPages !== null
                ? `Terdeteksi ${totalPages} halaman`
                : "Tambah watermark dan nomor halaman langsung di browser."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-watermark-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          Pilih PDF
          <input
            id="pdf-watermark-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => handleSelectFile(e.target.files)}
          />
        </Label>
      </div>

      {file && totalPages !== null && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="watermark-text">Teks Watermark</Label>
              <Input
                id="watermark-text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="Kosongkan jika hanya nomor halaman"
                className="rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="watermark-ranges">Rentang Halaman</Label>
              <Input
                id="watermark-ranges"
                value={ranges}
                onChange={(e) => setRanges(e.target.value)}
                placeholder={`1-${totalPages}`}
                className="rounded-xl font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="watermark-opacity">Opasitas</Label>
                <span className="font-mono text-xs">{opacity}%</span>
              </div>
              <input
                id="watermark-opacity"
                type="range"
                min={4}
                max={60}
                step={2}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-brand-espresso"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="watermark-size">Ukuran Font</Label>
              <Input
                id="watermark-size"
                type="number"
                min={8}
                max={200}
                value={watermarkSize}
                onChange={(e) => setWatermarkSize(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="watermark-angle">Sudut (derajat)</Label>
              <Input
                id="watermark-angle"
                type="number"
                min={-90}
                max={90}
                value={angle}
                onChange={(e) => setAngle(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="page-number-format">
                Format Nomor Halaman
              </Label>
              <Input
                id="page-number-format"
                value={pageNumberFormat}
                onChange={(e) => setPageNumberFormat(e.target.value)}
                placeholder="{n} / {total}"
                className="rounded-xl font-mono"
              />
              <p className="text-[11px] text-muted-foreground">
                Gunakan <code>{"{n}"}</code> dan <code>{"{total}"}</code>.
                Kosongkan untuk menonaktifkan.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="page-number-size">Ukuran Font Nomor</Label>
              <Input
                id="page-number-size"
                type="number"
                min={6}
                max={36}
                value={pageNumberSize}
                onChange={(e) => setPageNumberSize(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="page-number-start">Mulai dari Nomor</Label>
              <Input
                id="page-number-start"
                type="number"
                min={1}
                value={startNumber}
                onChange={(e) => setStartNumber(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
          </div>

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
                <StampIcon data-icon="inline-start" />
              )}
              Terapkan &amp; Unduh PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
