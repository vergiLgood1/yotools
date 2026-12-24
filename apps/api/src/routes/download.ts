import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  assertSafeExternalUrl,
  buildContentDisposition,
  ExtractorError,
  getCdnRequestHeaders,
  isFfmpegAvailable,
  readBufferWithLimit,
  safeFetch,
  sanitizeFilename,
} from "@yotools/extractors";
import { jsonResponse } from "../http/json";

const execFileAsync = promisify(execFile);
const MAX_TRANSCODE_BYTES = 150 * 1024 * 1024; // 150 MB guard for server MP3 transcoding

export async function handleDownload(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") || "";
  const rawFilename = searchParams.get("filename") || "yotools-media";
  const rawExt =
    (searchParams.get("ext") || "mp4").replace(/[^a-z0-9]/gi, "").toLowerCase() ||
    "mp4";
  const convert = searchParams.get("convert") || "";

  let tempDir: string | null = null;

  try {
    const safeUrl = assertSafeExternalUrl(rawUrl);
    const baseName = sanitizeFilename(rawFilename);

    const upstream = await safeFetch(safeUrl.toString(), {
      method: "GET",
      headers: getCdnRequestHeaders(safeUrl, "*/*"),
      signal: AbortSignal.timeout(60000),
    });

    if (!upstream.ok || !upstream.body) {
      return jsonResponse(
        {
          error: `Gagal mengunduh file dari CDN sumber (HTTP ${upstream.status}).`,
        },
        { status: 502 }
      );
    }

    if (convert === "mp3" && (await isFfmpegAvailable())) {
      const contentLength = Number(upstream.headers.get("content-length") || "0");
      if (contentLength > MAX_TRANSCODE_BYTES) {
        return jsonResponse(
          { error: "Ukuran file terlalu besar untuk konversi MP3 langsung." },
          { status: 413 }
        );
      }

      const inputBuffer = await readBufferWithLimit(upstream, MAX_TRANSCODE_BYTES);

      tempDir = await mkdtemp(path.join(os.tmpdir(), "yotools-"));
      const inputPath = path.join(tempDir, "input.media");
      const outputPath = path.join(tempDir, "output.mp3");

      await writeFile(inputPath, inputBuffer);
      await execFileAsync(
        "ffmpeg",
        [
          "-y",
          "-i",
          inputPath,
          "-vn",
          "-c:a",
          "libmp3lame",
          "-b:a",
          "192k",
          outputPath,
        ],
        { timeout: 60000 }
      );

      const mp3Buffer = await readFile(outputPath);

      return new Response(new Uint8Array(mp3Buffer), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Length": String(mp3Buffer.byteLength),
          "Content-Disposition": buildContentDisposition(baseName, "mp3"),
          "Cache-Control": "no-store",
        },
      });
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";
    const contentLength = upstream.headers.get("content-length");

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Disposition": buildContentDisposition(baseName, rawExt),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };

    if (contentLength) {
      headers["Content-Length"] = contentLength;
    }

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    if (error instanceof ExtractorError) {
      return jsonResponse({ error: error.message }, { status: error.statusCode });
    }
    return jsonResponse(
      { error: "Terjadi kesalahan saat memproses unduhan media." },
      { status: 500 }
    );
  } finally {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
