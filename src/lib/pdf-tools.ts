import { PDFDocument } from "pdf-lib";

export function parsePageRanges(rawInput: string, totalPages: number): number[] {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Masukkan nomor atau rentang halaman (contoh: 1-3, 5).");
  }

  const selected = new Set<number>();
  const parts = trimmed.split(",").map((part) => part.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr, ...rest] = part.split("-").map((s) => s.trim());
      if (rest.length > 0 || !startStr || !endStr) {
        throw new Error(`Rentang halaman "${part}" tidak valid.`);
      }
      const start = Number(startStr);
      const end = Number(endStr);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end < start ||
        end > totalPages
      ) {
        throw new Error(
          `Rentang "${part}" di luar batas halaman (1–${totalPages}).`
        );
      }
      for (let page = start; page <= end; page += 1) {
        selected.add(page - 1);
      }
    } else {
      const page = Number(part);
      if (!Number.isInteger(page) || page < 1 || page > totalPages) {
        throw new Error(
          `Halaman "${part}" tidak valid (tersedia 1–${totalPages}).`
        );
      }
      selected.add(page - 1);
    }
  }

  if (selected.size === 0) {
    throw new Error("Tidak ada halaman valid yang dipilih.");
  }

  return Array.from(selected).sort((a, b) => a - b);
}

export async function mergePdfBuffers(buffers: ArrayBuffer[]): Promise<Uint8Array> {
  if (buffers.length < 2) {
    throw new Error("Pilih minimal 2 berkas PDF untuk digabungkan.");
  }

  const merged = await PDFDocument.create();

  for (const buffer of buffers) {
    const doc = await PDFDocument.load(buffer);
    const copiedPages = await merged.copyPages(doc, doc.getPageIndices());
    for (const page of copiedPages) {
      merged.addPage(page);
    }
  }

  return merged.save({ useObjectStreams: true });
}

export async function extractPdfPages(
  buffer: ArrayBuffer,
  rangeInput: string
): Promise<{ bytes: Uint8Array; pageCount: number; totalSourcePages: number }> {
  const source = await PDFDocument.load(buffer);
  const totalSourcePages = source.getPageCount();
  const indices = parsePageRanges(rangeInput, totalSourcePages);

  const output = await PDFDocument.create();
  const copiedPages = await output.copyPages(source, indices);
  for (const page of copiedPages) {
    output.addPage(page);
  }

  const bytes = await output.save({ useObjectStreams: true });
  return { bytes, pageCount: indices.length, totalSourcePages };
}

export async function optimizePdfBuffer(
  buffer: ArrayBuffer
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const doc = await PDFDocument.load(buffer);
  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setProducer("YoTools PDF Toolkit");
  doc.setCreator("YoTools");

  const bytes = await doc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  return { bytes, pageCount: doc.getPageCount() };
}

export async function imagesToPdf(
  images: Array<{ bytes: ArrayBuffer; mimeType: string }>
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error("Pilih minimal 1 gambar JPG atau PNG.");
  }

  const doc = await PDFDocument.create();

  for (const img of images) {
    const embedded =
      img.mimeType === "image/png"
        ? await doc.embedPng(img.bytes)
        : await doc.embedJpg(img.bytes);

    const { width, height } = embedded.scale(1);
    const page = doc.addPage([width, height]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  return doc.save({ useObjectStreams: true });
}
