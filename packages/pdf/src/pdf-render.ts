const PDF_WORKER_SRC = "/pdf.worker.min.mjs";

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

export function loadPdfJs() {
  if (typeof window === "undefined") {
    throw new Error("Pemrosesan PDF hanya dapat dijalankan di browser.");
  }

  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;
      return pdfjs;
    });
  }

  return pdfjsPromise;
}

export function normalizePdfError(error: unknown): Error {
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
  return new Error("Gagal memproses berkas PDF.");
}

export interface PdfThumbnail {
  pageNumber: number;
  previewUrl: string;
  width: number;
  height: number;
}

export async function renderPdfThumbnails(
  pdfBytes: Uint8Array | ArrayBuffer,
  pageIndices: number[],
  options: { maxWidth?: number; maxHeight?: number } = {}
): Promise<PdfThumbnail[]> {
  if (pageIndices.length === 0) return [];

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

  const maxWidth = options.maxWidth ?? 180;
  const maxHeight = options.maxHeight ?? 240;
  const thumbs: PdfThumbnail[] = [];

  try {
    for (const pageIndex of pageIndices) {
      const pageNumber = pageIndex + 1;
      const page = await pdf.getPage(pageNumber);
      try {
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(
          maxWidth / baseViewport.width,
          maxHeight / baseViewport.height
        );
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Browser tidak mendukung Canvas 2D context.");
        }

        await page.render({
          canvas,
          viewport,
          background: "#ffffff",
        }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (result) => {
              if (result) resolve(result);
              else reject(new Error("Browser gagal membuat pratinjau halaman."));
            },
            "image/jpeg",
            0.82
          );
        });

        thumbs.push({
          pageNumber,
          previewUrl: URL.createObjectURL(blob),
          width: canvas.width,
          height: canvas.height,
        });
      } finally {
        page.cleanup();
      }
    }

    return thumbs;
  } catch (error) {
    for (const thumb of thumbs) URL.revokeObjectURL(thumb.previewUrl);
    throw normalizePdfError(error);
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}
