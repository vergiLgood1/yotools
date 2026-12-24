import { describe, expect, it } from "bun:test";
import {
  buildOptimizedFilename,
  calculateScaledDimensions,
  formatBytes,
} from "../image-optimizer";
import {
  buildUrlWithUtm,
  buildWhatsappUrl,
  buildWifiPayload,
  normalizeWhatsappNumber,
} from "../qr-studio";
import {
  cleanTextWhitespace,
  decodeBase64Utf8,
  encodeBase64Utf8,
  formatJsonString,
  getTextStats,
  minifyJsonString,
  transformTextCase,
} from "../text-json-tools";

describe("QR & Link Studio helpers", () => {
  it("appends non-empty UTM parameters to URLs", () => {
    const out = buildUrlWithUtm("https://yotools.app/tools", {
      source: "instagram",
      medium: "qr",
      campaign: "launch",
      term: "",
    });
    expect(out).toBe(
      "https://yotools.app/tools?utm_source=instagram&utm_medium=qr&utm_campaign=launch"
    );
  });

  it("builds escaped Wi-Fi QR payloads", () => {
    expect(
      buildWifiPayload({
        ssid: "Cafe;Guest",
        password: "pass:123",
        encryption: "WPA",
      })
    ).toBe("WIFI:T:WPA;S:Cafe\\;Guest;P:pass\\:123;;");

    expect(
      buildWifiPayload({
        ssid: "OpenNet",
        encryption: "nopass",
      })
    ).toBe("WIFI:T:nopass;S:OpenNet;P:;;");
  });

  it("normalizes Indonesian WhatsApp numbers and encodes messages", () => {
    expect(normalizeWhatsappNumber("0812-3456-7890")).toBe("6281234567890");
    expect(buildWhatsappUrl("081234567890", "Halo YoTools!")).toBe(
      "https://wa.me/6281234567890?text=Halo%20YoTools!"
    );
  });
});

describe("Image Optimizer helpers", () => {
  it("formats byte sizes cleanly", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.0 MB");
  });

  it("scales dimensions proportionally within maxDimension", () => {
    expect(calculateScaledDimensions(4000, 2000, 1280)).toEqual({
      width: 1280,
      height: 640,
    });
    expect(calculateScaledDimensions(800, 600, 1280)).toEqual({
      width: 800,
      height: 600,
    });
    expect(calculateScaledDimensions(1920, 1080, 0)).toEqual({
      width: 1920,
      height: 1080,
    });
  });

  it("builds output filenames with target extension", () => {
    expect(buildOptimizedFilename("photo.png", "image/webp")).toBe(
      "photo-optimized.webp"
    );
    expect(buildOptimizedFilename("banner.jpeg", "image/jpeg")).toBe(
      "banner-optimized.jpg"
    );
  });
});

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
