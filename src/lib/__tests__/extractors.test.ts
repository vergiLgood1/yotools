import { describe, expect, it } from "bun:test";
import { detectPlatform } from "@/lib/extractors";
import {
  extractEmbedContextNode,
  extractInstagramShortcode,
} from "@/lib/extractors/instagram";
import { extractDirectMedia } from "@/lib/extractors/social";
import { ExtractorError } from "@/lib/extractors/types";
import {
  decodeHtmlEntities,
  estimateSizeLabel,
  extractMetaTags,
  getCdnRequestHeaders,
  unescapeJsonString,
} from "@/lib/extractors/utils";
import {
  assertSafeExternalUrl,
  assertSafeResolvedHost,
  buildContentDisposition,
  readBufferWithLimit,
  readTextWithLimit,
  sanitizeFilename,
} from "@/lib/security";

describe("security helpers", () => {
  it("allows valid public http/https URLs", () => {
    const parsed = assertSafeExternalUrl("https://www.facebook.com/share/v/1AC6eT5A6u/");
    expect(parsed.hostname).toBe("www.facebook.com");
    expect(parsed.protocol).toBe("https:");
  });

  it("blocks non-http protocols and malformed URLs", () => {
    expect(() => assertSafeExternalUrl("not-a-url")).toThrow(ExtractorError);
    expect(() => assertSafeExternalUrl("file:///etc/passwd")).toThrow(ExtractorError);
    expect(() => assertSafeExternalUrl("javascript:alert(1)")).toThrow(ExtractorError);
  });

  it("blocks localhost, loopback, private IPv4, and metadata IPs (SSRF)", () => {
    const blocked = [
      "http://localhost:3000",
      "http://127.0.0.1:8080/api",
      "http://2130706433/admin",
      "http://0x7f000001/admin",
      "http://10.0.0.1/admin",
      "http://172.16.0.5/internal",
      "http://192.168.1.1/",
      "http://169.254.169.254/latest/meta-data/",
      "http://[::1]:3000/",
      "http://service.internal/health",
    ];
    for (const url of blocked) {
      expect(() => assertSafeExternalUrl(url)).toThrow(ExtractorError);
    }
    expect(() =>
      assertSafeExternalUrl(`https://example.com/${"a".repeat(2100)}`)
    ).toThrow(ExtractorError);
  });

  it("sanitizes filenames safely", () => {
    expect(sanitizeFilename("Video: Test / Reel? *2026*")).toBe("Video Test Reel 2026");
    expect(sanitizeFilename("   ///   ", "fallback")).toBe("fallback");
    expect(sanitizeFilename("a".repeat(120)).length).toBe(80);
  });

  it("builds valid ASCII-safe Content-Disposition headers when title has emojis", () => {
    const header = buildContentDisposition("SATU PENYELAMATAN KRUSIAL! 🔥\n\nMaarten Paes", "mp4");
    expect(() => new Headers({ "Content-Disposition": header })).not.toThrow();
    expect(header).toContain('filename="SATU PENYELAMATAN KRUSIAL! Maarten Paes.mp4"');
    expect(header).toContain("filename*=UTF-8''");
  });

  it("rejects resolved private/loopback hosts and oversized streamed responses", async () => {
    await expect(
      assertSafeResolvedHost(new URL("http://127.0.0.1:3000/"))
    ).rejects.toThrow(ExtractorError);

    const largeStream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(600));
        controller.enqueue(new Uint8Array(600));
        controller.close();
      },
    });
    const res = new Response(largeStream);
    await expect(readBufferWithLimit(res, 1000)).rejects.toThrow(ExtractorError);

    const smallRes = new Response("hello world");
    expect(await readTextWithLimit(smallRes, 100)).toBe("hello world");
  });
});

describe("platform detection", () => {
  it("detects supported social media platforms", () => {
    expect(detectPlatform(new URL("https://www.facebook.com/share/v/1AC6eT5A6u/"))).toBe("facebook");
    expect(detectPlatform(new URL("https://fb.watch/abc123/"))).toBe("facebook");
    expect(detectPlatform(new URL("https://www.instagram.com/reel/xyz/"))).toBe("instagram");
    expect(detectPlatform(new URL("https://instagr.am/p/abc123/"))).toBe("instagram");
    expect(detectPlatform(new URL("https://www.tiktok.com/@user/video/123"))).toBe("tiktok");
    expect(detectPlatform(new URL("https://vm.tiktok.com/ZSY123abc/"))).toBe("tiktok");
    expect(detectPlatform(new URL("https://x.com/user/status/12345"))).toBe("x");
    expect(detectPlatform(new URL("https://youtu.be/dQw4w9WgXcQ"))).toBe("youtube");
    expect(detectPlatform(new URL("https://example.com/post"))).toBe("web");
  });

  it("extracts Instagram shortcodes from post, reel, and tv URLs", () => {
    expect(extractInstagramShortcode("https://www.instagram.com/p/CxYz123_ab/")).toBe("CxYz123_ab");
    expect(extractInstagramShortcode("https://www.instagram.com/reel/DAbC987-xy/?igsh=123")).toBe("DAbC987-xy");
    expect(extractInstagramShortcode("https://www.instagram.com/reels/DAbC987-xy/")).toBe("DAbC987-xy");
    expect(extractInstagramShortcode("https://www.instagram.com/tv/B12345/")).toBe("B12345");
    expect(extractInstagramShortcode("https://www.instagram.com/explore/")).toBeNull();
    expect(extractInstagramShortcode("not-a-valid-url")).toBeNull();
  });

  it("parses double-encoded contextJSON video nodes from Instagram embed HTML", () => {
    const inner = JSON.stringify({
      gql_data: {
        shortcode_media: {
          is_video: true,
          video_url: "https://scontent.cdninstagram.com/v/reel.mp4?dl=1",
          display_url: "https://scontent.cdninstagram.com/v/cover.jpg",
          owner: { username: "creator", full_name: "Creator" },
        },
      },
    });
    const escapedInner = JSON.stringify(inner).slice(1, -1);
    const html = `<script>s.handle({"contextJSON":"${escapedInner}"});</script>`;
    const node = extractEmbedContextNode(html);
    expect(node?.is_video).toBe(true);
    expect(node?.video_url).toBe("https://scontent.cdninstagram.com/v/reel.mp4?dl=1");
    expect(node?.display_url).toBe("https://scontent.cdninstagram.com/v/cover.jpg");
  });
});

describe("extractor utilities", () => {
  it("decodes HTML entities and JSON escapes", () => {
    expect(decodeHtmlEntities("Rock &amp; Roll &#39;Live&#39; &quot;HD&quot;")).toBe(
      "Rock & Roll 'Live' \"HD\""
    );
    expect(unescapeJsonString("https:\\/\\/cdn.example.com\\/v.mp4?a=1\\u0026b=2")).toBe(
      "https://cdn.example.com/v.mp4?a=1&b=2"
    );
  });

  it("extracts OpenGraph meta tags", () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="Sample &amp; Title" />
          <meta name="twitter:player:stream" content="https://cdn.example.com/video.mp4" />
        </head>
      </html>
    `;
    const tags = extractMetaTags(html);
    expect(tags["og:title"]).toBe("Sample & Title");
    expect(tags["twitter:player:stream"]).toBe("https://cdn.example.com/video.mp4");
  });

  it("estimates readable file sizes", () => {
    expect(estimateSizeLabel(undefined, 100)).toBeUndefined();
    expect(estimateSizeLabel(500_000, 160)).toBe("~9.5 MB");
    expect(estimateSizeLabel(64_000, 30)).toBe("~234 KB");
  });

  it("extracts direct media URLs without network calls", async () => {
    const mp4 = await extractDirectMedia("https://cdn.example.com/clip%20demo.mp4");
    expect(mp4?.platform).toBe("direct");
    expect(mp4?.mediaKind).toBe("video");
    expect(mp4?.title).toBe("clip demo.mp4");
    expect(mp4?.formats[0]?.ext).toBe("mp4");

    const nonMedia = await extractDirectMedia("https://example.com/article");
    expect(nonMedia).toBeNull();
  });

  it("builds CDN request headers with platform-specific Referer", () => {
    const ttHeaders = getCdnRequestHeaders(new URL("https://v16-webapp.tiktokcdn.com/video.mp4"));
    expect(ttHeaders.Referer).toBe("https://www.tiktok.com/");

    const igHeaders = getCdnRequestHeaders(new URL("https://scontent.cdninstagram.com/v/img.jpg"));
    expect(igHeaders.Referer).toBe("https://www.instagram.com/");

    const fbHeaders = getCdnRequestHeaders(new URL("https://video.xx.fbcdn.net/v/vid.mp4"));
    expect(fbHeaders.Referer).toBeUndefined();
  });
});
