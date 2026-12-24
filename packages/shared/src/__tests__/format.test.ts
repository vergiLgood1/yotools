import { describe, expect, it } from "bun:test";
import { formatDateKey } from "../date";
import { formatBytes } from "../format";

describe("shared formatters", () => {
  it("formats byte sizes cleanly", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.0 MB");
  });

  it("formats local date keys as YYYY-MM-DD", () => {
    expect(formatDateKey(new Date(2026, 11, 6))).toBe("2026-12-06");
  });
});
