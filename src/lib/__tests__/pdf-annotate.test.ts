import { describe, expect, it } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { addWatermarkAndPageNumbers, signPdfBuffer } from "../pdf-annotate";

async function createPdf(pageCount: number): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) {
    doc.addPage([400, 500]);
  }
  const bytes = await doc.save();
  return bytes.slice().buffer;
}

const ONE_PIXEL_PNG = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
  ),
  (char) => char.charCodeAt(0)
);

describe("PDF annotation helpers", () => {
  it("adds watermark and page numbers to selected pages", async () => {
    const input = await createPdf(3);
    const bytes = await addWatermarkAndPageNumbers(input, {
      watermarkText: "RAHASIA",
      watermarkOpacity: 0.2,
      watermarkFontSize: 48,
      watermarkAngle: -30,
      pageNumberFormat: "{n} / {total}",
      pageNumberFontSize: 10,
      startNumber: 5,
      pageIndices: [0, 2],
    });

    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(3);
    expect(bytes.byteLength).toBeGreaterThan(100);
  });

  it("validates annotation input", async () => {
    const input = await createPdf(1);
    await expect(
      addWatermarkAndPageNumbers(input, {
        watermarkText: " ",
        pageNumberFormat: "",
      })
    ).rejects.toThrow("Isi teks watermark atau format nomor halaman");
    await expect(
      addWatermarkAndPageNumbers(input, {
        watermarkText: "X",
        pageIndices: [4],
      })
    ).rejects.toThrow("Indeks halaman tidak valid");
  });

  it("embeds a PNG signature on the target page", async () => {
    const input = await createPdf(2);
    const bytes = await signPdfBuffer(input, {
      signaturePng: ONE_PIXEL_PNG,
      pageIndex: 1,
      xPercent: 60,
      yPercent: 70,
      widthPercent: 25,
    });

    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);
    await expect(
      signPdfBuffer(input, {
        signaturePng: ONE_PIXEL_PNG,
        pageIndex: 3,
        xPercent: 60,
        yPercent: 70,
        widthPercent: 25,
      })
    ).rejects.toThrow("Halaman tujuan tanda tangan tidak valid");
  });
});
