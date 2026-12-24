import { PDFDocument } from "pdf-lib";
import { loadPdfJs, normalizePdfError } from "./pdf-render";

export interface CompressPdfOptions {
  dpi: number;
  quality: number;
  onProgress?: (completed: number, total: number) => void;
}

export interface CompressPdfResult {
  bytes: Uint8Array;
  pageCount: number;
}

const MAX_CANVAS_SIDE = 8192;

export async function compressPdfByRasterizing(
  buffer: ArrayBuffer,
  options: CompressPdfOptions
): Promise<CompressPdfResult> {
  const dpi = Math.min(300, Math.max(48, options.dpi));
  const quality = Math.min(0.95, Math.max(0.2, options.quality));
  const pdfjs = await loadPdfJs();

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    disableWorkerRendering: true,
  });

  let pdf;
  try {
    pdf = await loadingTask.promise;
  } catch (error) {
    await loadingTask.destroy().catch(() => undefined);
    throw normalizePdfError(error);
  }

  try {
    const total = pdf.numPages;
    const output = await PDFDocument.create();

    for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      try {
        const baseViewport = page.getViewport({ scale: 1 });
        const requestedScale = dpi / 72;
        const maxScale = Math.min(
          MAX_CANVAS_SIDE / baseViewport.width,
          MAX_CANVAS_SIDE / baseViewport.height
        );
        const scale = Math.min(requestedScale, maxScale);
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
              else reject(new Error("Browser gagal mengompres halaman PDF."));
            },
            "image/jpeg",
            quality
          );
        });

        const jpegBytes = new Uint8Array(await blob.arrayBuffer());
        const embedded = await output.embedJpg(jpegBytes);
        const outPage = output.addPage([
          baseViewport.width,
          baseViewport.height,
        ]);
        outPage.drawImage(embedded, {
          x: 0,
          y: 0,
          width: baseViewport.width,
          height: baseViewport.height,
        });

        canvas.width = 0;
        canvas.height = 0;
        options.onProgress?.(pageNumber, total);
      } finally {
        page.cleanup();
      }
    }

    const bytes = await output.save({ useObjectStreams: true });
    return { bytes, pageCount: total };
  } catch (error) {
    throw normalizePdfError(error);
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}
