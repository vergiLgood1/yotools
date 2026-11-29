import {
  ExtractedMedia,
  ExtractorError,
  MediaFormat,
} from "@/lib/extractors/types";
import {
  BROWSER_HEADERS,
  decodeHtmlEntities,
  estimateSizeLabel,
  extractMetaTags,
  extractTitleTag,
  isFfmpegAvailable,
  unescapeJsonString,
} from "@/lib/extractors/utils";

function extractFirstMatch(html: string, patterns: RegExp[]): string | undefined {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      return unescapeJsonString(match[1]);
    }
  }
  return undefined;
}

interface DashCandidate {
  url: string;
  efgTag: string;
  bitrate?: number;
  width?: number;
  height?: number;
  mimeType?: string;
}

function parseDashRepresentations(html: string): DashCandidate[] {
  const results: DashCandidate[] = [];
  const seen = new Set<string>();
  // Facebook embeds DASH representation objects with base_url and efg query parameters
  const baseUrlRegex = /"base_url":"(https:[^"]+)"/g;
  let match: RegExpExecArray | null;

  while ((match = baseUrlRegex.exec(html)) !== null) {
    const url = decodeHtmlEntities(unescapeJsonString(match[1]));
    if (seen.has(url)) continue;
    seen.add(url);

    let efgTag = "";
    let bitrate: number | undefined;
    try {
      const parsed = new URL(url);
      const efg = parsed.searchParams.get("efg");
      if (efg) {
        const decoded = Buffer.from(efg, "base64").toString("utf8");
        const parsedEfg = JSON.parse(decoded) as {
          vencode_tag?: string;
          bitrate?: number;
        };
        efgTag = parsedEfg.vencode_tag || "";
        bitrate = parsedEfg.bitrate;
      }
      const urlBitrate = parsed.searchParams.get("bitrate");
      if (!bitrate && urlBitrate) {
        bitrate = Number(urlBitrate) || undefined;
      }
    } catch {
      // Ignore malformed efg metadata and inspect surrounding context
    }

    const contextWindow = html.slice(
      Math.max(0, match.index - 220),
      Math.min(html.length, match.index + 600)
    );
    const mimeMatch = contextWindow.match(/"mime_type":"([^"]+)"/);
    const widthMatch = contextWindow.match(/"width":(\d+)/);
    const heightMatch = contextWindow.match(/"height":(\d+)/);
    const bwMatch = contextWindow.match(/"bandwidth":(\d+)/);

    results.push({
      url,
      efgTag,
      bitrate: bitrate ?? (bwMatch ? Number(bwMatch[1]) : undefined),
      width: widthMatch ? Number(widthMatch[1]) : undefined,
      height: heightMatch ? Number(heightMatch[1]) : undefined,
      mimeType: mimeMatch ? unescapeJsonString(mimeMatch[1]) : undefined,
    });
  }

  return results;
}

function extractFacebookPhotoUrls(html: string): string[] {
  const candidates: string[] = [];
  const seen = new Set<string>();
  const patterns = [
    /"viewer_image":\{[^}]*"uri":"(https:[^"]+)"/g,
    /"photo_image":\{[^}]*"uri":"(https:[^"]+)"/g,
    /"image":\{[^}]*"uri":"(https:[^"]+scontent[^"]+)"/g,
  ];

  for (const pattern of patterns) {
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(html)) !== null) {
      const url = decodeHtmlEntities(unescapeJsonString(m[1]));
      if (!seen.has(url) && !url.includes("emoji") && !url.includes("/rsrc.php")) {
        seen.add(url);
        candidates.push(url);
      }
    }
  }

  return candidates;
}

export async function extractFacebookMedia(originalUrl: string): Promise<ExtractedMedia> {
  const response = await fetch(originalUrl, {
    method: "GET",
    headers: BROWSER_HEADERS,
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new ExtractorError(
      `Facebook mengembalikan status ${response.status}. Pastikan postingan bersifat publik.`,
      502
    );
  }

  const html = await response.text();
  const resolvedUrl = response.url || originalUrl;
  const meta = extractMetaTags(html);

  const hdUrl = extractFirstMatch(html, [
    /"browser_native_hd_url":"(https:[^"]+)"/,
    /"playable_url_quality_hd":"(https:[^"]+)"/,
  ]);
  const sdUrl = extractFirstMatch(html, [
    /"browser_native_sd_url":"(https:[^"]+)"/,
    /"playable_url":"(https:[^"]+)"/,
  ]);

  const rawThumbnail =
    extractFirstMatch(html, [
      /"preferred_thumbnail":\{[^}]*"uri":"(https:[^"]+)"/,
    ]) || meta["og:image"];
  const thumbnailUrl = rawThumbnail
    ? decodeHtmlEntities(rawThumbnail)
    : undefined;

  const durationMsStr = extractFirstMatch(html, [
    /"playable_duration_in_ms":(\d+)/,
  ]);
  const durationSeconds = durationMsStr
    ? Math.round(Number(durationMsStr) / 1000)
    : undefined;

  const author = extractFirstMatch(html, [
    /"owner":\{[^}]*"name":"([^"]+)"/,
    /"actors":\[\{[^}]*"name":"([^"]+)"/,
  ]);

  const title =
    meta["og:title"] ||
    extractTitleTag(html) ||
    (author ? `Facebook Media by ${author}` : "Facebook Media");

  const description = meta["og:description"] || undefined;

  const formats: MediaFormat[] = [];
  const addedUrls = new Set<string>();

  const pushFormat = (fmt: MediaFormat) => {
    if (addedUrls.has(fmt.url) && !fmt.convertToMp3) return;
    addedUrls.add(fmt.url);
    formats.push(fmt);
  };

  if (hdUrl) {
    const cleanHd = decodeHtmlEntities(hdUrl);
    let bitrate: number | undefined;
    try {
      const b = new URL(cleanHd).searchParams.get("bitrate");
      if (b) bitrate = Number(b) || undefined;
    } catch {
      // Ignore URL param parse failure
    }
    pushFormat({
      id: "fb-video-hd",
      label: "Video HD (Dengan Audio)",
      quality: "HD MP4",
      type: "video",
      ext: "mp4",
      url: cleanHd,
      mimeType: "video/mp4",
      bitrate,
      hasAudio: true,
      hasVideo: true,
      estimatedSizeLabel: estimateSizeLabel(bitrate, durationSeconds),
    });
  }

  if (sdUrl) {
    const cleanSd = decodeHtmlEntities(sdUrl);
    let bitrate: number | undefined;
    try {
      const b = new URL(cleanSd).searchParams.get("bitrate");
      if (b) bitrate = Number(b) || undefined;
    } catch {
      // Ignore URL param parse failure
    }
    pushFormat({
      id: "fb-video-sd",
      label: "Video SD (Dengan Audio)",
      quality: "SD MP4",
      type: "video",
      ext: "mp4",
      url: cleanSd,
      mimeType: "video/mp4",
      bitrate,
      hasAudio: true,
      hasVideo: true,
      estimatedSizeLabel: estimateSizeLabel(bitrate, durationSeconds),
    });
  }

  // Parse DASH representations for native audio and extra resolutions
  const dashCandidates = parseDashRepresentations(html);
  const audioTracks = dashCandidates.filter(
    (c) =>
      c.efgTag.includes("audio") ||
      c.mimeType?.startsWith("audio/") ||
      c.url.includes("dash_audio")
  );
  const bestAudio = audioTracks.sort(
    (a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0)
  )[0];

  const ffmpegReady = await isFfmpegAvailable();

  if (bestAudio) {
    const kbps = bestAudio.bitrate
      ? `${Math.round(bestAudio.bitrate / 1000)} kbps AAC`
      : "AAC Audio";
    pushFormat({
      id: "fb-audio-m4a",
      label: "Audio Murni (M4A)",
      quality: kbps,
      type: "audio",
      ext: "m4a",
      url: bestAudio.url,
      mimeType: "audio/mp4",
      bitrate: bestAudio.bitrate,
      hasAudio: true,
      hasVideo: false,
      estimatedSizeLabel: estimateSizeLabel(bestAudio.bitrate, durationSeconds),
    });

    if (ffmpegReady) {
      pushFormat({
        id: "fb-audio-mp3",
        label: "Audio Ekstrak (MP3)",
        quality: "192 kbps MP3",
        type: "audio",
        ext: "mp3",
        url: bestAudio.url,
        mimeType: "audio/mpeg",
        bitrate: 192000,
        hasAudio: true,
        hasVideo: false,
        convertToMp3: true,
        estimatedSizeLabel: estimateSizeLabel(192000, durationSeconds),
      });
    }
  } else if ((hdUrl || sdUrl) && ffmpegReady) {
    const sourceVideo = decodeHtmlEntities((hdUrl || sdUrl)!);
    pushFormat({
      id: "fb-audio-mp3-fallback",
      label: "Audio Ekstrak (MP3)",
      quality: "192 kbps MP3",
      type: "audio",
      ext: "mp3",
      url: sourceVideo,
      mimeType: "audio/mpeg",
      bitrate: 192000,
      hasAudio: true,
      hasVideo: false,
      convertToMp3: true,
      estimatedSizeLabel: estimateSizeLabel(192000, durationSeconds),
    });
  }

  // Extract photo candidates for image posts or video cover thumbnail
  const photoUrls = extractFacebookPhotoUrls(html);
  if (formats.length === 0 && photoUrls.length > 0) {
    photoUrls.slice(0, 8).forEach((photoUrl, idx) => {
      pushFormat({
        id: `fb-photo-${idx + 1}`,
        label: photoUrls.length > 1 ? `Foto #${idx + 1}` : "Foto Resolusi Asli",
        quality: "Original",
        type: "image",
        ext: photoUrl.includes(".png") ? "png" : "jpg",
        url: photoUrl,
        mimeType: "image/jpeg",
      });
    });
  } else if (thumbnailUrl) {
    pushFormat({
      id: "fb-thumbnail",
      label: "Cover / Thumbnail",
      quality: "Thumbnail",
      type: "image",
      ext: "jpg",
      url: thumbnailUrl,
      mimeType: "image/jpeg",
    });
  }

  if (formats.length === 0) {
    throw new ExtractorError(
      "Tidak menemukan file video, audio, atau foto publik dari URL Facebook ini. Konten mungkin privat, memerlukan login, atau link sudah kedaluwarsa.",
      404
    );
  }

  const hasVideo = formats.some((f) => f.type === "video");
  const hasAudio = formats.some((f) => f.type === "audio");
  const hasImage = formats.some((f) => f.type === "image");

  const mediaKind =
    hasVideo && hasAudio
      ? "mixed"
      : hasVideo
        ? "video"
        : hasAudio
          ? "audio"
          : hasImage
            ? "photo"
            : "video";

  return {
    platform: "facebook",
    originalUrl,
    resolvedUrl: meta["og:url"] || resolvedUrl,
    title,
    description,
    author,
    durationSeconds,
    thumbnailUrl,
    mediaKind,
    formats,
    extractedAt: new Date().toISOString(),
  };
}
