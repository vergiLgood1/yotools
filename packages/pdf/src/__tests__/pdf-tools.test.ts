import { describe, expect, it } from "bun:test";
import { PDFDocument } from "pdf-lib";
import {
  extractPdfPages,
  mergePdfBuffers,
  optimizePdfBuffer,
  parsePageRanges,
} from "../pdf-tools";

async function createSamplePdf(pages: number): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) {
    doc.addPage([200, 200]);
  }
  const bytes = await doc.save();
  return bytes.slice().buffer;
}

describe("PDF Toolkit helpers", () => {
  it("parses page ranges and rejects out-of-bounds pages", () => {
    expect(parsePageRanges("1-3, 5, 2", 6)).toEqual([0, 1, 2, 4]);
    expect(() => parsePageRanges("1-8", 5)).toThrow();
    expect(() => parsePageRanges("", 5)).toThrow();
  });

  it("merges, extracts, and optimizes PDFs in memory", async () => {
    const pdfA = await createSamplePdf(2);
    const pdfB = await createSamplePdf(3);

    const mergedBytes = await mergePdfBuffers([pdfA, pdfB]);
    const mergedDoc = await PDFDocument.load(mergedBytes);
    expect(mergedDoc.getPageCount()).toBe(5);
    for (const page of mergedDoc.getPages()) {
      const { width, height } = page.getSize();
      expect(width).toBeCloseTo(595.28, 2);
      expect(height).toBeCloseTo(841.89, 2);
    }

    const extracted = await extractPdfPages(mergedBytes.slice().buffer, "2-4");
    expect(extracted.pageCount).toBe(3);
    expect(extracted.totalSourcePages).toBe(5);

    const optimized = await optimizePdfBuffer(mergedBytes.slice().buffer);
    expect(optimized.pageCount).toBe(5);
    expect(optimized.bytes.byteLength).toBeGreaterThan(0);
  });
});
