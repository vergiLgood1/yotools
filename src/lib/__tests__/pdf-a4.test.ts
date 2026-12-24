import { describe, expect, it } from "bun:test";
import { degrees, PDFDocument } from "pdf-lib";
import {
  A4_PAGE_HEIGHT,
  A4_PAGE_WIDTH,
  addPdfPageOnA4,
} from "../pdf-a4";

async function createPdfWithPages(
  pages: Array<{
    width: number;
    height: number;
    rotation?: number;
    crop?: { x: number; y: number; width: number; height: number };
  }>
): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  for (const config of pages) {
    const page = doc.addPage([config.width, config.height]);
    if (config.rotation) {
      page.setRotation(degrees(config.rotation));
    }
    if (config.crop) {
      page.setCropBox(
        config.crop.x,
        config.crop.y,
        config.crop.width,
        config.crop.height
      );
    }
  }
  const bytes = await doc.save();
  return bytes.slice().buffer;
}

describe("addPdfPageOnA4", () => {
  it("places mixed-size and rotated pages on portrait A4 pages", async () => {
    const source = await PDFDocument.load(
      await createPdfWithPages([
        { width: 300, height: 500 },
        { width: 800, height: 400 },
        { width: 300, height: 500, rotation: 90 },
        { width: 300, height: 500, rotation: 270 },
        { width: 300, height: 500, rotation: 180 },
        {
          width: 500,
          height: 700,
          crop: { x: 50, y: 100, width: 300, height: 400 },
        },
      ])
    );

    const output = await PDFDocument.create();
    for (const page of source.getPages()) {
      await addPdfPageOnA4(output, page);
    }

    const saved = await PDFDocument.load(await output.save());
    expect(saved.getPageCount()).toBe(6);
    for (const page of saved.getPages()) {
      const { width, height } = page.getSize();
      expect(width).toBeCloseTo(A4_PAGE_WIDTH, 2);
      expect(height).toBeCloseTo(A4_PAGE_HEIGHT, 2);
      expect(page.getRotation().angle).toBe(0);
    }
  });

  it("adds an A4 page when source crop dimensions are empty", async () => {
    const source = await PDFDocument.load(
      await createPdfWithPages([
        {
          width: 300,
          height: 500,
          crop: { x: 0, y: 0, width: 0, height: 0 },
        },
      ])
    );
    const output = await PDFDocument.create();
    const page = await addPdfPageOnA4(output, source.getPage(0));
    expect(page.getSize().width).toBeCloseTo(A4_PAGE_WIDTH, 2);
    expect(page.getSize().height).toBeCloseTo(A4_PAGE_HEIGHT, 2);
  });
});
