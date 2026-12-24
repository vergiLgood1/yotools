"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DownloadIcon,
  PlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  RotateCwIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { recordToolUsage } from "@/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadBytes,
} from "@/lib/client-download";
import { formatBytes } from "@/lib/image-optimizer";
import { organizePdfBuffer } from "@/lib/pdf-organizer";
import {
  renderPdfThumbnails,
  type PdfThumbnail,
} from "@/lib/pdf-render";

interface OrganizerPage {
  id: string;
  sourceIndex: number | null;
  rotation: number;
}

export function PdfOrganizerTab() {
  const [file, setFile] = React.useState<File | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);
  const [pages, setPages] = React.useState<OrganizerPage[]>([]);
  const [thumbnails, setThumbnails] = React.useState<PdfThumbnail[]>([]);
  const [crop, setCrop] = React.useState({
    top: "0",
    right: "0",
    bottom: "0",
    left: "0",
  });
  const [isLoading, setIsLoading] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);

  React.useEffect(() => {
    return () => {
      for (const thumb of thumbnails) {
        URL.revokeObjectURL(thumb.previewUrl);
      }
    };
  }, [thumbnails]);

  const handleSelectFile = async (incoming: FileList | null) => {
    const selected = incoming?.[0];
    if (!selected) return;

    setIsLoading(true);
    try {
      const buffer = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buffer);
      const count = doc.getPageCount();
      const initialPages: OrganizerPage[] = Array.from(
        { length: count },
        (_, index) => ({
          id: `source-${index}`,
          sourceIndex: index,
          rotation: 0,
        })
      );

      setFile(selected);
      setTotalPages(count);
      setPages(initialPages);
      setCrop({ top: "0", right: "0", bottom: "0", left: "0" });
      setThumbnails([]);

      const thumbs = await renderPdfThumbnails(
        new Uint8Array(buffer),
        initialPages.map((page) => page.sourceIndex as number)
      );
      setThumbnails(thumbs);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Berkas PDF tidak dapat dibaca atau terenkripsi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const rotatePage = (index: number, delta: number) => {
    setPages((prev) =>
      prev.map((page, idx) =>
        idx === index
          ? { ...page, rotation: (page.rotation + delta + 360) % 360 }
          : page
      )
    );
  };

  const movePage = (index: number, direction: -1 | 1) => {
    setPages((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removePage = (index: number) => {
    setPages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addBlankPage = () => {
    setPages((prev) => [
      ...prev,
      {
        id: `blank-${crypto.randomUUID()}`,
        sourceIndex: null,
        rotation: 0,
      },
    ]);
  };

  const resetPages = () => {
    if (!totalPages) return;
    setPages(
      Array.from({ length: totalPages }, (_, index) => ({
        id: `source-${index}`,
        sourceIndex: index,
        rotation: 0,
      }))
    );
    setCrop({ top: "0", right: "0", bottom: "0", left: "0" });
  };

  const handleSubmit = async () => {
    if (!file || pages.length === 0) return;
    setIsBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const margins = {
        top: Number(crop.top) || 0,
        right: Number(crop.right) || 0,
        bottom: Number(crop.bottom) || 0,
        left: Number(crop.left) || 0,
      };
      if (Object.values(margins).some((value) => value < 0)) {
        throw new Error("Margin crop tidak boleh negatif.");
      }
      const hasCrop = Object.values(margins).some((value) => value > 0);
      const bytes = await organizePdfBuffer(buffer, {
        edits: pages.map((page) => ({
          sourceIndex: page.sourceIndex,
          rotation: page.rotation,
        })),
        crop: hasCrop ? margins : undefined,
      });
      downloadBytes(
        bytes,
        `${buildBaseFilename(file.name, "dokumen")}-organized.pdf`,
        "application/pdf"
      );
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: pages.length,
        feature: "pdf:organize",
      });
      toast.success(`${pages.length} halaman berhasil disusun ulang.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengatur halaman PDF."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const thumbBySource = React.useMemo(() => {
    const map = new Map<number, PdfThumbnail>();
    for (const thumb of thumbnails) {
      map.set(thumb.pageNumber - 1, thumb);
    }
    return map;
  }, [thumbnails]);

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
              {file ? file.name : "Pilih PDF untuk mengatur halaman"}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalPages !== null
                ? `${totalPages} halaman sumber · ubah urutan, putar, hapus, crop`
                : "Hapus, putar, urutkan, crop, dan tambah halaman kosong."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-organize-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          {file ? "Ganti PDF" : "Pilih PDF"}
          <input
            id="pdf-organize-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => handleSelectFile(e.target.files)}
          />
        </Label>
      </div>

      {file && (
        <>
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/80 bg-muted/20 p-4 sm:grid-cols-4">
            {(
              [
                ["top", "Atas"],
                ["right", "Kanan"],
                ["bottom", "Bawah"],
                ["left", "Kiri"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex flex-col gap-1.5">
                <Label htmlFor={`crop-${key}`} className="text-xs">
                  Crop {label} (mm)
                </Label>
                <Input
                  id={`crop-${key}`}
                  type="number"
                  min={0}
                  step={1}
                  value={crop[key]}
                  onChange={(e) =>
                    setCrop((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="h-9 rounded-xl font-mono"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                onClick={addBlankPage}
              >
                <PlusIcon data-icon="inline-start" />
                Halaman Kosong
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="rounded-xl"
                onClick={resetPages}
              >
                <RefreshCwIcon data-icon="inline-start" />
                Reset
              </Button>
            </div>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {pages.length} halaman
            </Badge>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-muted/20 p-10 text-sm text-muted-foreground">
              <Spinner />
              Merender pratinjau halaman...
            </div>
          ) : pages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
              Semua halaman dihapus. Tambahkan halaman kosong atau reset.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {pages.map((page, index) => {
                const thumb =
                  page.sourceIndex !== null
                    ? thumbBySource.get(page.sourceIndex)
                    : undefined;
                return (
                  <div
                    key={page.id}
                    className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-card p-2.5"
                  >
                    <div className="flex h-36 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-white">
                      {page.sourceIndex === null ? (
                        <span className="text-xs text-muted-foreground">
                          Halaman kosong
                        </span>
                      ) : thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb.previewUrl}
                          alt={`Pratinjau halaman ${index + 1}`}
                          style={{ transform: `rotate(${page.rotation}deg)` }}
                          className="max-h-full max-w-full object-contain transition-transform"
                        />
                      ) : (
                        <Spinner />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-medium">
                        {index + 1}.
                        {page.sourceIndex === null
                          ? " Baru"
                          : ` Hal. ${page.sourceIndex + 1}`}
                      </span>
                      {page.rotation !== 0 && (
                        <Badge variant="outline" className="text-[10px]">
                          {page.rotation}°
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-0.5">
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={index === 0}
                        aria-label="Pindah halaman ke atas"
                        onClick={() => movePage(index, -1)}
                      >
                        <ArrowUpIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Putar halaman ke kiri"
                        onClick={() => rotatePage(index, -90)}
                      >
                        <RotateCcwIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Putar halaman ke kanan"
                        onClick={() => rotatePage(index, 90)}
                      >
                        <RotateCwIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={index === pages.length - 1}
                        aria-label="Pindah halaman ke bawah"
                        onClick={() => movePage(index, 1)}
                      >
                        <ArrowDownIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Hapus halaman"
                        onClick={() => removePage(index)}
                      >
                        <Trash2Icon className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
            <p className="font-mono text-xs text-muted-foreground">
              {file.name} · {formatBytes(file.size)}
            </p>
            <Button
              type="button"
              disabled={isBusy || pages.length === 0}
              className="rounded-xl"
              onClick={handleSubmit}
            >
              {isBusy ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <DownloadIcon data-icon="inline-start" />
              )}
              Simpan &amp; Unduh PDF ({pages.length} halaman)
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
