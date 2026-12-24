import {
  degrees,
  PDFDocument,
  rgb,
  StandardFonts,
} from "pdf-lib";

export interface WatermarkAndNumbersOptions {
  watermarkText?: string;
  watermarkOpacity?: number;
  watermarkFontSize?: number;
  watermarkAngle?: number;
  pageNumberFormat?: string;
  pageNumberFontSize?: number;
  startNumber?: number;
  pageIndices?: number[];
}

export interface SignPdfOptions {
  signaturePng: Uint8Array | ArrayBuffer;
  pageIndex: number;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export async function addWatermarkAndPageNumbers(
  buffer: ArrayBuffer,
  options: WatermarkAndNumbersOptions
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(buffer);
  const pages = doc.getPages();
  const totalPages = pages.length;
  const watermarkText = options.watermarkText?.trim() ?? "";
  const pageNumberFormat = options.pageNumberFormat?.trim() ?? "";

  if (!watermarkText && !pageNumberFormat) {
    throw new Error("Isi teks watermark atau format nomor halaman.");
  }

  if (totalPages === 0) {
    throw new Error("PDF tidak memiliki halaman.");
  }

  const pageIndices =
    options.pageIndices && options.pageIndices.length > 0
      ? options.pageIndices
      : pages.map((_, index) => index);

  for (const pageIndex of pageIndices) {
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= totalPages) {
      throw new Error("Indeks halaman tidak valid.");
    }
  }

  const watermarkFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const numberFont = await doc.embedFont(StandardFonts.Helvetica);
  const watermarkSize = clamp(options.watermarkFontSize ?? 56, 8, 200);
  const watermarkOpacity = clamp(options.watermarkOpacity ?? 0.16, 0.02, 0.8);
  const watermarkAngle = clamp(options.watermarkAngle ?? -35, -90, 90);
  const numberSize = clamp(options.pageNumberFontSize ?? 11, 6, 36);
  const startNumber = Math.max(1, Math.round(options.startNumber ?? 1));

  for (let order = 0; order < pageIndices.length; order += 1) {
    const pageIndex = pageIndices[order];
    const page = pages[pageIndex];
    const { width, height } = page.getSize();

    if (watermarkText) {
      const textWidth = watermarkFont.widthOfTextAtSize(
        watermarkText,
        watermarkSize
      );
      const radians = (watermarkAngle * Math.PI) / 180;
      const x = width / 2 - (textWidth / 2) * Math.cos(radians);
      const y =
        height / 2 - (textWidth / 2) * Math.sin(radians) - watermarkSize * 0.35;

      page.drawText(watermarkText, {
        x,
        y,
        size: watermarkSize,
        font: watermarkFont,
        color: rgb(0.35, 0.35, 0.35),
        opacity: watermarkOpacity,
        rotate: degrees(watermarkAngle),
      });
    }

    if (pageNumberFormat) {
      const label = pageNumberFormat
        .replace(/\{n\}/g, String(startNumber + order))
        .replace(/\{total\}/g, String(totalPages));
      const textWidth = numberFont.widthOfTextAtSize(label, numberSize);
      page.drawText(label, {
        x: Math.max(12, (width - textWidth) / 2),
        y: 20,
        size: numberSize,
        font: numberFont,
        color: rgb(0.28, 0.28, 0.28),
        opacity: 0.9,
      });
    }
  }

  return doc.save({ useObjectStreams: true });
}

export async function signPdfBuffer(
  buffer: ArrayBuffer,
  options: SignPdfOptions
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(buffer);
  const pages = doc.getPages();
  if (
    !Number.isInteger(options.pageIndex) ||
    options.pageIndex < 0 ||
    options.pageIndex >= pages.length
  ) {
    throw new Error("Halaman tujuan tanda tangan tidak valid.");
  }

  const page = pages[options.pageIndex];
  const { width: pageWidth, height: pageHeight } = page.getSize();
  const image = await doc.embedPng(options.signaturePng);

  const widthPercent = clamp(options.widthPercent, 5, 100);
  const targetWidth = Math.min(
    pageWidth,
    Math.max(20, (pageWidth * widthPercent) / 100)
  );
  const scale = targetWidth / image.width;
  const targetHeight = image.height * scale;

  const xPercent = clamp(options.xPercent, 0, 100);
  const yPercent = clamp(options.yPercent, 0, 100);
  const rawX = (pageWidth * xPercent) / 100;
  const rawY = pageHeight - (pageHeight * yPercent) / 100 - targetHeight;
  const x = clamp(rawX, 0, Math.max(0, pageWidth - targetWidth));
  const y = clamp(rawY, 0, Math.max(0, pageHeight - targetHeight));

  page.drawImage(image, {
    x,
    y,
    width: targetWidth,
    height: targetHeight,
  });

  return doc.save({ useObjectStreams: true });
}
