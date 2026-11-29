import {
  ExtractedMedia,
  ExtractorError,
  MediaFormat,
} from "@/lib/extractors/types";
import {
  BROWSER_HEADERS,
  decodeHtmlEntities,
  extractMetaTags,
  extractTitleTag,
  isFfmpegAvailable,
  unescapeJsonString,
} from "@/lib/extractors/utils";

const IG_APP_ID = "936619743392459";

export function extractInstagramShortcode(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const match = parsed.pathname.match(
      /^\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i
    );
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

interface IgMediaNode {
  is_video?: boolean;
  video_url?: string;
  display_url?: string;
  video_duration?: number;
  dimensions?: { width?: number; height?: number };
  owner?: { username?: string; full_name?: string };
  edge_media_to_caption?: {
    edges?: Array<{ node?: { text?: string } }>;
  };
  edge_sidecar_to_children?: {
    edges?: Array<{ node?: IgMediaNode }>;
  };
  video_versions?: Array<{ url?: string; width?: number; height?: number }>;
  image_versions2?: {
    candidates?: Array<{ url?: string; width?: number; height?: number }>;
  };
  carousel_media?: IgMediaNode[];
  caption?: { text?: string };
  user?: { username?: string; full_name?: string };
}

function collectFormatsFromNode(
  node: IgMediaNode,
  formats: MediaFormat[],
  seenUrls: Set<string>,
  prefix = ""
): void {
  const push = (fmt: MediaFormat) => {
    if (seenUrls.has(fmt.url) && !fmt.convertToMp3) return;
    seenUrls.add(fmt.url);
    formats.push(fmt);
  };

  // Carousel / sidecar (GraphQL or v1/xdt schema)
  const sidecarEdges = node.edge_sidecar_to_children?.edges;
  if (Array.isArray(sidecarEdges) && sidecarEdges.length > 0) {
    sidecarEdges.forEach((edge, idx) => {
      if (edge.node) {
        collectFormatsFromNode(edge.node, formats, seenUrls, `Slide #${idx + 1} · `);
      }
    });
    return;
  }

  if (Array.isArray(node.carousel_media) && node.carousel_media.length > 0) {
    node.carousel_media.forEach((child, idx) => {
      collectFormatsFromNode(child, formats, seenUrls, `Slide #${idx + 1} · `);
    });
    return;
  }

  const videoUrl =
    node.video_url ||
    node.video_versions?.slice().sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]
      ?.url;

  if (videoUrl) {
    const cleanVideo = decodeHtmlEntities(unescapeJsonString(videoUrl));
    const width = node.dimensions?.width ?? node.video_versions?.[0]?.width;
    const height = node.dimensions?.height ?? node.video_versions?.[0]?.height;
    push({
      id: `ig-video-${formats.length + 1}`,
      label: `${prefix}Video Reels/Post (MP4)`,
      quality: height ? `${height}p MP4` : "HD MP4",
      type: "video",
      ext: "mp4",
      url: cleanVideo,
      mimeType: "video/mp4",
      width,
      height,
      hasAudio: true,
      hasVideo: true,
    });
  }

  const imageUrl =
    node.display_url ||
    node.image_versions2?.candidates
      ?.slice()
      .sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url;

  if (imageUrl) {
    const cleanImg = decodeHtmlEntities(unescapeJsonString(imageUrl));
    push({
      id: `ig-image-${formats.length + 1}`,
      label: videoUrl
        ? `${prefix}Cover / Thumbnail`
        : `${prefix}Foto Resolusi Asli`,
      quality: "Original",
      type: "image",
      ext: "jpg",
      url: cleanImg,
      mimeType: "image/jpeg",
    });
  }
}

async function tryEmbedStrategy(
  shortcode: string,
  originalUrl: string
): Promise<ExtractedMedia | null> {
  const embedUrl = `https://www.instagram.com/p/${shortcode}/embed/captioned/`;
  const res = await fetch(embedUrl, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://www.instagram.com/",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return null;
  const html = await res.text();
  const formats: MediaFormat[] = [];
  const seen = new Set<string>();

  let title = "Instagram Media";
  let author: string | undefined;
  let thumbnailUrl: string | undefined;
  let durationSeconds: number | undefined;

  // 1) Parse embedded contextJSON / gql_data if present
  const jsonPatterns = [
    /"gql_data":(\{"shortcode_media":[\s\S]*?\})\s*,\s*"[a-z_]+":/,
    /window\.__additionalDataLoaded\([^,]+,(\{[\s\S]*?\})\);/,
    /"shortcode_media":(\{[\s\S]*?\})\s*,\s*"extensions"/,
  ];

  for (const pat of jsonPatterns) {
    const match = html.match(pat);
    if (!match?.[1]) continue;
    try {
      const parsed = JSON.parse(match[1]) as {
        shortcode_media?: IgMediaNode;
        graphql?: { shortcode_media?: IgMediaNode };
      };
      const node = parsed.shortcode_media ?? parsed.graphql?.shortcode_media;
      if (node) {
        collectFormatsFromNode(node, formats, seen);
        const captionText =
          node.edge_media_to_caption?.edges?.[0]?.node?.text ?? node.caption?.text;
        if (captionText) title = captionText.slice(0, 90);
        const owner = node.owner ?? node.user;
        if (owner?.username) {
          author = owner.full_name
            ? `${owner.full_name} (@${owner.username})`
            : `@${owner.username}`;
        }
        if (node.display_url) {
          thumbnailUrl = decodeHtmlEntities(unescapeJsonString(node.display_url));
        }
        if (node.video_duration) {
          durationSeconds = Math.round(node.video_duration);
        }
        break;
      }
    } catch {
      // Try next JSON pattern
    }
  }

  // 2) Fallback: regex direct video_url / display_url / HTML tags in embed HTML
  if (formats.length === 0) {
    const videoMatches = [...html.matchAll(/"video_url":"(https:[^"]+)"/g)];
    for (const m of videoMatches) {
      const url = decodeHtmlEntities(unescapeJsonString(m[1]));
      if (!seen.has(url)) {
        seen.add(url);
        formats.push({
          id: `ig-embed-vid-${formats.length + 1}`,
          label: "Video Instagram (MP4)",
          quality: "HD MP4",
          type: "video",
          ext: "mp4",
          url,
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
        });
      }
    }

    const imgMatch =
      html.match(/class="EmbeddedMediaImage"[^>]+src="([^"]+)"/i) ||
      html.match(/"display_url":"(https:[^"]+)"/);
    if (imgMatch?.[1]) {
      const imgUrl = decodeHtmlEntities(unescapeJsonString(imgMatch[1]));
      thumbnailUrl = imgUrl;
      if (!seen.has(imgUrl)) {
        seen.add(imgUrl);
        formats.push({
          id: "ig-embed-img",
          label: formats.length > 0 ? "Cover / Thumbnail" : "Foto Instagram",
          quality: "Original",
          type: "image",
          ext: "jpg",
          url: imgUrl,
          mimeType: "image/jpeg",
        });
      }
    }
  }

  if (formats.length === 0) return null;

  const firstVideo = formats.find((f) => f.type === "video");
  if (firstVideo && (await isFfmpegAvailable())) {
    formats.push({
      id: "ig-audio-mp3",
      label: "Audio Ekstrak (MP3)",
      quality: "192 kbps MP3",
      type: "audio",
      ext: "mp3",
      url: firstVideo.url,
      mimeType: "audio/mpeg",
      convertToMp3: true,
      hasAudio: true,
      hasVideo: false,
    });
  }

  return {
    platform: "instagram",
    originalUrl,
    resolvedUrl: `https://www.instagram.com/p/${shortcode}/`,
    title,
    author,
    durationSeconds,
    thumbnailUrl,
    mediaKind: firstVideo ? "video" : "photo",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

async function tryGraphQlStrategy(
  shortcode: string,
  originalUrl: string
): Promise<ExtractedMedia | null> {
  const params = new URLSearchParams({
    doc_id: "8845758582119845",
    variables: JSON.stringify({ shortcode }),
  });

  const res = await fetch(`https://www.instagram.com/graphql/query/?${params.toString()}`, {
    method: "POST",
    headers: {
      "User-Agent": BROWSER_HEADERS["User-Agent"],
      Accept: "*/*",
      "X-IG-App-ID": IG_APP_ID,
      Referer: `https://www.instagram.com/p/${shortcode}/`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return null;

  const json = (await res.json().catch(() => null)) as {
    data?: { xdt_shortcode_media?: IgMediaNode };
  } | null;

  const node = json?.data?.xdt_shortcode_media;
  if (!node) return null;

  const formats: MediaFormat[] = [];
  const seen = new Set<string>();
  collectFormatsFromNode(node, formats, seen);
  if (formats.length === 0) return null;

  const firstVideo = formats.find((f) => f.type === "video");
  if (firstVideo && (await isFfmpegAvailable())) {
    formats.push({
      id: "ig-gql-audio-mp3",
      label: "Audio Ekstrak (MP3)",
      quality: "192 kbps MP3",
      type: "audio",
      ext: "mp3",
      url: firstVideo.url,
      mimeType: "audio/mpeg",
      convertToMp3: true,
      hasAudio: true,
      hasVideo: false,
    });
  }

  const owner = node.owner ?? node.user;
  const caption =
    node.edge_media_to_caption?.edges?.[0]?.node?.text ?? node.caption?.text;

  return {
    platform: "instagram",
    originalUrl,
    resolvedUrl: `https://www.instagram.com/p/${shortcode}/`,
    title: caption?.slice(0, 90) || "Instagram Media",
    author: owner?.username ? `@${owner.username}` : undefined,
    durationSeconds: node.video_duration ? Math.round(node.video_duration) : undefined,
    thumbnailUrl:
      node.display_url ?? node.image_versions2?.candidates?.[0]?.url,
    mediaKind: firstVideo ? "video" : "photo",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

export async function extractInstagramMedia(
  originalUrl: string
): Promise<ExtractedMedia> {
  let targetUrl = originalUrl;
  let shortcode = extractInstagramShortcode(targetUrl);

  // Resolve /share/reel/... or /share/p/... redirects to get canonical shortcode
  if (!shortcode) {
    const redirectRes = await fetch(originalUrl, {
      method: "GET",
      headers: BROWSER_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
    });
    targetUrl = redirectRes.url || originalUrl;
    shortcode = extractInstagramShortcode(targetUrl);

    if (!shortcode && redirectRes.ok) {
      const html = await redirectRes.text();
      const meta = extractMetaTags(html);
      const videoUrl = meta["og:video:secure_url"] || meta["og:video"];
      const imageUrl = meta["og:image:secure_url"] || meta["og:image"];
      const formats: MediaFormat[] = [];

      if (videoUrl) {
        formats.push({
          id: "ig-og-video",
          label: "Video Instagram (MP4)",
          quality: "Standard MP4",
          type: "video",
          ext: "mp4",
          url: decodeHtmlEntities(videoUrl),
          mimeType: "video/mp4",
          hasAudio: true,
          hasVideo: true,
        });
      }
      if (imageUrl) {
        formats.push({
          id: "ig-og-image",
          label: videoUrl ? "Cover / Thumbnail" : "Foto Instagram",
          quality: "Original",
          type: "image",
          ext: "jpg",
          url: decodeHtmlEntities(imageUrl),
          mimeType: "image/jpeg",
        });
      }
      if (formats.length > 0) {
        return {
          platform: "instagram",
          originalUrl,
          resolvedUrl: targetUrl,
          title: meta["og:title"] || extractTitleTag(html) || "Instagram Media",
          thumbnailUrl: imageUrl ? decodeHtmlEntities(imageUrl) : undefined,
          mediaKind: videoUrl ? "video" : "photo",
          formats,
          extractedAt: new Date().toISOString(),
        };
      }
    }
  }

  if (shortcode) {
    const embedResult = await tryEmbedStrategy(shortcode, originalUrl);
    if (embedResult) return embedResult;

    const gqlResult = await tryGraphQlStrategy(shortcode, originalUrl);
    if (gqlResult) return gqlResult;
  }

  throw new ExtractorError(
    "Tidak dapat mengekstrak media dari tautan Instagram ini. Konten mungkin bersifat privat, dibatasi usia, atau memerlukan login.",
    404
  );
}
