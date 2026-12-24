import { describe, expect, it } from "bun:test";
import {
  cleanTextWhitespace,
  decodeBase64Utf8,
  encodeBase64Utf8,
  formatJsonString,
  getTextStats,
  minifyJsonString,
  transformTextCase,
} from "../lib/text-json-tools";

describe("Text & JSON Formatter helpers", () => {
  it("formats, sorts keys, and minifies valid JSON", () => {
    const formatted = formatJsonString('{"b":1,"a":{"d":4,"c":3}}', {
      indent: 2,
      sortKeys: true,
    });
    expect(formatted.ok).toBe(true);
    if (formatted.ok) {
      expect(formatted.output).toBe(
        '{\n  "a": {\n    "c": 3,\n    "d": 4\n  },\n  "b": 1\n}'
      );
      expect(formatted.stats.keys).toBe(4);
      expect(formatted.stats.depth).toBe(2);
    }

    const minified = minifyJsonString('{ "x" : [1, 2] }');
    expect(minified.ok).toBe(true);
    if (minified.ok) {
      expect(minified.output).toBe('{"x":[1,2]}');
    }
  });

  it("reports error on invalid JSON", () => {
    const res = formatJsonString("{invalid}");
    expect(res.ok).toBe(false);
  });

  it("round-trips UTF-8 strings via Base64", () => {
    const sample = "Halo YoTools 🚀 — Utilitas Web!";
    const encoded = encodeBase64Utf8(sample);
    const decoded = decodeBase64Utf8(encoded);
    expect(decoded).toEqual({ ok: true, output: sample });
    expect(decodeBase64Utf8("%%%not-base64%%%").ok).toBe(false);
  });

  it("transforms text cases and cleans whitespace/duplicates", () => {
    expect(transformTextCase("hello_world-test", "camel")).toBe("helloWorldTest");
    expect(transformTextCase("helloWorldTest", "snake")).toBe("hello_world_test");
    expect(transformTextCase("hello world", "kebab")).toBe("hello-world");

    const cleaned = cleanTextWhitespace("  a   b  \n\n  a   b  \n  c ", {
      trimLines: true,
      removeEmptyLines: true,
      deduplicateLines: true,
    });
    expect(cleaned).toBe("a b\nc");
    expect(getTextStats("satu dua\ntiga").words).toBe(3);
  });
});
