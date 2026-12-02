import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { MediaFormat } from "@/lib/extractors/types";

const execFileAsync = promisify(execFile);

export const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-Dest": "document",
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

export function unescapeJsonString(raw: string): string {
  return raw
    .replace(/\\\//g, "/")
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");
}

export function extractMetaTags(html: string): Record<string, string> {
  const tags: Record<string, string> = {};
  const metaRegex = /<meta\s+([^>]+?)\/?>/gi;
  let match: RegExpExecArray | null;

  while ((match = metaRegex.exec(html)) !== null) {
    const attrs = match[1];
    const propMatch = attrs.match(/(?:property|name)=["']([^"']+)["']/i);
    const contentMatch = attrs.match(/content=["']([^"']*)["']/i);
    if (propMatch && contentMatch) {
      const key = propMatch[1].toLowerCase();
      if (!(key in tags)) {
        tags[key] = decodeHtmlEntities(contentMatch[1]);
      }
    }
  }

  return tags;
}

export function extractTitleTag(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return undefined;
  return decodeHtmlEntities(match[1].replace(/\s+/g, " ").trim());
}

export function estimateSizeLabel(bitrate?: number, durationSeconds?: number): string | undefined {
  if (!bitrate || !durationSeconds || bitrate <= 0 || durationSeconds <= 0) {
    return undefined;
  }
  const bytes = (bitrate * durationSeconds) / 8;
  const mb = bytes / (1024 * 1024);
  if (mb < 1) {
    return `~${Math.max(50, Math.round(bytes / 1024))} KB`;
  }
  return `~${mb.toFixed(1)} MB`;
}

let cachedFfmpegAvailable: boolean | null = null;
let cachedYtDlpAvailable: boolean | null = null;

export async function isFfmpegAvailable(): Promise<boolean> {
  if (cachedFfmpegAvailable !== null) return cachedFfmpegAvailable;
  try {
    await execFileAsync("ffmpeg", ["-version"], { timeout: 3000 });
    cachedFfmpegAvailable = true;
  } catch {
    cachedFfmpegAvailable = false;
  }
  return cachedFfmpegAvailable;
}

export async function isYtDlpAvailable(): Promise<boolean> {
  if (cachedYtDlpAvailable !== null) return cachedYtDlpAvailable;
  try {
    await execFileAsync("yt-dlp", ["--version"], { timeout: 3000 });
    cachedYtDlpAvailable = true;
  } catch {
    cachedYtDlpAvailable = false;
  }
  return cachedYtDlpAvailable;
}

export function getCdnRequestHeaders(targetUrl: URL, accept = "*/*"): Record<string, string> {
  const host = targetUrl.hostname.toLowerCase();
  const headers: Record<string, string> = {
    "User-Agent": BROWSER_HEADERS["User-Agent"],
    Accept: accept,
  };

  if (host.includes("tiktok")) {
    headers.Referer = "https://www.tiktok.com/";
  } else if (host.includes("cdninstagram") || host.includes("instagram")) {
    headers.Referer = "https://www.instagram.com/";
  }

  return headers;
}

export async function appendMp3ConversionFormat(
  formats: MediaFormat[],
  sourceUrl: string,
  id: string,
  durationSeconds?: number
): Promise<void> {
  if (!(await isFfmpegAvailable())) return;
  formats.push({
    id,
    label: "Audio Ekstrak (MP3)",
    quality: "192 kbps MP3",
    type: "audio",
    ext: "mp3",
    url: sourceUrl,
    mimeType: "audio/mpeg",
    bitrate: durationSeconds ? 192000 : undefined,
    convertToMp3: true,
    hasAudio: true,
    hasVideo: false,
    estimatedSizeLabel: estimateSizeLabel(192000, durationSeconds),
  });
}
