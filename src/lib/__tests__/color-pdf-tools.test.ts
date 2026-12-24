import { describe, expect, it } from "bun:test";
import { PDFDocument } from "pdf-lib";
import {
  convertFromPx,
  getContrastRatio,
  getWcagCompliance,
  hslToRgb,
  oklchToRgb,
  parseHexColor,
  rgbToHex,
  rgbToHsl,
  rgbToOklch,
  toPxFromUnit,
} from "../color-unit-tools";
import {
  extractPdfPages,
  mergePdfBuffers,
  optimizePdfBuffer,
  parsePageRanges,
} from "../pdf-tools";

describe("Color & Unit Converter helpers", () => {
  it("parses 3-digit and 6-digit hex colors and converts to HSL/OKLCH", () => {
    expect(parseHexColor("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor("431505")).toEqual({ r: 67, g: 21, b: 5 });
    expect(parseHexColor("invalid")).toBeNull();

    const rgb = { r: 255, g: 219, b: 115 };
    expect(rgbToHex(rgb)).toBe("#ffdb73");

    const hsl = rgbToHsl(rgb);
    const hslBack = hslToRgb(hsl);
    expect(Math.abs(hslBack.r - rgb.r)).toBeLessThanOrEqual(3);
    expect(Math.abs(hslBack.g - rgb.g)).toBeLessThanOrEqual(3);
    expect(Math.abs(hslBack.b - rgb.b)).toBeLessThanOrEqual(3);

    const oklch = rgbToOklch(rgb);
    const back = oklchToRgb(oklch);
    expect(Math.abs(back.r - rgb.r)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.g - rgb.g)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.b - rgb.b)).toBeLessThanOrEqual(2);
  });

  it("computes WCAG 2.2 contrast ratios accurately", () => {
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 255, g: 255, b: 255 };
    expect(getContrastRatio(black, white)).toBe(21);
    expect(getWcagCompliance(21)).toEqual({
      aaNormal: true,
      aaLarge: true,
      aaaNormal: true,
      aaaLarge: true,
    });
    expect(getWcagCompliance(3.2)).toEqual({
      aaNormal: false,
      aaLarge: true,
      aaaNormal: false,
      aaaLarge: false,
    });
  });

  it("converts between px, rem, pt, vw, vh, and percent", () => {
    const ctx = { rootFontSize: 16, viewportWidth: 1440, viewportHeight: 900 };
    expect(toPxFromUnit(2, "rem", ctx)).toBe(32);
    expect(convertFromPx(32, ctx)).toEqual({
      px: 32,
      rem: 2,
      em: 2,
      pt: 24,
      vw: 2.2222,
      vh: 3.5556,
      percent: 200,
    });
  });
});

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
