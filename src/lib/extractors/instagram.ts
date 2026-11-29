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
const IG_GRAPHQL_DOC_IDS = ["8845758582119845", "10015901848480474"];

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

async function appendMp3IfAvailable(formats: MediaFormat[], idPrefix: string): Promise<void> {
  const firstVideo = formats.find((f) => f.type === "video");
  if (firstVideo && (await isFfmpegAvailable())) {
    formats.push({
      id: `${idPrefix}-audio-mp3`,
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
}

function buildResultFromNode(
  node: IgMediaNode,
  shortcode: string,
  originalUrl: string,
  formats: MediaFormat[]
): ExtractedMedia {
  const firstVideo = formats.find((f) => f.type === "video");
  const owner = node.owner ?? node.user;
  const caption =
    node.edge_media_to_caption?.edges?.[0]?.node?.text ?? node.caption?.text;
  const thumb =
    node.display_url ?? node.image_versions2?.candidates?.[0]?.url;

  return {
    platform: "instagram",
    originalUrl,
    resolvedUrl: `https://www.instagram.com/p/${shortcode}/`,
    title: caption?.slice(0, 90) || "Instagram Media",
    author: owner?.username
      ? owner.full_name
        ? `${owner.full_name} (@${owner.username})`
        : `@${owner.username}`
      : undefined,
    durationSeconds: node.video_duration ? Math.round(node.video_duration) : undefined,
    thumbnailUrl: thumb ? decodeHtmlEntities(unescapeJsonString(thumb)) : undefined,
    mediaKind: firstVideo ? "video" : "photo",
    formats,
    extractedAt: new Date().toISOString(),
  };
}

export function extractEmbedContextNode(html: string): IgMediaNode | null {
  // 1) Modern Meta embed wraps contextJSON as an escaped JSON string inside ServerJS
  const contextMatch = html.match(/"contextJSON":"((?:[^"\\]|\\.)*)"/);
  if (contextMatch?.[1]) {
    try {
      const unescapedJson = JSON.parse(`"${contextMatch[1]}"`) as string;
      const contextObj = JSON.parse(unescapedJson) as {
        gql_data?: { shortcode_media?: IgMediaNode };
        media?: IgMediaNode;
      };
      const node = contextObj.gql_data?.shortcode_media ?? contextObj.media;
      if (node) return node;
    } catch {
      // Fall through to legacy JSON patterns
    }
  }

  // 2) Legacy unescaped JSON patterns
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
      if (node) return node;
    } catch {
      // Try next JSON pattern
    }
  }

  return null;
}

interface EmbedResultWithConfidence {
  media: ExtractedMedia;
  hasVideoOrStructured: boolean;
}

async function tryEmbedStrategy(
  shortcode: string,
  originalUrl: string
): Promise<EmbedResultWithConfidence | null> {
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

  const structuredNode = extractEmbedContextNode(html);
  if (structuredNode) {
    collectFormatsFromNode(structuredNode, formats, seen);
    if (formats.length > 0) {
      await appendMp3IfAvailable(formats, "ig");
      const media = buildResultFromNode(structuredNode, shortcode, originalUrl, formats);
      const hasVideo = formats.some((f) => f.type === "video");
      // If structured node explicitly says is_video=true but video_url was stripped,
      // allow fallback strategies to try fetching the actual video URL.
      return {
        media,
        hasVideoOrStructured: !structuredNode.is_video || hasVideo,
      };
    }
  }

  // Fallback: regex direct video_url (both normal and escaped quotes inside JS strings)
  const videoMatches = [
    ...html.matchAll(/\\?"video_url\\?":\\?"(https:[^"\\]+(?:\\.[^"\\]+)*)\\?"/g),
  ];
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

  let thumbnailUrl: string | undefined;
  const imgMatch =
    html.match(/class="EmbeddedMediaImage"[^>]+src="([^"]+)"/i) ||
    html.match(/\\?"display_url\\?":\\?"(https:[^"\\]+(?:\\.[^"\\]+)*)\\?"/);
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

  if (formats.length === 0) return null;

  await appendMp3IfAvailable(formats, "ig");
  const firstVideo = formats.find((f) => f.type === "video");

  return {
    media: {
      platform: "instagram",
      originalUrl,
      resolvedUrl: `https://www.instagram.com/p/${shortcode}/`,
      title: "Instagram Media",
      thumbnailUrl,
      mediaKind: firstVideo ? "video" : "photo",
      formats,
      extractedAt: new Date().toISOString(),
    },
    hasVideoOrStructured: Boolean(firstVideo),
  };
}

async function tryGraphQlStrategy(
  shortcode: string,
  originalUrl: string
): Promise<ExtractedMedia | null> {
  for (const docId of IG_GRAPHQL_DOC_IDS) {
    const body = new URLSearchParams({
      doc_id: docId,
      variables: JSON.stringify({ shortcode }),
    }).toString();

    const res = await fetch("https://www.instagram.com/graphql/query", {
      method: "POST",
      headers: {
        "User-Agent": BROWSER_HEADERS["User-Agent"],
        Accept: "*/*",
        "X-IG-App-ID": IG_APP_ID,
        Referer: `https://www.instagram.com/p/${shortcode}/`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) continue;

    const json = (await res.json().catch(() => null)) as {
      data?: {
        xdt_shortcode_media?: IgMediaNode;
        shortcode_media?: IgMediaNode;
      };
    } | null;

    const node = json?.data?.xdt_shortcode_media ?? json?.data?.shortcode_media;
    if (!node) continue;

    const formats: MediaFormat[] = [];
    const seen = new Set<string>();
    collectFormatsFromNode(node, formats, seen);
    if (formats.length === 0) continue;

    await appendMp3IfAvailable(formats, "ig-gql");
    return buildResultFromNode(node, shortcode, originalUrl, formats);
  }

  return null;
}

function findMediaNodeInObject(obj: unknown, depth = 0): IgMediaNode | null {
  if (!obj || typeof obj !== "object" || depth > 8) return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findMediaNodeInObject(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  const record = obj as Record<string, unknown>;
  if (
    Array.isArray(record.video_versions) ||
    typeof record.video_url === "string" ||
    Array.isArray(record.carousel_media) ||
    (record.edge_sidecar_to_children && typeof record.edge_sidecar_to_children === "object")
  ) {
    return record as IgMediaNode;
  }

  for (const value of Object.values(record)) {
    const found = findMediaNodeInObject(value, depth + 1);
    if (found) return found;
  }
  return null;
}

async function tryPageHtmlStrategy(
  shortcode: string,
  targetUrl: string,
  originalUrl: string
): Promise<ExtractedMedia | null> {
  const res = await fetch(targetUrl, {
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

  // Scan embedded <script type="application/json"...> payloads (data-sjs)
  const scriptRegex = /<script[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let scriptMatch: RegExpExecArray | null;
  while ((scriptMatch = scriptRegex.exec(html)) !== null) {
    const rawJson = scriptMatch[1]?.trim();
    if (!rawJson || (!rawJson.includes("video_versions") && !rawJson.includes("video_url") && !rawJson.includes("carousel_media"))) {
      continue;
    }
    try {
      const parsed = JSON.parse(rawJson);
      const node = findMediaNodeInObject(parsed);
      if (node) {
        collectFormatsFromNode(node, formats, seen);
        if (formats.length > 0) {
          await appendMp3IfAvailable(formats, "ig-html");
          return buildResultFromNode(node, shortcode, originalUrl, formats);
        }
      }
    } catch {
      // Continue scanning other script blocks
    }
  }

  // Regex fallback for video_versions / video_url / og:video
  const videoMatches = [
    ...html.matchAll(/"video_url":"(https:[^"]+)"/g),
  ];
  for (const m of videoMatches) {
    const url = decodeHtmlEntities(unescapeJsonString(m[1]));
    if (!seen.has(url)) {
      seen.add(url);
      formats.push({
        id: `ig-page-vid-${formats.length + 1}`,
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

  const meta = extractMetaTags(html);
  const ogVideo = meta["og:video:secure_url"] || meta["og:video"];
  if (ogVideo && !seen.has(ogVideo)) {
    seen.add(ogVideo);
    formats.push({
      id: "ig-og-video",
      label: "Video Instagram (MP4)",
      quality: "Standard MP4",
      type: "video",
      ext: "mp4",
      url: decodeHtmlEntities(ogVideo),
      mimeType: "video/mp4",
      hasAudio: true,
      hasVideo: true,
    });
  }

  if (formats.length === 0) return null;

  await appendMp3IfAvailable(formats, "ig-page");
  const ogImage = meta["og:image:secure_url"] || meta["og:image"];
  if (ogImage && !seen.has(ogImage)) {
    formats.push({
      id: "ig-page-thumb",
      label: "Cover / Thumbnail",
      quality: "Original",
      type: "image",
      ext: "jpg",
      url: decodeHtmlEntities(ogImage),
      mimeType: "image/jpeg",
    });
  }

  return {
    platform: "instagram",
    originalUrl,
    resolvedUrl: res.url || targetUrl,
    title: meta["og:title"] || extractTitleTag(html) || "Instagram Media",
    thumbnailUrl: ogImage ? decodeHtmlEntities(ogImage) : undefined,
    mediaKind: "video",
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
    if (embedResult?.hasVideoOrStructured) {
      return embedResult.media;
    }

    const gqlResult = await tryGraphQlStrategy(shortcode, originalUrl);
    if (gqlResult) return gqlResult;

    const pageResult = await tryPageHtmlStrategy(shortcode, targetUrl, originalUrl);
    if (pageResult) return pageResult;

    if (embedResult) return embedResult.media;
  }

  throw new ExtractorError(
    "Tidak dapat mengekstrak media dari tautan Instagram ini. Konten mungkin bersifat privat, dibatasi usia, atau memerlukan login.",
    404
  );
}
