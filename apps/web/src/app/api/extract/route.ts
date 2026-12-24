import { NextRequest, NextResponse } from "next/server";
import { extractMediaFromUrl } from "@/lib/extractors";
import { ExtractorError } from "@/lib/extractors/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      return NextResponse.json(
        { error: "Masukkan URL media sosial terlebih dahulu." },
        { status: 400 }
      );
    }

    const result = await extractMediaFromUrl(rawUrl);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof ExtractorError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "Permintaan ke server sumber melebihi batas waktu. Silakan coba lagi."
        : "Terjadi kesalahan saat mengekstrak URL media.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
