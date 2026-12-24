"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import { EraserIcon, SignatureIcon, UploadCloudIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Spinner } from "@/shared/components/ui/spinner";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadBytes,
} from "../../lib/client-download";
import { signPdfBuffer } from "@yotools/pdf";

export function PdfSignatureTab() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const drawingRef = React.useRef(false);
  const lastPointRef = React.useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);
  const [pageNumber, setPageNumber] = React.useState("1");
  const [xPercent, setXPercent] = React.useState("60");
  const [yPercent, setYPercent] = React.useState("68");
  const [widthPercent, setWidthPercent] = React.useState("28");
  const [isBusy, setIsBusy] = React.useState(false);

  const clearCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.strokeStyle = "#111827";
    context.lineWidth = 6;
    context.lineCap = "round";
    context.lineJoin = "round";
    clearCanvas();
  }, [clearCanvas]);

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    const canvas = event.currentTarget;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.setPointerCapture(event.pointerId);
    const point = getPoint(event);
    drawingRef.current = true;
    lastPointRef.current = point;
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineTo(point.x + 0.1, point.y + 0.1);
    context.stroke();
    setHasInk(true);
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (!drawingRef.current) return;
    const canvas = event.currentTarget;
    const context = canvas.getContext("2d");
    if (!context) return;
    const point = getPoint(event);
    const last = lastPointRef.current ?? point;
    context.beginPath();
    context.moveTo(last.x, last.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    lastPointRef.current = point;
  };

  const handlePointerUp = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    drawingRef.current = false;
    lastPointRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleSelectFile = async (incoming: FileList | null) => {
    const selected = incoming?.[0];
    if (!selected) return;
    try {
      const buffer = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buffer);
      const count = doc.getPageCount();
      setFile(selected);
      setTotalPages(count);
      setPageNumber(String(count));
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handleSubmit = async () => {
    if (!file || !totalPages) return;
    if (!hasInk) {
      toast.error("Gambar tanda tangan terlebih dahulu di kotak kanvas.");
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsBusy(true);
    try {
      const targetPage = Number(pageNumber);
      if (
        !Number.isInteger(targetPage) ||
        targetPage < 1 ||
        targetPage > totalPages
      ) {
        throw new Error(`Halaman tujuan harus 1–${totalPages}.`);
      }

      const signatureBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Gagal menyiapkan gambar tanda tangan."));
        }, "image/png");
      });
      const signatureBytes = new Uint8Array(
        await signatureBlob.arrayBuffer()
      );
      const buffer = await file.arrayBuffer();
      const bytes = await signPdfBuffer(buffer, {
        signaturePng: signatureBytes,
        pageIndex: targetPage - 1,
        xPercent: Number(xPercent) || 0,
        yPercent: Number(yPercent) || 0,
        widthPercent: Number(widthPercent) || 25,
      });
      downloadBytes(
        bytes,
        `${buildBaseFilename(file.name, "dokumen")}-signed.pdf`,
        "application/pdf"
      );
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: 1,
        feature: "pdf:sign",
      });
      toast.success("Tanda tangan berhasil ditempel ke PDF.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menandatangani PDF."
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
              {file ? file.name : "Pilih PDF yang akan ditandatangani"}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalPages !== null
                ? `Terdeteksi ${totalPages} halaman`
                : "Gambar tanda tangan lalu tempel ke halaman PDF."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-signature-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          Pilih PDF
          <input
            id="pdf-signature-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => handleSelectFile(e.target.files)}
          />
        </Label>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium">Gambar Tanda Tangan</p>
            <p className="text-xs text-muted-foreground">
              Gunakan mouse, stylus, atau sentuhan di kotak putih.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl"
            onClick={clearCanvas}
          >
            <EraserIcon data-icon="inline-start" />
            Hapus Coretan
          </Button>
        </div>
        <canvas
          ref={canvasRef}
          width={900}
          height={300}
          aria-label="Kanvas tanda tangan"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-auto w-full touch-none cursor-crosshair rounded-xl border border-border bg-white"
        />
      </div>

      {file && totalPages !== null && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="signature-page">Halaman Tujuan</Label>
              <Input
                id="signature-page"
                type="number"
                min={1}
                max={totalPages}
                value={pageNumber}
                onChange={(e) => setPageNumber(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="signature-x">Posisi X (%)</Label>
              <Input
                id="signature-x"
                type="number"
                min={0}
                max={100}
                value={xPercent}
                onChange={(e) => setXPercent(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="signature-y">Posisi Y dari atas (%)</Label>
              <Input
                id="signature-y"
                type="number"
                min={0}
                max={100}
                value={yPercent}
                onChange={(e) => setYPercent(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="signature-width">Lebar (%)</Label>
              <Input
                id="signature-width"
                type="number"
                min={5}
                max={100}
                value={widthPercent}
                onChange={(e) => setWidthPercent(e.target.value)}
                className="rounded-xl font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              disabled={isBusy || !hasInk}
              className="rounded-xl"
              onClick={handleSubmit}
            >
              {isBusy ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SignatureIcon data-icon="inline-start" />
              )}
              Tempel &amp; Unduh PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
