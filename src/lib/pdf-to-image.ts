import { zipSync } from "fflate";

export type PdfImageFormat = "png" | "jpeg";

export interface PdfRenderResult {
  pageNumber: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  size: number;
}

export interface RenderPdfPagesOptions {
  pdfBytes: Uint8Array | ArrayBuffer;
  pageIndices: number[];
  baseName: string;
  totalPages: number;
  format: PdfImageFormat;
  dpi: number;
  onProgress?: (completed: number, total: number) => void;
}

const PDF_WORKER_SRC = "/pdf.worker.min.mjs";
const MAX_CANVAS_SIDE = 16384;

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

function loadPdfJs() {
  if (typeof window === "undefined") {
    throw new Error("Konversi PDF ke gambar hanya dapat dijalankan di browser.");
  }

  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;
      return pdfjs;
    });
  }

  return pdfjsPromise;
}

function normalizePdfError(error: unknown): Error {
  if (error && typeof error === "object" && "name" in error) {
    const name = String((error as { name?: string }).name);
    if (name === "PasswordException") {
      return new Error("PDF terenkripsi. Buka kunci berkas terlebih dahulu.");
    }
    if (name === "InvalidPDFException") {
      return new Error("Berkas PDF tidak valid atau rusak.");
    }
  }

  if (error instanceof Error) return error;
  return new Error("Gagal mengonversi halaman PDF menjadi gambar.");
}

export function buildPdfImageFilename(
  originalName: string,
  pageNumber: number,
  totalPages: number,
  format: PdfImageFormat
): string {
  const base =
    originalName
      .replace(/\.[^.]+$/, "")
      .replace(/[\r\n\t\0<>:"/\\|?*]+/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "dokumen";
  const digits = Math.max(2, String(totalPages).length);
  const paddedPage = String(pageNumber).padStart(digits, "0");
  return `${base}-hal-${paddedPage}.${format === "png" ? "png" : "jpg"}`;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Browser gagal membuat berkas gambar."));
        }
      },
      mimeType,
      quality
    );
  });
}

export async function renderPdfPages(
  options: RenderPdfPagesOptions
): Promise<PdfRenderResult[]> {
  const {
    pdfBytes,
    pageIndices,
    baseName,
    totalPages,
    format,
    dpi,
    onProgress,
  } = options;

  if (pageIndices.length === 0) {
    throw new Error("Tidak ada halaman yang dipilih untuk dikonversi.");
  }

  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data:
      pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes),
    disableWorkerRendering: true,
  });

  let pdf;
  try {
    pdf = await loadingTask.promise;
  } catch (error) {
    await loadingTask.destroy().catch(() => undefined);
    throw normalizePdfError(error);
  }

  const results: PdfRenderResult[] = [];
  const mimeType = format === "png" ? "image/png" : "image/jpeg";

  try {
    for (let index = 0; index < pageIndices.length; index += 1) {
      const pageNumber = pageIndices[index] + 1;
      const page = await pdf.getPage(pageNumber);

      try {
        const baseViewport = page.getViewport({ scale: 1 });
        const requestedScale = dpi / 72;
        const maxScale = Math.min(
          MAX_CANVAS_SIDE / baseViewport.width,
          MAX_CANVAS_SIDE / baseViewport.height
        );
        const viewport = page.getViewport({
          scale: Math.min(requestedScale, maxScale),
        });

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));

        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Browser tidak mendukung Canvas 2D context.");
        }

        const renderTask = page.render({
          canvas,
          viewport,
          background: format === "jpeg" ? "#ffffff" : undefined,
        });
        await renderTask.promise;

        const blob = await canvasToBlob(
          canvas,
          mimeType,
          format === "jpeg" ? 0.92 : undefined
        );
        const filename = buildPdfImageFilename(
          baseName,
          pageNumber,
          totalPages,
          format
        );

        results.push({
          pageNumber,
          filename,
          blob,
          previewUrl: URL.createObjectURL(blob),
          width: canvas.width,
          height: canvas.height,
          size: blob.size,
        });
      } finally {
        page.cleanup();
      }

      onProgress?.(index + 1, pageIndices.length);
    }

    return results;
  } catch (error) {
    for (const result of results) {
      URL.revokeObjectURL(result.previewUrl);
    }
    throw normalizePdfError(error);
  } finally {
    await loadingTask.destroy();
  }
}

export async function buildPdfImagesZip(
  items: Array<{ filename: string; blob: Blob }>
): Promise<Blob> {
  if (items.length === 0) {
    throw new Error("Tidak ada gambar untuk diarsipkan.");
  }

  const files: Record<string, Uint8Array> = {};
  for (const item of items) {
    files[item.filename] = new Uint8Array(await item.blob.arrayBuffer());
  }

  const zipped = zipSync(files, { level: 0 });
  const bytes = new Uint8Array(zipped.byteLength);
  bytes.set(zipped);

  return new Blob([bytes], { type: "application/zip" });
}
