"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BookmarkIcon,
  DownloadIcon,
  FileCode2Icon,
  FileImageIcon,
  FileTextIcon,
  FormInputIcon,
  ImagePlusIcon,
  LayersIcon,
  LayoutGridIcon,
  Minimize2Icon,
  ScissorsIcon,
  SignatureIcon,
  StampIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Progress } from "@/shared/components/ui/progress";
import { Spinner } from "@/shared/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import { formatBytes } from "@yotools/shared";
import { PdfCompressTab } from "@/components/pdf/compress-tab";
import { PdfFormTab } from "@/components/pdf/form-tab";
import { PdfMarkdownTab } from "@/components/pdf/markdown-tab";
import { PdfMergeBookmarksTab } from "@/components/pdf/merge-bookmarks-tab";
import { PdfOrganizerTab } from "@/components/pdf/organizer-tab";
import { PdfSignatureTab } from "@/components/pdf/signature-tab";
import { PdfToTextTab } from "@/components/pdf/text-tab";
import { PdfWatermarkTab } from "@/components/pdf/watermark-tab";
import {
  buildPdfImagesZip,
  extractPdfPages,
  imagesToPdf,
  mergePdfBuffers,
  optimizePdfBuffer,
  parsePageRanges,
  renderPdfPages,
  type PdfImageFormat,
  type PdfRenderResult,
} from "@yotools/pdf";

const PDF_IMAGE_DPI_OPTIONS = [
  { value: "72", label: "72 DPI" },
  { value: "150", label: "150 DPI" },
  { value: "300", label: "300 DPI" },
] as const;

function triggerPdfDownload(bytes: Uint8Array, filename: string) {
  const copy = new Uint8Array(bytes);
  const blob = new Blob([copy], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function PdfToolkitWorkbench() {
  const [activeTab, setActiveTab] = React.useState("merge");
  const [isBusy, setIsBusy] = React.useState(false);

  // Merge state
  const [mergeFiles, setMergeFiles] = React.useState<File[]>([]);

  // Split state
  const [splitFile, setSplitFile] = React.useState<File | null>(null);
  const [splitTotalPages, setSplitTotalPages] = React.useState<number | null>(
    null
  );
  const [splitRanges, setSplitRanges] = React.useState("1");

  // Images to PDF state
  const [imageFiles, setImageFiles] = React.useState<File[]>([]);

  // PDF to Images state
  const [pdfImageFile, setPdfImageFile] = React.useState<File | null>(null);
  const [pdfImageTotalPages, setPdfImageTotalPages] = React.useState<
    number | null
  >(null);
  const [pdfImageRanges, setPdfImageRanges] = React.useState("");
  const [pdfImageFormat, setPdfImageFormat] =
    React.useState<PdfImageFormat>("png");
  const [pdfImageDpi, setPdfImageDpi] = React.useState<string>("150");
  const [pdfImageResults, setPdfImageResults] = React.useState<
    PdfRenderResult[]
  >([]);
  const [pdfImageProgress, setPdfImageProgress] = React.useState<{
    completed: number;
    total: number;
  } | null>(null);

  // Optimize PDF state
  const [optimizeFile, setOptimizeFile] = React.useState<File | null>(null);
  const [optimizeResult, setOptimizeResult] = React.useState<{
    originalSize: number;
    optimizedSize: number;
    pageCount: number;
  } | null>(null);

  React.useEffect(() => {
    return () => {
      for (const item of pdfImageResults) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, [pdfImageResults]);

  const handleAddMergeFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const pdfs = Array.from(incoming).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (pdfs.length === 0) {
      toast.error("Pilih berkas berformat PDF.");
      return;
    }
    setMergeFiles((prev) => [...prev, ...pdfs]);
  };

  const moveMergeFile = (index: number, direction: -1 | 1) => {
    setMergeFiles((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleMergeSubmit = async () => {
    if (mergeFiles.length < 2) {
      toast.error("Tambahkan minimal 2 berkas PDF untuk digabungkan.");
      return;
    }
    setIsBusy(true);
    try {
      const buffers = await Promise.all(mergeFiles.map((f) => f.arrayBuffer()));
      const mergedBytes = await mergePdfBuffers(buffers);
      triggerPdfDownload(mergedBytes, "yotools-merged.pdf");
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: mergeFiles.length,
        feature: "pdf:merge",
      });
      toast.success("PDF berhasil digabungkan dan diunduh.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menggabungkan PDF."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleSelectSplitFile = async (incoming: FileList | null) => {
    const file = incoming?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setSplitFile(file);
      setSplitTotalPages(count);
      setSplitRanges(count > 1 ? `1-${Math.min(2, count)}` : "1");
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handleSplitSubmit = async () => {
    if (!splitFile) return;
    setIsBusy(true);
    try {
      const buf = await splitFile.arrayBuffer();
      const res = await extractPdfPages(buf, splitRanges);
      const baseName = splitFile.name.replace(/\.pdf$/i, "");
      triggerPdfDownload(res.bytes, `${baseName}-extracted.pdf`);
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: res.pageCount,
        feature: "pdf:split",
      });
      toast.success(`${res.pageCount} halaman berhasil diekstrak.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengekstrak halaman."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddImages = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid = Array.from(incoming).filter(
      (f) => f.type === "image/jpeg" || f.type === "image/png"
    );
    if (valid.length === 0) {
      toast.error("Pilih gambar berformat JPG atau PNG.");
      return;
    }
    setImageFiles((prev) => [...prev, ...valid]);
  };

  const handleImagesToPdfSubmit = async () => {
    if (imageFiles.length === 0) {
      toast.error("Tambahkan minimal 1 gambar JPG/PNG.");
      return;
    }
    setIsBusy(true);
    try {
      const items = await Promise.all(
        imageFiles.map(async (f) => ({
          bytes: await f.arrayBuffer(),
          mimeType: f.type,
        }))
      );
      const pdfBytes = await imagesToPdf(items);
      triggerPdfDownload(pdfBytes, "yotools-images.pdf");
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: imageFiles.length,
        feature: "pdf:images",
      });
      toast.success("Gambar berhasil dikonversi menjadi PDF.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengonversi gambar."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleSelectPdfImageFile = async (incoming: FileList | null) => {
    const file = incoming?.[0];
    if (!file) return;

    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setPdfImageFile(file);
      setPdfImageTotalPages(count);
      setPdfImageRanges(`1-${count}`);
      setPdfImageResults([]);
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    }
  };

  const handlePdfToImagesSubmit = async () => {
    if (!pdfImageFile || !pdfImageTotalPages) return;

    setIsBusy(true);
    setPdfImageProgress(null);
    try {
      const buf = await pdfImageFile.arrayBuffer();
      const indices = parsePageRanges(
        pdfImageRanges.trim() || `1-${pdfImageTotalPages}`,
        pdfImageTotalPages
      );
      setPdfImageProgress({ completed: 0, total: indices.length });

      const results = await renderPdfPages({
        pdfBytes: new Uint8Array(buf),
        pageIndices: indices,
        baseName: pdfImageFile.name,
        totalPages: pdfImageTotalPages,
        format: pdfImageFormat,
        dpi: Number(pdfImageDpi),
        onProgress: (completed, total) =>
          setPdfImageProgress({ completed, total }),
      });

      setPdfImageResults(results);
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: results.length,
        feature: `pdf:${pdfImageFormat}`,
      });
      toast.success(
        `${results.length} halaman berhasil dikonversi ke ${pdfImageFormat === "png" ? "PNG" : "JPG"}.`
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal mengonversi PDF menjadi gambar."
      );
    } finally {
      setIsBusy(false);
      setPdfImageProgress(null);
    }
  };

  const handleDownloadPdfImage = (item: PdfRenderResult) => {
    const link = document.createElement("a");
    link.href = item.previewUrl;
    link.download = item.filename;
    link.click();
  };

  const handleDownloadPdfImagesZip = async () => {
    if (pdfImageResults.length === 0) return;

    setIsBusy(true);
    try {
      const zipBlob = await buildPdfImagesZip(pdfImageResults);
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      const baseName =
        pdfImageFile?.name.replace(/\.pdf$/i, "") || "yotools-pdf";
      link.href = url;
      link.download = `${baseName}-gambar.zip`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Arsip ZIP berhasil diunduh.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal membuat arsip ZIP."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleOptimizeSubmit = async (incoming: FileList | null) => {
    const file = incoming?.[0];
    if (!file) return;
    setIsBusy(true);
    setOptimizeFile(file);
    try {
      const buf = await file.arrayBuffer();
      const res = await optimizePdfBuffer(buf);
      setOptimizeResult({
        originalSize: file.size,
        optimizedSize: res.bytes.byteLength,
        pageCount: res.pageCount,
      });
      const baseName = file.name.replace(/\.pdf$/i, "");
      triggerPdfDownload(res.bytes, `${baseName}-optimized.pdf`);
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: res.pageCount,
        bytesSaved: Math.max(0, file.size - res.bytes.byteLength),
        feature: "pdf:optimize",
      });
      toast.success("PDF berhasil dioptimasi & diunduh.");
    } catch {
      toast.error("Berkas PDF tidak valid atau terenkripsi.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Card className="rounded-3xl shadow-xs">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Ruang Kerja Dokumen PDF</CardTitle>
          <CardDescription>
            Semua berkas diproses 100% di browser tanpa pernah diunggah ke
            server.
          </CardDescription>
        </div>
        <Badge variant="secondary" className="w-fit font-mono text-[11px]">
          100% Browser
        </Badge>
      </CardHeader>
      <CardContent>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-col gap-6"
        >
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-muted/70 p-1">
            <TabsTrigger value="merge" className="flex-none gap-1.5 rounded-lg">
              <LayersIcon aria-hidden="true" className="size-3.5" />
              Gabung PDF
            </TabsTrigger>
            <TabsTrigger
              value="merge-bookmarks"
              className="flex-none gap-1.5 rounded-lg"
            >
              <BookmarkIcon aria-hidden="true" className="size-3.5" />
              Gabung + Bookmark
            </TabsTrigger>
            <TabsTrigger value="split" className="flex-none gap-1.5 rounded-lg">
              <ScissorsIcon aria-hidden="true" className="size-3.5" />
              Pisah Halaman
            </TabsTrigger>
            <TabsTrigger
              value="organize"
              className="flex-none gap-1.5 rounded-lg"
            >
              <LayoutGridIcon aria-hidden="true" className="size-3.5" />
              Atur Halaman
            </TabsTrigger>
            <TabsTrigger
              value="images"
              className="flex-none gap-1.5 rounded-lg"
            >
              <ImagePlusIcon aria-hidden="true" className="size-3.5" />
              Gambar → PDF
            </TabsTrigger>
            <TabsTrigger
              value="pdf-to-image"
              className="flex-none gap-1.5 rounded-lg"
            >
              <FileImageIcon aria-hidden="true" className="size-3.5" />
              PDF → Gambar
            </TabsTrigger>
            <TabsTrigger
              value="pdf-to-text"
              className="flex-none gap-1.5 rounded-lg"
            >
              <FileTextIcon aria-hidden="true" className="size-3.5" />
              PDF → Teks
            </TabsTrigger>
            <TabsTrigger
              value="pdf-to-markdown"
              className="flex-none gap-1.5 rounded-lg"
            >
              <FileCode2Icon aria-hidden="true" className="size-3.5" />
              PDF → MD/HTML
            </TabsTrigger>
            <TabsTrigger
              value="watermark"
              className="flex-none gap-1.5 rounded-lg"
            >
              <StampIcon aria-hidden="true" className="size-3.5" />
              Watermark
            </TabsTrigger>
            <TabsTrigger
              value="signature"
              className="flex-none gap-1.5 rounded-lg"
            >
              <SignatureIcon aria-hidden="true" className="size-3.5" />
              Tanda Tangan
            </TabsTrigger>
            <TabsTrigger value="form" className="flex-none gap-1.5 rounded-lg">
              <FormInputIcon aria-hidden="true" className="size-3.5" />
              Isi Form
            </TabsTrigger>
            <TabsTrigger
              value="compress"
              className="flex-none gap-1.5 rounded-lg"
            >
              <Minimize2Icon aria-hidden="true" className="size-3.5" />
              Kompres PDF
            </TabsTrigger>
            <TabsTrigger
              value="optimize"
              className="flex-none gap-1.5 rounded-lg"
            >
              <Minimize2Icon aria-hidden="true" className="size-3.5" />
              Optimasi PDF
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Merge */}
          <TabsContent value="merge" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
              <div className="flex items-center gap-3">
                <UploadCloudIcon aria-hidden="true" className="size-5 text-brand-espresso" />
                <div>
                  <p className="text-sm font-medium">
                    Pilih beberapa berkas PDF untuk digabungkan
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Atur urutan berkas sebelum menggabungkan. Semua halaman
                    ditempatkan dalam wadah A4.
                  </p>
                </div>
              </div>
              <Label
                htmlFor="pdf-merge-input"
                className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                + Tambah PDF
                <input
                  id="pdf-merge-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  multiple
                  className="sr-only"
                  onChange={(e) => handleAddMergeFiles(e.target.files)}
                />
              </Label>
            </div>

            {mergeFiles.length > 0 && (
              <div className="flex flex-col gap-2">
                {mergeFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FileTextIcon aria-hidden="true" className="size-4 shrink-0 text-brand-espresso" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {idx + 1}. {file.name}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {formatBytes(file.size)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={idx === 0}
                        aria-label={`Pindahkan ${file.name} ke atas`}
                        onClick={() => moveMergeFile(idx, -1)}
                      >
                        <ArrowUpIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={idx === mergeFiles.length - 1}
                        aria-label={`Pindahkan ${file.name} ke bawah`}
                        onClick={() => moveMergeFile(idx, 1)}
                      >
                        <ArrowDownIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Hapus ${file.name}`}
                        onClick={() =>
                          setMergeFiles((prev) =>
                            prev.filter((_, itemIdx) => itemIdx !== idx)
                          )
                        }
                      >
                        <Trash2Icon className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setMergeFiles([])}
                  >
                    Bersihkan Daftar
                  </Button>
                  <Button
                    type="button"
                    disabled={isBusy || mergeFiles.length < 2}
                    className="rounded-xl"
                    onClick={handleMergeSubmit}
                  >
                    {isBusy ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <DownloadIcon data-icon="inline-start" />
                    )}
                    Gabungkan &amp; Unduh ({mergeFiles.length} PDF)
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Split */}
          <TabsContent value="split" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
              <div>
                <p className="text-sm font-medium">
                  {splitFile ? splitFile.name : "Pilih 1 berkas PDF sumber"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {splitTotalPages !== null
                    ? `Terdeteksi ${splitTotalPages} halaman`
                    : "Masukkan rentang halaman yang ingin diekstrak."}
                </p>
              </div>
              <Label
                htmlFor="pdf-split-input"
                className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Pilih PDF
                <input
                  id="pdf-split-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => handleSelectSplitFile(e.target.files)}
                />
              </Label>
            </div>

            {splitFile && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex flex-1 flex-col gap-2">
                  <Label htmlFor="split-ranges">
                    Halaman yang Diambil (contoh: 1-3, 5)
                  </Label>
                  <Input
                    id="split-ranges"
                    value={splitRanges}
                    onChange={(e) => setSplitRanges(e.target.value)}
                    placeholder="1-3, 5"
                    className="rounded-xl font-mono"
                  />
                </div>
                <Button
                  type="button"
                  disabled={isBusy}
                  className="rounded-xl"
                  onClick={handleSplitSubmit}
                >
                  {isBusy ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <ScissorsIcon data-icon="inline-start" />
                  )}
                  Ekstrak Halaman
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Tab 3: Images to PDF */}
          <TabsContent value="images" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
              <div>
                <p className="text-sm font-medium">
                  Ubah kumpulan foto JPG / PNG menjadi 1 PDF
                </p>
                <p className="text-xs text-muted-foreground">
                  Setiap gambar akan menjadi satu halaman dengan ukuran presisi.
                </p>
              </div>
              <Label
                htmlFor="pdf-images-input"
                className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                + Tambah Gambar
                <input
                  id="pdf-images-input"
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="sr-only"
                  onChange={(e) => handleAddImages(e.target.files)}
                />
              </Label>
            </div>

            {imageFiles.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-2">
                  {imageFiles.map((img, idx) => (
                    <Badge
                      key={`${img.name}-${idx}`}
                      variant="outline"
                      className="gap-2 rounded-lg py-1 pr-1.5 pl-3"
                    >
                      <span className="max-w-[180px] truncate text-xs">
                        {idx + 1}. {img.name}
                      </span>
                      <button
                        type="button"
                        aria-label={`Hapus ${img.name}`}
                        onClick={() =>
                          setImageFiles((prev) =>
                            prev.filter((_, itemIdx) => itemIdx !== idx)
                          )
                        }
                        className="rounded p-0.5 hover:bg-muted"
                      >
                        <Trash2Icon className="size-3 text-destructive" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setImageFiles([])}
                  >
                    Bersihkan
                  </Button>
                  <Button
                    type="button"
                    disabled={isBusy}
                    className="rounded-xl"
                    onClick={handleImagesToPdfSubmit}
                  >
                    {isBusy ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <DownloadIcon data-icon="inline-start" />
                    )}
                    Buat &amp; Unduh PDF ({imageFiles.length} gambar)
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Tab 4: PDF to Images */}
          <TabsContent value="pdf-to-image" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
              <div>
                <p className="text-sm font-medium">
                  {pdfImageFile
                    ? pdfImageFile.name
                    : "Ubah halaman PDF menjadi gambar PNG / JPG"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {pdfImageTotalPages !== null
                    ? `Terdeteksi ${pdfImageTotalPages} halaman · pilih rentang & resolusi`
                    : "Setiap halaman dirender langsung di browser."}
                </p>
              </div>
              <Label
                htmlFor="pdf-to-image-input"
                className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Pilih PDF
                <input
                  id="pdf-to-image-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => handleSelectPdfImageFile(e.target.files)}
                />
              </Label>
            </div>

            {pdfImageFile && pdfImageTotalPages !== null && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="pdf-to-image-ranges">
                      Rentang Halaman
                    </Label>
                    <Input
                      id="pdf-to-image-ranges"
                      value={pdfImageRanges}
                      onChange={(e) => setPdfImageRanges(e.target.value)}
                      placeholder={`1-${pdfImageTotalPages}`}
                      className="rounded-xl font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label>Format Gambar</Label>
                    <ToggleGroup
                      value={[pdfImageFormat]}
                      onValueChange={(vals) => {
                        const next = vals[0] as PdfImageFormat | undefined;
                        if (next) setPdfImageFormat(next);
                      }}
                      variant="outline"
                      size="sm"
                      className="justify-start"
                    >
                      <ToggleGroupItem value="png">PNG</ToggleGroupItem>
                      <ToggleGroupItem value="jpeg">JPG</ToggleGroupItem>
                    </ToggleGroup>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label>Resolusi</Label>
                    <ToggleGroup
                      value={[pdfImageDpi]}
                      onValueChange={(vals) => {
                        const next = vals[0];
                        if (next) setPdfImageDpi(next);
                      }}
                      variant="outline"
                      size="sm"
                      className="flex-wrap justify-start"
                    >
                      {PDF_IMAGE_DPI_OPTIONS.map((option) => (
                        <ToggleGroupItem
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </div>
                </div>

                {pdfImageProgress && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-muted/30 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium">
                        Merender halaman {pdfImageProgress.completed} dari{" "}
                        {pdfImageProgress.total}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {pdfImageProgress.total > 0
                          ? Math.round(
                              (pdfImageProgress.completed /
                                pdfImageProgress.total) *
                                100
                            )
                          : 0}
                        %
                      </span>
                    </div>
                    <Progress
                      value={
                        pdfImageProgress.total > 0
                          ? (pdfImageProgress.completed /
                              pdfImageProgress.total) *
                            100
                          : 0
                      }
                      className="[&_[data-slot=progress-track]]:h-1.5"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2">
                  {pdfImageResults.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPdfImageResults([])}
                    >
                      Bersihkan Hasil
                    </Button>
                  )}
                  <Button
                    type="button"
                    disabled={isBusy}
                    className="rounded-xl"
                    onClick={handlePdfToImagesSubmit}
                  >
                    {isBusy ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <FileImageIcon data-icon="inline-start" />
                    )}
                    Konversi PDF →{" "}
                    {pdfImageFormat === "png" ? "PNG" : "JPG"}
                  </Button>
                </div>

                {pdfImageResults.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-muted/30 p-4">
                      <div>
                        <p className="text-sm font-medium">
                          {pdfImageResults.length} gambar siap diunduh
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {pdfImageFormat.toUpperCase()} · {pdfImageDpi} DPI ·{" "}
                          {formatBytes(
                            pdfImageResults.reduce(
                              (sum, item) => sum + item.size,
                              0
                            )
                          )}
                        </p>
                      </div>
                      {pdfImageResults.length === 1 ? (
                        <Button
                          type="button"
                          size="sm"
                          className="rounded-xl"
                          onClick={() =>
                            handleDownloadPdfImage(pdfImageResults[0])
                          }
                        >
                          <DownloadIcon data-icon="inline-start" />
                          Unduh Gambar
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          className="rounded-xl"
                          onClick={handleDownloadPdfImagesZip}
                        >
                          {isBusy ? (
                            <Spinner data-icon="inline-start" />
                          ) : (
                            <DownloadIcon data-icon="inline-start" />
                          )}
                          Unduh Semua (.zip)
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {pdfImageResults.map((item) => (
                        <div
                          key={item.pageNumber}
                          className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.previewUrl}
                            alt={`Pratinjau halaman ${item.pageNumber}`}
                            className="h-24 w-20 shrink-0 rounded-lg border border-border/60 bg-white object-contain"
                          />
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <p className="text-sm font-medium">
                              Halaman {item.pageNumber}
                            </p>
                            <p className="truncate font-mono text-xs text-muted-foreground">
                              {item.width}×{item.height} ·{" "}
                              {formatBytes(item.size)}
                            </p>
                            <p className="truncate font-mono text-[11px] text-muted-foreground">
                              {item.filename}
                            </p>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="mt-1 w-fit rounded-xl"
                              aria-label={`Unduh ${item.filename}`}
                              onClick={() => handleDownloadPdfImage(item)}
                            >
                              <DownloadIcon data-icon="inline-start" />
                              Unduh
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Tab: Merge with preview & bookmarks */}
          <TabsContent
            value="merge-bookmarks"
            className="mt-0 flex flex-col gap-4"
          >
            <PdfMergeBookmarksTab />
          </TabsContent>

          {/* Tab: Organize pages */}
          <TabsContent value="organize" className="mt-0 flex flex-col gap-4">
            <PdfOrganizerTab />
          </TabsContent>

          {/* Tab: PDF to text */}
          <TabsContent value="pdf-to-text" className="mt-0 flex flex-col gap-4">
            <PdfToTextTab />
          </TabsContent>

          {/* Tab: PDF to Markdown / HTML */}
          <TabsContent
            value="pdf-to-markdown"
            className="mt-0 flex flex-col gap-4"
          >
            <PdfMarkdownTab />
          </TabsContent>

          {/* Tab: Watermark & page numbers */}
          <TabsContent value="watermark" className="mt-0 flex flex-col gap-4">
            <PdfWatermarkTab />
          </TabsContent>

          {/* Tab: Signature */}
          <TabsContent value="signature" className="mt-0 flex flex-col gap-4">
            <PdfSignatureTab />
          </TabsContent>

          {/* Tab: Form */}
          <TabsContent value="form" className="mt-0 flex flex-col gap-4">
            <PdfFormTab />
          </TabsContent>

          {/* Tab: Compress PDF */}
          <TabsContent value="compress" className="mt-0 flex flex-col gap-4">
            <PdfCompressTab />
          </TabsContent>

          {/* Tab 5: Optimize */}
          <TabsContent value="optimize" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
              <div>
                <p className="text-sm font-medium">
                  Optimasi struktur &amp; hapus metadata PDF
                </p>
                <p className="text-xs text-muted-foreground">
                  Mengompres ulang object stream dan membersihkan info penulis
                  dari berkas PDF.
                </p>
              </div>
              <Label
                htmlFor="pdf-optimize-input"
                className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                {isBusy ? "Memproses..." : "Pilih & Optimasi PDF"}
                <input
                  id="pdf-optimize-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => handleOptimizeSubmit(e.target.files)}
                />
              </Label>
            </div>

            {optimizeFile && optimizeResult && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/30 p-4"
              >
                <div>
                  <p className="text-sm font-medium">{optimizeFile.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {optimizeResult.pageCount} halaman ·{" "}
                    {formatBytes(optimizeResult.originalSize)} →{" "}
                    {formatBytes(optimizeResult.optimizedSize)}
                  </p>
                </div>
                <Badge variant="secondary">Selesai &amp; Diunduh</Badge>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
