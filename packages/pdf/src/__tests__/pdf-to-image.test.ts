import { describe, expect, it } from "bun:test";
import { unzipSync } from "fflate";
import {
  buildPdfImageFilename,
  buildPdfImagesZip,
} from "../pdf-to-image";

describe("PDF to Image helpers", () => {
  it("builds safe padded filenames", () => {
    expect(buildPdfImageFilename("Laporan Q4.pdf", 3, 12, "png")).toBe(
      "Laporan Q4-hal-03.png"
    );
    expect(buildPdfImageFilename("scan:final?.pdf", 7, 120, "jpeg")).toBe(
      "scan-final-hal-007.jpg"
    );
  });

  it("packs rendered images into a zip archive", async () => {
    const zip = await buildPdfImagesZip([
      {
        filename: "doc-hal-01.png",
        blob: new Blob([new Uint8Array([1, 2, 3])]),
      },
      {
        filename: "doc-hal-02.png",
        blob: new Blob([new Uint8Array([4, 5])]),
      },
    ]);

    const entries = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    expect(Object.keys(entries)).toEqual([
      "doc-hal-01.png",
      "doc-hal-02.png",
    ]);
    expect(Array.from(entries["doc-hal-01.png"])).toEqual([1, 2, 3]);
    expect(Array.from(entries["doc-hal-02.png"])).toEqual([4, 5]);
  });
});
