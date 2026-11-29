import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { ExtractorError } from "@/lib/extractors/types";
import { BROWSER_HEADERS, isFfmpegAvailable } from "@/lib/extractors/utils";
import { assertSafeExternalUrl, sanitizeFilename } from "@/lib/security";

const execFileAsync = promisify(execFile);
const MAX_TRANSCODE_BYTES = 150 * 1024 * 1024; // 150 MB guard for server MP3 transcoding

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawUrl = searchParams.get("url") || "";
  const rawFilename = searchParams.get("filename") || "yotools-media";
  const rawExt = (searchParams.get("ext") || "mp4").replace(/[^a-z0-9]/gi, "").toLowerCase() || "mp4";
  const convert = searchParams.get("convert") || "";

  let tempDir: string | null = null;

  try {
    const safeUrl = assertSafeExternalUrl(rawUrl);
    const baseName = sanitizeFilename(rawFilename);

    const upstream = await fetch(safeUrl.toString(), {
      method: "GET",
      headers: {
        "User-Agent": BROWSER_HEADERS["User-Agent"],
        Accept: "*/*",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(60000),
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Gagal mengunduh file dari CDN sumber (HTTP ${upstream.status}).` },
        { status: 502 }
      );
    }

    if (convert === "mp3" && (await isFfmpegAvailable())) {
      const contentLength = Number(upstream.headers.get("content-length") || "0");
      if (contentLength > MAX_TRANSCODE_BYTES) {
        return NextResponse.json(
          { error: "Ukuran file terlalu besar untuk konversi MP3 langsung." },
          { status: 413 }
        );
      }

      const arrayBuffer = await upstream.arrayBuffer();
      if (arrayBuffer.byteLength > MAX_TRANSCODE_BYTES) {
        return NextResponse.json(
          { error: "Ukuran file terlalu besar untuk konversi MP3 langsung." },
          { status: 413 }
        );
      }

      tempDir = await mkdtemp(path.join(os.tmpdir(), "yotools-"));
      const inputPath = path.join(tempDir, "input.media");
      const outputPath = path.join(tempDir, "output.mp3");

      await writeFile(inputPath, Buffer.from(arrayBuffer));
      await execFileAsync(
        "ffmpeg",
        ["-y", "-i", inputPath, "-vn", "-c:a", "libmp3lame", "-b:a", "192k", outputPath],
        { timeout: 60000 }
      );

      const mp3Buffer = await readFile(outputPath);
      const encodedName = encodeURIComponent(`${baseName}.mp3`);

      return new NextResponse(mp3Buffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Length": String(mp3Buffer.byteLength),
          "Content-Disposition": `attachment; filename="${baseName}.mp3"; filename*=UTF-8''${encodedName}`,
          "Cache-Control": "no-store",
        },
      });
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const contentLength = upstream.headers.get("content-length");
    const finalFileName = `${baseName}.${rawExt}`;
    const encodedName = encodeURIComponent(finalFileName);

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${finalFileName}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "no-store",
    };

    if (contentLength) {
      headers["Content-Length"] = contentLength;
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    if (error instanceof ExtractorError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses unduhan media." },
      { status: 500 }
    );
  } finally {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
