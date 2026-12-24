import { describe, expect, it } from "bun:test";
import { TOOLS_CATALOG } from "../catalog";

describe("shared catalog", () => {
  it("exports pure tool metadata without icon components", () => {
    expect(TOOLS_CATALOG).toHaveLength(6);
    expect(TOOLS_CATALOG.map((t) => t.id)).toEqual([
      "media-downloader",
      "image-optimizer",
      "pdf-toolkit",
      "qr-link-studio",
      "text-json-formatter",
      "color-unit-converter",
    ]);
    expect(TOOLS_CATALOG.every((tool) => !("icon" in tool))).toBe(true);
  });
});
