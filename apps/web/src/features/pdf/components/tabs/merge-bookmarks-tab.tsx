"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BookmarkIcon,
  FileTextIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Spinner } from "@/shared/components/ui/spinner";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadBytes,
} from "../../lib/client-download";
import { formatBytes } from "@yotools/shared";
import { mergePdfsWithBookmarks, renderPdfThumbnails } from "@yotools/pdf";

interface MergeBookmarkItem {
  id: string;
  file: File;
  title: string;
  pageCount: number;
  previewUrl: string | null;
}

interface MergeBookmarkResult {
  filename: string;
  pageCount: number;
  bookmarkCount: number;
  size: number;
}

export function PdfMergeBookmarksTab() {
  const [items, setItems] = React.useState<MergeBookmarkItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const [result, setResult] = React.useState<MergeBookmarkResult | null>(null);
  const itemsRef = React.useRef(items);

  React.useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  React.useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const handleAddFiles = async (incoming: FileList | null) => {
    if (!incoming) return;
    const pdfs = Array.from(incoming).filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );
    if (pdfs.length === 0) {
      toast.error("Pilih berkas berformat PDF.");
      return;
    }

    setIsLoading(true);
    setResult(null);
    const created: MergeBookmarkItem[] = [];

    for (const file of pdfs) {
      try {
        const buffer = await file.arrayBuffer();
        const doc = await PDFDocument.load(buffer);
        const pageCount = doc.getPageCount();
        if (pageCount === 0) {
          toast.error(`${file.name} tidak memiliki halaman.`);
          continue;
        }
        const thumbs = await renderPdfThumbnails(
          new Uint8Array(buffer),
          [0],
          { maxWidth: 150, maxHeight: 190 }
        );
        created.push({
          id: crypto.randomUUID(),
          file,
          title: file.name.replace(/\.pdf$/i, ""),
          pageCount,
          previewUrl: thumbs[0]?.previewUrl ?? null,
        });
      } catch {
        toast.error(`${file.name} tidak dapat dibaca atau terenkripsi.`);
      }
    }

    if (created.length > 0) {
      setItems((prev) => [...prev, ...created]);
    }
    setIsLoading(false);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setResult(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const removed = prev.find((item) => item.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
    setResult(null);
  };

  const updateTitle = (id: string, title: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, title } : item))
    );
    setResult(null);
  };

  const handleSubmit = async () => {
    if (items.length === 0) return;
    setIsBusy(true);
    try {
      const inputs = await Promise.all(
        items.map(async (item) => ({
          bytes: await item.file.arrayBuffer(),
          title: item.title.trim() || item.file.name.replace(/\.pdf$/i, ""),
        }))
      );
      const merged = await mergePdfsWithBookmarks(inputs);
      const filename = `${buildBaseFilename(items[0].file.name, "dokumen")}-gabungan.pdf`;
      downloadBytes(merged.bytes, filename, "application/pdf");
      setResult({
        filename,
        pageCount: merged.pageCount,
        bookmarkCount: merged.bookmarkCount,
        size: merged.bytes.byteLength,
      });
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: merged.pageCount,
        feature: "pdf:merge-bookmarks",
      });
      toast.success(
        `${merged.pageCount} halaman digabung dengan ${merged.bookmarkCount} bookmark.`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menggabungkan PDF."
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
              Gabung PDF dengan pratinjau &amp; bookmark
            </p>
            <p className="text-xs text-muted-foreground">
              Setiap berkas menjadi satu bookmark di panel navigasi PDF hasil.
              Semua halaman ditempatkan dalam wadah A4.
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-merge-bookmarks-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          + Tambah PDF
          <input
            id="pdf-merge-bookmarks-input"
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="sr-only"
            onChange={(e) => {
              void handleAddFiles(e.target.files);
              e.currentTarget.value = "";
            }}
          />
        </Label>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-muted/20 p-10 text-sm text-muted-foreground">
          <Spinner />
          Membuat pratinjau halaman pertama...
        </div>
      )}

      {items.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border border-border/80 bg-card p-3"
              >
                <div className="flex h-32 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-white">
                  {item.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.previewUrl}
                      alt={`Pratinjau halaman pertama ${item.file.name}`}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <FileTextIcon className="size-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {index + 1} · {item.pageCount} hal.
                    </Badge>
                    <div className="flex items-center gap-0.5">
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={index === 0}
                        aria-label={`Pindahkan ${item.file.name} ke atas`}
                        onClick={() => moveItem(index, -1)}
                      >
                        <ArrowUpIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={index === items.length - 1}
                        aria-label={`Pindahkan ${item.file.name} ke bawah`}
                        onClick={() => moveItem(index, 1)}
                      >
                        <ArrowDownIcon className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Hapus ${item.file.name}`}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2Icon className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label
                      htmlFor={`merge-bookmark-title-${item.id}`}
                      className="text-[11px] text-muted-foreground"
                    >
                      Judul Bookmark
                    </Label>
                    <Input
                      id={`merge-bookmark-title-${item.id}`}
                      value={item.title}
                      onChange={(e) => updateTitle(item.id, e.target.value)}
                      placeholder="Judul bab / dokumen"
                      className="h-8 rounded-lg text-xs"
                    />
                  </div>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    {item.file.name} · {formatBytes(item.file.size)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {result && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-muted/30 p-4"
            >
              <div>
                <p className="text-sm font-medium">{result.filename}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {result.pageCount} halaman · {result.bookmarkCount} bookmark ·{" "}
                  {formatBytes(result.size)}
                </p>
              </div>
              <Badge variant="secondary">Selesai &amp; Diunduh</Badge>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                for (const item of items) {
                  if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
                }
                setItems([]);
                setResult(null);
              }}
            >
              Bersihkan Daftar
            </Button>
            <Button
              type="button"
              disabled={isBusy || items.length === 0}
              className="rounded-xl"
              onClick={handleSubmit}
            >
              {isBusy ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <BookmarkIcon data-icon="inline-start" />
              )}
              Gabung &amp; Unduh ({items.length} PDF)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
