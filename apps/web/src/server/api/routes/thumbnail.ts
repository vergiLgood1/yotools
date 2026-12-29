import {
  assertSafeExternalUrl,
  ExtractorError,
  getCdnRequestHeaders,
  safeFetch,
} from "@yotools/extractors";
import { jsonResponse } from "../http/json";

const SAFE_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function handleThumbnail(request: Request): Promise<Response> {
  const rawUrl = new URL(request.url).searchParams.get("url") || "";
  if (!rawUrl) {
    return jsonResponse({ error: "URL thumbnail kosong." }, { status: 400 });
  }

  try {
    const safeUrl = assertSafeExternalUrl(rawUrl);
    const upstream = await safeFetch(safeUrl.toString(), {
      method: "GET",
      headers: getCdnRequestHeaders(
        safeUrl,
        "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
      ),
      signal: AbortSignal.timeout(12000),
    });

    if (!upstream.ok || !upstream.body) {
      return jsonResponse({ error: "Thumbnail tidak tersedia." }, { status: 404 });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const mimeBase = contentType.split(";")[0]?.trim().toLowerCase() || "";
    if (!SAFE_IMAGE_MIME_TYPES.has(mimeBase)) {
      return jsonResponse(
        { error: "Format gambar tidak didukung." },
        { status: 415 }
      );
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": mimeBase,
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    if (error instanceof ExtractorError) {
      return jsonResponse({ error: error.message }, { status: error.statusCode });
    }
    return jsonResponse({ error: "Gagal memuat thumbnail." }, { status: 500 });
  }
}
