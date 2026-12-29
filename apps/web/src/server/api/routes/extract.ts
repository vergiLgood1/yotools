import { ExtractorError, extractMediaFromUrl } from "@yotools/extractors";
import { jsonResponse } from "../http/json";

export async function handleExtract(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => null)) as {
      url?: unknown;
    } | null;
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      return jsonResponse(
        { error: "Masukkan URL media sosial terlebih dahulu." },
        { status: 400 }
      );
    }

    const result = await extractMediaFromUrl(rawUrl);
    return jsonResponse(result, { status: 200 });
  } catch (error) {
    if (error instanceof ExtractorError) {
      return jsonResponse({ error: error.message }, { status: error.statusCode });
    }
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "Permintaan ke server sumber melebihi batas waktu. Silakan coba lagi."
        : "Terjadi kesalahan saat mengekstrak URL media.";
    return jsonResponse({ error: message }, { status: 500 });
  }
}
