import { extractFacebookMedia } from "@/lib/extractors/facebook";
import { extractInstagramMedia } from "@/lib/extractors/instagram";
import {
  extractDirectMedia,
  extractGenericOpenGraph,
  extractWithYtDlp,
  extractXMedia,
} from "@/lib/extractors/social";
import { extractTikTokMedia } from "@/lib/extractors/tiktok";
import { ExtractedMedia, MediaPlatform } from "@/lib/extractors/types";
import { assertSafeExternalUrl } from "@/lib/security";

export function detectPlatform(url: URL): MediaPlatform {
  const host = url.hostname.toLowerCase();
  if (
    host === "fb.watch" ||
    host === "fb.com" ||
    host.endsWith(".fb.com") ||
    host === "facebook.com" ||
    host.endsWith(".facebook.com")
  ) {
    return "facebook";
  }
  if (
    host === "instagram.com" ||
    host.endsWith(".instagram.com") ||
    host === "instagr.am"
  ) {
    return "instagram";
  }
  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    return "tiktok";
  }
  if (
    host === "x.com" ||
    host.endsWith(".x.com") ||
    host === "twitter.com" ||
    host.endsWith(".twitter.com")
  ) {
    return "x";
  }
  if (
    host === "youtube.com" ||
    host.endsWith(".youtube.com") ||
    host === "youtu.be"
  ) {
    return "youtube";
  }
  return "web";
}

export async function extractMediaFromUrl(rawUrl: string): Promise<ExtractedMedia> {
  const parsed = assertSafeExternalUrl(rawUrl);
  const normalizedUrl = parsed.toString();
  const platform = detectPlatform(parsed);

  const direct = await extractDirectMedia(normalizedUrl);
  if (direct) return direct;

  if (platform === "facebook") {
    return extractFacebookMedia(normalizedUrl);
  }

  if (platform === "instagram") {
    return extractInstagramMedia(normalizedUrl);
  }

  if (platform === "tiktok") {
    return extractTikTokMedia(normalizedUrl);
  }

  if (platform === "x") {
    const xResult = await extractXMedia(normalizedUrl);
    if (xResult) return xResult;
  }

  // Try yt-dlp if available on the host (broadest support for YouTube, etc.)
  const ytDlpResult = await extractWithYtDlp(normalizedUrl, platform);
  if (ytDlpResult) return ytDlpResult;

  return extractGenericOpenGraph(normalizedUrl, platform);
}
