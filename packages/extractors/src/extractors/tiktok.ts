import type { ExtractedMedia, MediaFormat } from "@yotools/contracts";
import { ExtractorError } from "../errors";
import { readTextWithLimit, safeFetch } from "../security";
import {
  BROWSER_HEADERS,
  decodeHtmlEntities,
  extractMetaTags,
  extractTitleTag,
  unescapeJsonString,
} from "./utils";

interface TikTokItemStruct {
  id?: string;
  desc?: string;
  author?: {
    nickname?: string;
    uniqueId?: string;
  };
  video?: {
    playAddr?: string;
    downloadAddr?: string;
    cover?: string;
    originCover?: string;
    duration?: number;
    bitrateInfo?: Array<{
      Bitrate?: number;
      GearName?: string;
      PlayAddr?: {
        UrlList?: string[];
        DataSize?: number;
      };
    }>;
  };
  music?: {
    playUrl?: string;
    title?: string;
    authorName?: string;
  };
  imagePost?: {
    images?: Array<{
      imageURL?: {
        urlList?: string[];
      };
    }>;
  };
}

function parseItemStruct(
  itemStruct: TikTokItemStruct,
  originalUrl: string,
  resolvedUrl: string
): ExtractedMedia | null {
  const formats: MediaFormat[] = [];
  const seen = new Set<string>();

  const push = (fmt: MediaFormat) => {
    if (seen.has(fmt.url)) return;
    seen.add(fmt.url);
    formats.push(fmt);
  };

  // 1) Bitrate variants (highest first)
  const bitrates = (itemStruct.video?.bitrateInfo || [])
    .slice()
    .sort((a, b) => (b.Bitrate ?? 0) - (a.Bitrate ?? 0));

  for (const [idx, variant] of bitrates.entries()) {
    const url = variant.PlayAddr?.UrlList?.[0];
    if (!url) continue;
    const clean = decodeHtmlEntities(unescapeJsonString(url));
    const kbps = variant.Bitrate ? `${Math.round(variant.Bitrate / 1000)} kbps` : "MP4";
    const sizeMb = variant.PlayAddr?.DataSize
      ? `~${(variant.PlayAddr.DataSize / (1024 * 1024)).toFixed(1)} MB`
      : undefined;

    push({
      id: `tt-vid-${idx + 1}`,
      label: idx === 0 ? "Video TikTok HD (MP4)" : `Video TikTok (${variant.GearName || kbps})`,
      quality: idx === 0 ? `HD · ${kbps}` : kbps,
      type: "video",
      ext: "mp4",
      url: clean,
      mimeType: "video/mp4",
      bitrate: variant.Bitrate,
      hasAudio: true,
      hasVideo: true,
      estimatedSizeLabel: sizeMb,
    });
  }

  // 2) Fallback playAddr / downloadAddr
  const directVideo = itemStruct.video?.playAddr || itemStruct.video?.downloadAddr;
  if (formats.length === 0 && directVideo) {
    push({
      id: "tt-vid-main",
      label: "Video TikTok (MP4)",
      quality: "HD MP4",
      type: "video",
      ext: "mp4",
      url: decodeHtmlEntities(unescapeJsonString(directVideo)),
      mimeType: "video/mp4",
      hasAudio: true,
      hasVideo: true,
    });
  }

  // 3) TikTok Photo Mode / Slideshow
  const slideshowImages = itemStruct.imagePost?.images || [];
  slideshowImages.forEach((img, idx) => {
    const url = img.imageURL?.urlList?.[0];
    if (!url) return;
    push({
      id: `tt-slide-${idx + 1}`,
      label: `Foto Slide #${idx + 1}`,
      quality: "Original",
      type: "image",
      ext: "jpg",
      url: decodeHtmlEntities(unescapeJsonString(url)),
      mimeType: "image/jpeg",
    });
  });

  // 4) Original Audio / Music
  if (itemStruct.music?.playUrl) {
    push({
      id: "tt-music",
      label: itemStruct.music.title
        ? `Musik: ${itemStruct.music.title}`
        : "Audio / Musik Asli",
      quality: "MP3 Audio",
      type: "audio",
      ext: "mp3",
      url: decodeHtmlEntities(unescapeJsonString(itemStruct.music.playUrl)),
      mimeType: "audio/mpeg",
      hasAudio: true,
      hasVideo: false,
    });
  }

  const coverUrl = itemStruct.video?.originCover || itemStruct.video?.cover;
  if (coverUrl && slideshowImages.length === 0) {
    push({
      id: "tt-cover",
      label: "Cover / Thumbnail",
      quality: "Thumbnail",
      type: "image",
      ext: "jpg",
      url: decodeHtmlEntities(unescapeJsonString(coverUrl)),
      mimeType: "image/jpeg",
    });
  }

  if (formats.length === 0) return null;

  const hasVideo = formats.some((f) => f.type === "video");
  const hasPhoto = slideshowImages.length > 0;
  const author = itemStruct.author?.nickname
    ? itemStruct.author.uniqueId
      ? `${itemStruct.author.nickname} (@${itemStruct.author.uniqueId})`
      : itemStruct.author.nickname
    : undefined;

  return {
    platform: "tiktok",
    originalUrl,
    resolvedUrl,
    title: itemStruct.desc?.slice(0, 100) || "TikTok Media",
    author,
    durationSeconds: itemStruct.video?.duration,
    thumbnailUrl: coverUrl ? decodeHtmlEntities(unescapeJsonString(coverUrl)) : undefined,
    mediaKind: hasVideo ? "video" : hasPhoto ? "photo" : "audio",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

async function tryHtmlStrategy(originalUrl: string): Promise<ExtractedMedia | null> {
  const res = await safeFetch(originalUrl, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://www.tiktok.com/",
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return null;
  const html = await readTextWithLimit(res);
  const resolvedUrl = res.url || originalUrl;

  const rehydrationMatch = html.match(
    /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
  );
  if (rehydrationMatch?.[1]) {
    try {
      const json = JSON.parse(rehydrationMatch[1]) as Record<string, unknown>;
      const defaultScope = (json["__DEFAULT_SCOPE__"] as Record<string, unknown>) || {};
      const videoDetail = (defaultScope["webapp.video-detail"] as Record<string, unknown>) || {};
      const itemInfo = (videoDetail["itemInfo"] as Record<string, unknown>) || {};
      const itemStruct = itemInfo["itemStruct"] as TikTokItemStruct | undefined;
      if (itemStruct) {
        const parsed = parseItemStruct(itemStruct, originalUrl, resolvedUrl);
        if (parsed) return parsed;
      }
    } catch {
      // Try SIGI_STATE fallback
    }
  }

  const sigiMatch = html.match(
    /<script[^>]*id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/
  );
  if (sigiMatch?.[1]) {
    try {
      const json = JSON.parse(sigiMatch[1]) as {
        ItemModule?: Record<string, TikTokItemStruct>;
      };
      const firstItem = Object.values(json.ItemModule || {})[0];
      if (firstItem) {
        const parsed = parseItemStruct(firstItem, originalUrl, resolvedUrl);
        if (parsed) return parsed;
      }
    } catch {
      // Continue to meta fallback
    }
  }

  const meta = extractMetaTags(html);
  const ogVideo = meta["og:video:secure_url"] || meta["og:video"];
  if (ogVideo) {
    return {
      platform: "tiktok",
      originalUrl,
      resolvedUrl,
      title: meta["og:title"] || extractTitleTag(html) || "TikTok Video",
      thumbnailUrl: meta["og:image"],
      mediaKind: "video",
      formats: [
        {
          id: "tt-og-video",
          label: "Video TikTok (MP4)",
          quality: "Standard MP4",
          type: "video",
          ext: "mp4",
          url: decodeHtmlEntities(ogVideo),
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
        },
      ],
      extractedAt: new Date().toISOString(),
    };
  }

  return null;
}

async function tryTikWmFallback(originalUrl: string): Promise<ExtractedMedia | null> {
  const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(originalUrl)}&hd=1`;
  const res = await fetch(apiUrl, {
    headers: {
      "User-Agent": BROWSER_HEADERS["User-Agent"],
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return null;
  const payload = (await res.json().catch(() => null)) as {
    code?: number;
    data?: {
      id?: string;
      title?: string;
      cover?: string;
      origin_cover?: string;
      duration?: number;
      play?: string;
      hdplay?: string;
      wmplay?: string;
      size?: number;
      hd_size?: number;
      music?: string;
      music_info?: { title?: string; author?: string };
      images?: string[];
      author?: { nickname?: string; unique_id?: string };
    };
  } | null;

  if (payload?.code !== 0 || !payload.data) return null;
  const d = payload.data;
  const formats: MediaFormat[] = [];

  if (d.hdplay) {
    formats.push({
      id: "tt-hd-nowm",
      label: "Video HD Tanpa Watermark (MP4)",
      quality: "HD MP4",
      type: "video",
      ext: "mp4",
      url: d.hdplay,
      mimeType: "video/mp4",
      hasAudio: true,
      hasVideo: true,
      estimatedSizeLabel: d.hd_size
        ? `~${(d.hd_size / (1024 * 1024)).toFixed(1)} MB`
        : undefined,
    });
  }

  if (d.play) {
    formats.push({
      id: "tt-sd-nowm",
      label: "Video Tanpa Watermark (MP4)",
      quality: "SD MP4",
      type: "video",
      ext: "mp4",
      url: d.play,
      mimeType: "video/mp4",
      hasAudio: true,
      hasVideo: true,
      estimatedSizeLabel: d.size
        ? `~${(d.size / (1024 * 1024)).toFixed(1)} MB`
        : undefined,
    });
  }

  if (Array.isArray(d.images) && d.images.length > 0) {
    d.images.forEach((imgUrl, idx) => {
      formats.push({
        id: `tt-slide-${idx + 1}`,
        label: `Foto Slide #${idx + 1}`,
        quality: "Original",
        type: "image",
        ext: "jpg",
        url: imgUrl,
        mimeType: "image/jpeg",
      });
    });
  }

  if (d.music) {
    formats.push({
      id: "tt-music-mp3",
      label: d.music_info?.title
        ? `Musik: ${d.music_info.title}`
        : "Audio / Musik Asli (MP3)",
      quality: "MP3 Audio",
      type: "audio",
      ext: "mp3",
      url: d.music,
      mimeType: "audio/mpeg",
      hasAudio: true,
      hasVideo: false,
    });
  }

  const thumb = d.origin_cover || d.cover;
  if (thumb && (!d.images || d.images.length === 0)) {
    formats.push({
      id: "tt-thumb",
      label: "Cover / Thumbnail",
      quality: "Thumbnail",
      type: "image",
      ext: "jpg",
      url: thumb,
      mimeType: "image/jpeg",
    });
  }

  if (formats.length === 0) return null;

  const author = d.author?.nickname
    ? d.author.unique_id
      ? `${d.author.nickname} (@${d.author.unique_id})`
      : d.author.nickname
    : undefined;

  return {
    platform: "tiktok",
    originalUrl,
    resolvedUrl: originalUrl,
    title: d.title?.slice(0, 100) || "TikTok Media",
    author,
    durationSeconds: d.duration,
    thumbnailUrl: thumb,
    mediaKind: d.images && d.images.length > 0 ? "photo" : "video",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

export async function extractTikTokMedia(
  originalUrl: string
): Promise<ExtractedMedia> {
  const htmlResult = await tryHtmlStrategy(originalUrl);
  if (htmlResult) return htmlResult;

  const fallbackResult = await tryTikWmFallback(originalUrl);
  if (fallbackResult) return fallbackResult;

  throw new ExtractorError(
    "Tidak dapat mengekstrak media dari tautan TikTok ini. Pastikan video bersifat publik dan tautan masih aktif.",
    404
  );
}
