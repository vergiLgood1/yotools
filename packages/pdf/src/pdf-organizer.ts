import { degrees, PDFDocument } from "pdf-lib";

export interface PdfPageEdit {
  sourceIndex: number | null;
  rotation?: number;
}

export interface PdfCropMarginsMm {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface OrganizePdfOptions {
  edits: PdfPageEdit[];
  crop?: PdfCropMarginsMm;
}

const MM_TO_PT = 72 / 25.4;
const A4_SIZE: [number, number] = [595.28, 841.89];

export async function organizePdfBuffer(
  buffer: ArrayBuffer,
  options: OrganizePdfOptions
): Promise<Uint8Array> {
  const { edits, crop } = options;
  if (edits.length === 0) {
    throw new Error("Minimal sisakan 1 halaman pada dokumen.");
  }

  const source = await PDFDocument.load(buffer);
  const output = await PDFDocument.create();

  for (const edit of edits) {
    if (edit.sourceIndex === null) {
      output.addPage(A4_SIZE);
      continue;
    }

    if (
      !Number.isInteger(edit.sourceIndex) ||
      edit.sourceIndex < 0 ||
      edit.sourceIndex >= source.getPageCount()
    ) {
      throw new Error("Indeks halaman sumber tidak valid.");
    }

    const [page] = await output.copyPages(source, [edit.sourceIndex]);
    const currentRotation = page.getRotation().angle;
    const rotationDelta = edit.rotation ?? 0;
    page.setRotation(
      degrees(((currentRotation + rotationDelta) % 360 + 360) % 360)
    );

    if (crop) {
      const { width, height } = page.getSize();
      const top = Math.max(0, crop.top) * MM_TO_PT;
      const right = Math.max(0, crop.right) * MM_TO_PT;
      const bottom = Math.max(0, crop.bottom) * MM_TO_PT;
      const left = Math.max(0, crop.left) * MM_TO_PT;
      const cropWidth = width - left - right;
      const cropHeight = height - top - bottom;
      if (cropWidth < 18 || cropHeight < 18) {
        throw new Error(
          "Margin crop terlalu besar untuk ukuran halaman PDF."
        );
      }
      page.setCropBox(left, bottom, cropWidth, cropHeight);
      page.setTrimBox(left, bottom, cropWidth, cropHeight);
    }

    output.addPage(page);
  }

  return output.save({ useObjectStreams: true });
}
