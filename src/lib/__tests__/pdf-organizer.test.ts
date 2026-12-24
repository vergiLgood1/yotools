import { describe, expect, it } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { organizePdfBuffer } from "../pdf-organizer";

async function createTwoPagePdf(): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  doc.addPage([300, 400]);
  doc.addPage([500, 600]);
  const bytes = await doc.save();
  return bytes.slice().buffer;
}

describe("organizePdfBuffer", () => {
  it("reorders, rotates, adds blank pages, and crops", async () => {
    const input = await createTwoPagePdf();
    const output = await organizePdfBuffer(input, {
      edits: [
        { sourceIndex: 1, rotation: 90 },
        { sourceIndex: null },
        { sourceIndex: 0, rotation: 360 },
      ],
      crop: { top: 10, right: 0, bottom: 20, left: 0 },
    });

    const result = await PDFDocument.load(output);
    expect(result.getPageCount()).toBe(3);
    expect(result.getPage(0).getSize()).toEqual({ width: 500, height: 600 });
    expect(result.getPage(0).getRotation().angle).toBe(90);
    expect(result.getPage(1).getSize().width).toBeCloseTo(595.28, 1);
    expect(result.getPage(1).getSize().height).toBeCloseTo(841.89, 1);
    expect(result.getPage(2).getSize()).toEqual({ width: 300, height: 400 });
    expect(result.getPage(2).getRotation().angle).toBe(0);

    const crop = result.getPage(0).getCropBox();
    expect(crop.x).toBe(0);
    expect(crop.y).toBeCloseTo((20 * 72) / 25.4, 2);
    expect(crop.width).toBe(500);
    expect(crop.height).toBeCloseTo(600 - (30 * 72) / 25.4, 2);
  });

  it("rejects empty output, invalid source index, and oversized crop", async () => {
    const input = await createTwoPagePdf();
    await expect(
      organizePdfBuffer(input, { edits: [] })
    ).rejects.toThrow("Minimal sisakan 1 halaman");
    await expect(
      organizePdfBuffer(input, { edits: [{ sourceIndex: 5 }] })
    ).rejects.toThrow("Indeks halaman sumber tidak valid");
    await expect(
      organizePdfBuffer(input, {
        edits: [{ sourceIndex: 0 }],
        crop: { top: 100, right: 100, bottom: 100, left: 100 },
      })
    ).rejects.toThrow("Margin crop terlalu besar");
  });
});
