import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  ExtractedMedia,
  ExtractorError,
  MediaFormat,
  MediaPlatform,
} from "@/lib/extractors/types";
import {
  BROWSER_HEADERS,
  decodeHtmlEntities,
  extractMetaTags,
  extractTitleTag,
  isFfmpegAvailable,
  isYtDlpAvailable,
  unescapeJsonString,
} from "@/lib/extractors/utils";

const execFileAsync = promisify(execFile);

const DIRECT_EXT_MAP: Record<string, { type: "video" | "audio" | "image"; mime: string }> = {
  mp4: { type: "video", mime: "video/mp4" },
  webm: { type: "video", mime: "video/webm" },
  mov: { type: "video", mime: "video/quicktime" },
  mp3: { type: "audio", mime: "audio/mpeg" },
  m4a: { type: "audio", mime: "audio/mp4" },
  wav: { type: "audio", mime: "audio/wav" },
  ogg: { type: "audio", mime: "audio/ogg" },
  jpg: { type: "image", mime: "image/jpeg" },
  jpeg: { type: "image", mime: "image/jpeg" },
  png: { type: "image", mime: "image/png" },
  webp: { type: "image", mime: "image/webp" },
  gif: { type: "image", mime: "image/gif" },
};

export async function extractDirectMedia(originalUrl: string): Promise<ExtractedMedia | null> {
  const parsed = new URL(originalUrl);
  const extMatch = parsed.pathname.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch?.[1];
  if (!ext || !(ext in DIRECT_EXT_MAP)) {
    return null;
  }

  const info = DIRECT_EXT_MAP[ext];
  const fileName = parsed.pathname.split("/").pop() || `media.${ext}`;

  return {
    platform: "direct",
    originalUrl,
    resolvedUrl: originalUrl,
    title: decodeURIComponent(fileName),
    thumbnailUrl: info.type === "image" ? originalUrl : undefined,
    mediaKind: info.type === "image" ? "photo" : info.type,
    formats: [
      {
        id: "direct-original",
        label: `File Asli (${ext.toUpperCase()})`,
        quality: "Original",
        type: info.type,
        ext,
        url: originalUrl,
        mimeType: info.mime,
        hasAudio: info.type !== "image",
        hasVideo: info.type === "video",
      },
    ],
    extractedAt: new Date().toISOString(),
  };
}

export async function extractXMedia(originalUrl: string): Promise<ExtractedMedia | null> {
  const match = originalUrl.match(/(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)/i);
  if (!match?.[1]) return null;
  const tweetId = match[1];

  const syndicationUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&token=4`;
  const res = await fetch(syndicationUrl, {
    headers: {
      "User-Agent": BROWSER_HEADERS["User-Agent"],
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    text?: string;
    user?: { name?: string; screen_name?: string };
    mediaDetails?: Array<{
      type?: string;
      media_url_https?: string;
      video_info?: {
        duration_millis?: number;
        variants?: Array<{
          bitrate?: number;
          content_type?: string;
          url?: string;
        }>;
      };
    }>;
  };

  const formats: MediaFormat[] = [];
  let thumbnailUrl: string | undefined;
  let durationSeconds: number | undefined;

  for (const [idx, media] of (data.mediaDetails || []).entries()) {
    if (!thumbnailUrl && media.media_url_https) {
      thumbnailUrl = media.media_url_https;
    }

    if (media.type === "photo" && media.media_url_https) {
      const highRes = `${media.media_url_https}?name=orig`;
      formats.push({
        id: `x-photo-${idx + 1}`,
        label: `Foto #${idx + 1} (Original)`,
        quality: "Original",
        type: "image",
        ext: "jpg",
        url: highRes,
        mimeType: "image/jpeg",
      });
    } else if (media.video_info?.variants) {
      if (media.video_info.duration_millis) {
        durationSeconds = Math.round(media.video_info.duration_millis / 1000);
      }
      const mp4s = media.video_info.variants
        .filter((v) => v.content_type === "video/mp4" && v.url)
        .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));

      mp4s.forEach((variant, vIdx) => {
        if (!variant.url) return;
        const kbps = variant.bitrate ? `${Math.round(variant.bitrate / 1000)} kbps` : "MP4";
        formats.push({
          id: `x-video-${idx + 1}-${vIdx + 1}`,
          label: vIdx === 0 ? "Video HD (MP4)" : `Video Kualitas #${vIdx + 1}`,
          quality: kbps,
          type: "video",
          ext: "mp4",
          url: variant.url,
          mimeType: "video/mp4",
          bitrate: variant.bitrate,
          hasAudio: true,
          hasVideo: true,
        });
      });
    }
  }

  if (formats.length === 0) return null;

  const hasVideo = formats.some((f) => f.type === "video");
  if (hasVideo && (await isFfmpegAvailable())) {
    formats.push({
      id: "x-audio-mp3",
      label: "Audio Ekstrak (MP3)",
      quality: "192 kbps MP3",
      type: "audio",
      ext: "mp3",
      url: formats[0].url,
      mimeType: "audio/mpeg",
      convertToMp3: true,
      hasAudio: true,
      hasVideo: false,
    });
  }

  return {
    platform: "x",
    originalUrl,
    resolvedUrl: originalUrl,
    title: data.text?.slice(0, 90) || `Post oleh @${data.user?.screen_name || "x"}`,
    author: data.user?.name ? `${data.user.name} (@${data.user.screen_name})` : undefined,
    durationSeconds,
    thumbnailUrl,
    mediaKind: hasVideo ? "video" : "photo",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

export async function extractTikTokMedia(originalUrl: string): Promise<ExtractedMedia | null> {
  const res = await fetch(originalUrl, {
    headers: BROWSER_HEADERS,
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;

  const html = await res.text();
  const resolvedUrl = res.url || originalUrl;
  const meta = extractMetaTags(html);

  const rehydrationMatch = html.match(
    /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
  );
  const formats: MediaFormat[] = [];
  let title = meta["og:title"] || extractTitleTag(html) || "TikTok Media";
  let author: string | undefined;
  let thumbnailUrl = meta["og:image"];
  let durationSeconds: number | undefined;

  if (rehydrationMatch?.[1]) {
    try {
      const json = JSON.parse(rehydrationMatch[1]) as Record<string, unknown>;
      const defaultScope = (json["__DEFAULT_SCOPE__"] as Record<string, unknown>) || {};
      const videoDetail = (defaultScope["webapp.video-detail"] as Record<string, unknown>) || {};
      const itemInfo = (videoDetail["itemInfo"] as Record<string, unknown>) || {};
      const itemStruct = (itemInfo["itemStruct"] as Record<string, unknown>) || {};

      if (typeof itemStruct["desc"] === "string" && itemStruct["desc"]) {
        title = itemStruct["desc"];
      }
      const authorObj = itemStruct["author"] as { nickname?: string; uniqueId?: string } | undefined;
      if (authorObj?.nickname) {
        author = authorObj.uniqueId
          ? `${authorObj.nickname} (@${authorObj.uniqueId})`
          : authorObj.nickname;
      }

      const videoObj = itemStruct["video"] as {
        playAddr?: string;
        downloadAddr?: string;
        cover?: string;
        duration?: number;
      } | undefined;

      if (videoObj?.cover) thumbnailUrl = videoObj.cover;
      if (videoObj?.duration) durationSeconds = videoObj.duration;

      const playUrl = videoObj?.playAddr || videoObj?.downloadAddr;
      if (playUrl) {
        formats.push({
          id: "tt-video-hd",
          label: "Video TikTok (MP4)",
          quality: "HD MP4",
          type: "video",
          ext: "mp4",
          url: unescapeJsonString(playUrl),
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
        });
      }

      const musicObj = itemStruct["music"] as { playUrl?: string; title?: string } | undefined;
      if (musicObj?.playUrl) {
        formats.push({
          id: "tt-audio-mp3",
          label: musicObj.title ? `Musik: ${musicObj.title}` : "Audio / Musik Asli",
          quality: "MP3 Audio",
          type: "audio",
          ext: "mp3",
          url: unescapeJsonString(musicObj.playUrl),
          mimeType: "audio/mpeg",
          hasAudio: true,
          hasVideo: false,
        });
      }
    } catch {
      // Fallback to meta tags below
    }
  }

  if (formats.length === 0 && (meta["og:video"] || meta["og:video:secure_url"])) {
    const videoUrl = meta["og:video:secure_url"] || meta["og:video"];
    formats.push({
      id: "tt-og-video",
      label: "Video TikTok (MP4)",
      quality: "Standard MP4",
      type: "video",
      ext: "mp4",
      url: videoUrl,
      mimeType: "video/mp4",
      hasAudio: true,
      hasVideo: true,
    });
  }

  if (formats.length === 0) return null;

  return {
    platform: "tiktok",
    originalUrl,
    resolvedUrl,
    title,
    author,
    durationSeconds,
    thumbnailUrl,
    mediaKind: formats.some((f) => f.type === "video") ? "video" : "audio",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

export async function extractWithYtDlp(
  originalUrl: string,
  platform: MediaPlatform
): Promise<ExtractedMedia | null> {
  if (!(await isYtDlpAvailable())) return null;

  try {
    const { stdout } = await execFileAsync(
      "yt-dlp",
      ["--dump-single-json", "--no-warnings", "--no-playlist", originalUrl],
      { timeout: 25000, maxBuffer: 8 * 1024 * 1024 }
    );
    const info = JSON.parse(stdout) as {
      title?: string;
      description?: string;
      uploader?: string;
      duration?: number;
      thumbnail?: string;
      webpage_url?: string;
      url?: string;
      ext?: string;
      formats?: Array<{
        format_id?: string;
        format_note?: string;
        ext?: string;
        url?: string;
        vcodec?: string;
        acodec?: string;
        height?: number;
        tbr?: number;
      }>;
    };

    const formats: MediaFormat[] = [];
    const seen = new Set<string>();

    const combined = (info.formats || [])
      .filter((f) => f.url && f.vcodec !== "none" && f.acodec !== "none")
      .sort((a, b) => (b.height ?? 0) - (a.height ?? 0));

    for (const f of combined.slice(0, 4)) {
      if (!f.url || seen.has(f.url)) continue;
      seen.add(f.url);
      formats.push({
        id: `ytdlp-${f.format_id || formats.length}`,
        label: f.height ? `Video ${f.height}p (${(f.ext || "mp4").toUpperCase()})` : "Video",
        quality: f.height ? `${f.height}p` : f.format_note || "Standard",
        type: "video",
        ext: f.ext || "mp4",
        url: f.url,
        hasAudio: true,
        hasVideo: true,
      });
    }

    const audioOnly = (info.formats || [])
      .filter((f) => f.url && f.vcodec === "none" && f.acodec !== "none")
      .sort((a, b) => (b.tbr ?? 0) - (a.tbr ?? 0));

    if (audioOnly[0]?.url && !seen.has(audioOnly[0].url)) {
      seen.add(audioOnly[0].url);
      formats.push({
        id: `ytdlp-audio-${audioOnly[0].format_id || "best"}`,
        label: `Audio Murni (${(audioOnly[0].ext || "m4a").toUpperCase()})`,
        quality: audioOnly[0].tbr ? `${Math.round(audioOnly[0].tbr)} kbps` : "Best Audio",
        type: "audio",
        ext: audioOnly[0].ext || "m4a",
        url: audioOnly[0].url,
        hasAudio: true,
        hasVideo: false,
      });
    }

    if (formats.length === 0 && info.url) {
      formats.push({
        id: "ytdlp-direct",
        label: "Media Utama",
        quality: "Original",
        type: "video",
        ext: info.ext || "mp4",
        url: info.url,
        hasAudio: true,
        hasVideo: true,
      });
    }

    if (formats.length === 0) return null;

    return {
      platform,
      originalUrl,
      resolvedUrl: info.webpage_url || originalUrl,
      title: info.title || "Social Media Download",
      description: info.description?.slice(0, 180),
      author: info.uploader,
      durationSeconds: info.duration ? Math.round(info.duration) : undefined,
      thumbnailUrl: info.thumbnail,
      mediaKind: formats.some((f) => f.type === "video") ? "video" : "audio",
      formats,
      extractedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function extractGenericOpenGraph(
  originalUrl: string,
  platform: MediaPlatform
): Promise<ExtractedMedia> {
  const response = await fetch(originalUrl, {
    method: "GET",
    headers: BROWSER_HEADERS,
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new ExtractorError(
      `Gagal mengambil halaman (${response.status}). Pastikan URL dapat diakses publik.`,
      502
    );
  }

  const contentType = response.headers.get("content-type") || "";
  if (
    contentType.startsWith("video/") ||
    contentType.startsWith("audio/") ||
    contentType.startsWith("image/")
  ) {
    const type = contentType.startsWith("video/")
      ? "video"
      : contentType.startsWith("audio/")
        ? "audio"
        : "image";
    const ext = contentType.split("/")[1]?.split(";")[0] || "bin";
    return {
      platform: "direct",
      originalUrl,
      resolvedUrl: response.url || originalUrl,
      title: "Direct Media File",
      thumbnailUrl: type === "image" ? response.url || originalUrl : undefined,
      mediaKind: type === "image" ? "photo" : type,
      formats: [
        {
          id: "direct-stream",
          label: `Media Langsung (${ext.toUpperCase()})`,
          quality: "Original",
          type,
          ext,
          url: response.url || originalUrl,
          mimeType: contentType,
        },
      ],
      extractedAt: new Date().toISOString(),
    };
  }

  const html = await response.text();
  const meta = extractMetaTags(html);
  const resolvedUrl = response.url || originalUrl;
  const formats: MediaFormat[] = [];
  const seen = new Set<string>();

  const videoCandidates = [
    meta["og:video:secure_url"],
    meta["og:video:url"],
    meta["og:video"],
    meta["twitter:player:stream"],
  ].filter(Boolean);

  for (const [idx, raw] of videoCandidates.entries()) {
    const clean = decodeHtmlEntities(raw);
    if (!clean.startsWith("http") || seen.has(clean)) continue;
    seen.add(clean);
    formats.push({
      id: `og-video-${idx + 1}`,
      label: "Video (MP4)",
      quality: "Standard",
      type: "video",
      ext: "mp4",
      url: clean,
      mimeType: "video/mp4",
      hasAudio: true,
      hasVideo: true,
    });
  }

  const audioCandidates = [meta["og:audio:secure_url"], meta["og:audio"]].filter(
    Boolean
  );
  for (const [idx, raw] of audioCandidates.entries()) {
    const clean = decodeHtmlEntities(raw);
    if (!clean.startsWith("http") || seen.has(clean)) continue;
    seen.add(clean);
    formats.push({
      id: `og-audio-${idx + 1}`,
      label: "Audio",
      quality: "Standard",
      type: "audio",
      ext: "mp3",
      url: clean,
      mimeType: "audio/mpeg",
      hasAudio: true,
      hasVideo: false,
    });
  }

  const imageUrl = meta["og:image:secure_url"] || meta["og:image"];
  if (imageUrl && imageUrl.startsWith("http") && !seen.has(imageUrl)) {
    seen.add(imageUrl);
    formats.push({
      id: "og-image",
      label: formats.length === 0 ? "Foto / Gambar" : "Thumbnail / Cover",
      quality: "Original",
      type: "image",
      ext: "jpg",
      url: decodeHtmlEntities(imageUrl),
      mimeType: "image/jpeg",
    });
  }

  if (formats.length === 0) {
    throw new ExtractorError(
      "Tidak ada media (video, audio, atau foto) yang dapat diekstrak dari URL tersebut. Coba URL publik dari Facebook, Instagram, TikTok, X, atau link file langsung.",
      404
    );
  }

  return {
    platform,
    originalUrl,
    resolvedUrl,
    title: meta["og:title"] || extractTitleTag(html) || "Media Sosial",
    description: meta["og:description"],
    thumbnailUrl: imageUrl ? decodeHtmlEntities(imageUrl) : undefined,
    mediaKind: formats.some((f) => f.type === "video")
      ? "video"
      : formats.some((f) => f.type === "audio")
        ? "audio"
        : "photo",
    formats,
    extractedAt: new Date().toISOString(),
  };
}
