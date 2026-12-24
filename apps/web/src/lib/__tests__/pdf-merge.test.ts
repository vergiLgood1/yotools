import { describe, expect, it } from "bun:test";
import {
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRef,
} from "pdf-lib";
import { mergePdfsWithBookmarks } from "../pdf-merge";

async function createPdf(pageCount: number): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) {
    doc.addPage([200, 200]);
  }
  const bytes = await doc.save();
  return bytes.slice().buffer;
}

describe("mergePdfsWithBookmarks", () => {
  it("merges PDFs and writes linked outline bookmarks", async () => {
    const merged = await mergePdfsWithBookmarks([
      { bytes: await createPdf(2), title: "Bab Satu" },
      { bytes: await createPdf(1), title: "Lampiran – Ü" },
    ]);

    expect(merged.pageCount).toBe(3);
    expect(merged.bookmarkCount).toBe(2);

    const doc = await PDFDocument.load(merged.bytes);
    expect(doc.getPageCount()).toBe(3);
    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      expect(width).toBeCloseTo(595.28, 2);
      expect(height).toBeCloseTo(841.89, 2);
    }

    const outlines = doc.catalog.lookup(PDFName.of("Outlines"), PDFDict);
    expect(outlines.lookup(PDFName.of("Count"), PDFNumber).asNumber()).toBe(2);

    const firstRef = outlines.get(PDFName.of("First"));
    expect(firstRef).toBeInstanceOf(PDFRef);
    const first = outlines.lookup(PDFName.of("First"), PDFDict);
    expect(
      first.lookup(PDFName.of("Title"), PDFHexString).decodeText()
    ).toBe("Bab Satu");

    const secondRef = first.get(PDFName.of("Next"));
    expect(secondRef).toBeInstanceOf(PDFRef);
    const second = first.lookup(PDFName.of("Next"), PDFDict);
    expect(
      second.lookup(PDFName.of("Title"), PDFHexString).decodeText()
    ).toBe("Lampiran – Ü");
    expect(second.get(PDFName.of("Prev"))).toBe(firstRef);
    expect(outlines.get(PDFName.of("Last"))).toBe(secondRef);
  });

  it("validates empty input", async () => {
    await expect(mergePdfsWithBookmarks([])).rejects.toThrow(
      "Pilih minimal 1 berkas PDF"
    );
  });
});
