import { NextRequest, NextResponse } from "next/server";
import { ExtractorError } from "@/lib/extractors/types";
import { BROWSER_HEADERS } from "@/lib/extractors/utils";
import { assertSafeExternalUrl } from "@/lib/security";

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url") || "";
  if (!rawUrl) {
    return NextResponse.json({ error: "URL thumbnail kosong." }, { status: 400 });
  }

  try {
    const safeUrl = assertSafeExternalUrl(rawUrl);
    const upstream = await fetch(safeUrl.toString(), {
      method: "GET",
      headers: {
        "User-Agent": BROWSER_HEADERS["User-Agent"],
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "Thumbnail tidak tersedia." }, { status: 404 });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "Respons bukan gambar." }, { status: 415 });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    if (error instanceof ExtractorError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Gagal memuat thumbnail." }, { status: 500 });
  }
}
