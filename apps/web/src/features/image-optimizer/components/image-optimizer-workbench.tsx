"use client";

import * as React from "react";
import {
  DownloadIcon,
  ImageIcon,
  RefreshCwIcon,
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
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { Spinner } from "@/shared/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { formatBytes } from "@yotools/shared";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  optimizeImageFile,
  type OptimizedImageResult,
  type OutputImageMime,
} from "@yotools/media";

const MAX_DIMENSION_OPTIONS = [
  { value: "0", label: "Asli" },
  { value: "1920", label: "1920px" },
  { value: "1280", label: "1280px" },
  { value: "800", label: "800px" },
] as const;

export function ImageOptimizerWorkbench() {
  const [sourceFiles, setSourceFiles] = React.useState<File[]>([]);
  const [outputMime, setOutputMime] =
    React.useState<OutputImageMime>("image/webp");
  const [quality, setQuality] = React.useState<number>(80);
  const [maxDimension, setMaxDimension] = React.useState<string>("0");
  const [results, setResults] = React.useState<OptimizedImageResult[]>([]);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const revokeResults = React.useCallback((items: OptimizedImageResult[]) => {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      revokeResults(results);
    };
  }, [results, revokeResults]);

  const processFiles = React.useCallback(
    async (
      files: File[],
      mime: OutputImageMime,
      qual: number,
      maxDim: number
    ) => {
      if (files.length === 0) return;
      setIsProcessing(true);
      try {
        const nextResults = await Promise.all(
          files.map((file) =>
            optimizeImageFile(file, {
              outputMime: mime,
              quality: qual / 100,
              maxDimension: maxDim,
            })
          )
        );
        setResults((prev) => {
          revokeResults(prev);
          return nextResults;
        });
        const originalSum = nextResults.reduce(
          (sum, item) => sum + item.originalSize,
          0
        );
        const optimizedSum = nextResults.reduce(
          (sum, item) => sum + item.optimizedSize,
          0
        );
        recordToolUsage({
          toolId: "image-optimizer",
          itemsProcessed: nextResults.length,
          bytesSaved: Math.max(0, originalSum - optimizedSum),
          feature: `image:${mime.replace("image/", "")}`,
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Sebagian gambar gagal diproses."
        );
      } finally {
        setIsProcessing(false);
      }
    },
    [revokeResults]
  );

  const handleFilesSelected = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const imageFiles = Array.from(incoming).filter((file) =>
      file.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      toast.error("Pilih berkas gambar (JPG, PNG, WebP, GIF, atau AVIF).");
      return;
    }

    const updated = [...sourceFiles, ...imageFiles];
    setSourceFiles(updated);
    void processFiles(updated, outputMime, quality, Number(maxDimension));
  };

  const handleReprocess = () => {
    if (sourceFiles.length === 0) return;
    void processFiles(sourceFiles, outputMime, quality, Number(maxDimension));
    toast.success("Gambar dikompres ulang dengan pengaturan baru.");
  };

  const handleClearAll = () => {
    revokeResults(results);
    setResults([]);
    setSourceFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownloadOne = (item: OptimizedImageResult) => {
    const link = document.createElement("a");
    link.href = item.previewUrl;
    link.download = item.outputName;
    link.click();
  };

  const totals = React.useMemo(() => {
    const original = results.reduce((sum, item) => sum + item.originalSize, 0);
    const optimized = results.reduce(
      (sum, item) => sum + item.optimizedSize,
      0
    );
    const savedPercent =
      original > 0 ? Math.round(((original - optimized) / original) * 100) : 0;
    return { original, optimized, savedPercent };
  }, [results]);

  return (
    <div className="flex flex-col gap-6">
      {/* Controls & Dropzone */}
      <Card className="rounded-3xl shadow-xs">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">Pengaturan Kompresi &amp; Format</CardTitle>
            <CardDescription>
              Diproses 100% di browser lewat Canvas API — metadata EXIF otomatis
              dihapus.
            </CardDescription>
          </div>
          <Badge variant="secondary" className="w-fit font-mono text-[11px]">
            100% Browser
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label>Format Keluaran</Label>
              <ToggleGroup
                value={[outputMime]}
                onValueChange={(vals) => {
                  const next = vals[0] as OutputImageMime | undefined;
                  if (next) setOutputMime(next);
                }}
                variant="outline"
                size="sm"
                className="justify-start"
              >
                <ToggleGroupItem value="image/webp">WebP</ToggleGroupItem>
                <ToggleGroupItem value="image/jpeg">JPG</ToggleGroupItem>
                <ToggleGroupItem value="image/png">PNG</ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="quality-range">Kualitas Kompresi</Label>
                <span className="font-mono text-xs font-medium">
                  {outputMime === "image/png" ? "Lossless" : `${quality}%`}
                </span>
              </div>
              <input
                id="quality-range"
                type="range"
                min={10}
                max={100}
                step={5}
                disabled={outputMime === "image/png"}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-brand-espresso disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Batas Dimensi Maksimal</Label>
              <ToggleGroup
                value={[maxDimension]}
                onValueChange={(vals) => {
                  const next = vals[0];
                  if (next) setMaxDimension(next);
                }}
                variant="outline"
                size="sm"
                className="flex-wrap justify-start"
              >
                {MAX_DIMENSION_OPTIONS.map((opt) => (
                  <ToggleGroupItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>

          <Separator />

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              isDragging
                ? "border-brand-espresso bg-secondary/70"
                : "border-border bg-muted/30 hover:bg-muted/50"
            }`}
          >
            <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-brand-espresso">
              <UploadCloudIcon aria-hidden="true" className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">
                Seret &amp; lepas gambar di sini, atau pilih dari perangkat
              </p>
              <p className="text-xs text-muted-foreground">
                Mendukung JPG, PNG, WebP, GIF, dan AVIF (bisa lebih dari 1 berkas)
              </p>
            </div>
            <input
              ref={fileInputRef}
              id="image-upload-input"
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Button
                type="button"
                className="rounded-xl"
                onClick={() => fileInputRef.current?.click()}
              >
                Pilih Gambar
              </Button>
              {sourceFiles.length > 0 && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-xl"
                    disabled={isProcessing}
                    onClick={handleReprocess}
                  >
                    {isProcessing ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <RefreshCwIcon data-icon="inline-start" />
                    )}
                    Terapkan Ulang Pengaturan
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-xl text-destructive hover:text-destructive"
                    onClick={handleClearAll}
                  >
                    <Trash2Icon data-icon="inline-start" />
                    Bersihkan
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 ? (
        <Card className="rounded-3xl shadow-xs">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">
                Hasil Optimasi ({results.length} gambar)
              </CardTitle>
              <CardDescription role="status" aria-live="polite">
                Total: {formatBytes(totals.original)} →{" "}
                <strong className="text-foreground">
                  {formatBytes(totals.optimized)}
                </strong>{" "}
                ({totals.savedPercent >= 0 ? `hemat ${totals.savedPercent}%` : `+${Math.abs(totals.savedPercent)}%`})
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {results.map((item) => {
              const delta =
                item.originalSize > 0
                  ? Math.round(
                      ((item.originalSize - item.optimizedSize) /
                        item.originalSize) *
                        100
                    )
                  : 0;

              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-3.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={`Pratinjau ${item.outputName}`}
                    className="size-16 shrink-0 rounded-xl border border-border/60 object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate text-sm font-medium">
                      {item.outputName}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {item.outputWidth}×{item.outputHeight} ·{" "}
                      {formatBytes(item.originalSize)} →{" "}
                      {formatBytes(item.optimizedSize)}
                    </p>
                    <Badge
                      variant={delta > 0 ? "secondary" : "outline"}
                      className="w-fit text-[11px]"
                    >
                      {delta >= 0 ? `Hemat ${delta}%` : `Lebih besar ${Math.abs(delta)}%`}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="shrink-0 rounded-xl"
                    aria-label={`Unduh ${item.outputName}`}
                    onClick={() => handleDownloadOne(item)}
                  >
                    <DownloadIcon data-icon="inline-start" />
                    Unduh
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-3xl">
          <CardContent className="p-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ImageIcon />
                </EmptyMedia>
                <EmptyTitle>Belum ada gambar dipilih</EmptyTitle>
                <EmptyDescription>
                  Unggah satu atau beberapa gambar di atas untuk melihat
                  perbandingan ukuran dan mengunduh hasilnya.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
