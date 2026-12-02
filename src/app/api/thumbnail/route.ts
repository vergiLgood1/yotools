import { NextRequest, NextResponse } from "next/server";
import { ExtractorError } from "@/lib/extractors/types";
import { getCdnRequestHeaders } from "@/lib/extractors/utils";
import { assertSafeExternalUrl, safeFetch } from "@/lib/security";

const SAFE_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url") || "";
  if (!rawUrl) {
    return NextResponse.json({ error: "URL thumbnail kosong." }, { status: 400 });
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
      return NextResponse.json({ error: "Thumbnail tidak tersedia." }, { status: 404 });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const mimeBase = contentType.split(";")[0]?.trim().toLowerCase() || "";
    if (!SAFE_IMAGE_MIME_TYPES.has(mimeBase)) {
      return NextResponse.json({ error: "Format gambar tidak didukung." }, { status: 415 });
    }

    return new NextResponse(upstream.body, {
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
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Gagal memuat thumbnail." }, { status: 500 });
  }
}
