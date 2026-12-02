import { ExtractorError } from "@/lib/extractors/types";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "0.0.0.0",
  "127.0.0.1",
  "::1",
  "[::1]",
  "metadata.google.internal",
  "169.254.169.254",
]);

function isPrivateIpv4(hostname: string): boolean {
  const parts = hostname.split(".");
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  const [a, b] = nums;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isPrivateIpv6(hostname: string): boolean {
  const cleaned = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!cleaned.includes(":")) return false;
  if (cleaned === "::" || cleaned === "::1") return true;
  if (cleaned.startsWith("fe80:")) return true;
  if (cleaned.startsWith("fc") || cleaned.startsWith("fd")) return true;
  if (cleaned.startsWith("::ffff:")) {
    const v4Part = cleaned.slice(7);
    return isPrivateIpv4(v4Part);
  }
  return false;
}

const MAX_URL_LENGTH = 2048;

export function assertSafeExternalUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (trimmed.length > MAX_URL_LENGTH) {
    throw new ExtractorError("URL terlalu panjang (maksimal 2048 karakter).", 400);
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ExtractorError("Format URL tidak valid. Pastikan dimulai dengan http:// atau https://", 400);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ExtractorError("Hanya protokol HTTP dan HTTPS yang didukung.", 400);
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || BLOCKED_HOSTNAMES.has(host) || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new ExtractorError("Host URL tidak diizinkan.", 403);
  }

  if (isPrivateIpv4(host) || isPrivateIpv6(host)) {
    throw new ExtractorError("Alamat IP privat atau lokal tidak diizinkan.", 403);
  }

  return parsed;
}

export function sanitizeFilename(name: string, fallback = "yotools-media"): string {
  const cleaned = name
    .replace(/[\r\n\t\0]/g, " ")
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return cleaned || fallback;
}

export function buildContentDisposition(name: string, ext: string, fallback = "yotools-media"): string {
  const safeBase = sanitizeFilename(name, fallback);
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  const utf8Filename = `${safeBase}.${safeExt}`;
  const asciiBase =
    safeBase
      .replace(/[^\x20-\x7E]/g, "")
      .replace(/\s+/g, " ")
      .trim() || fallback;
  const encodedName = encodeURIComponent(utf8Filename);
  return `attachment; filename="${asciiBase}.${safeExt}"; filename*=UTF-8''${encodedName}`;
}

export async function safeFetch(
  rawUrl: string,
  init: RequestInit = {},
  maxRedirects = 5
): Promise<Response> {
  let currentUrl = assertSafeExternalUrl(rawUrl);

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const res = await fetch(currentUrl.toString(), {
      ...init,
      redirect: "manual",
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) {
        throw new ExtractorError("Redirect tidak valid dari server sumber.", 502);
      }
      if (hop === maxRedirects) {
        throw new ExtractorError("Terlalu banyak pengalihan (redirect) URL.", 502);
      }
      const nextUrl = new URL(location, currentUrl);
      currentUrl = assertSafeExternalUrl(nextUrl.toString());
      continue;
    }

    return res;
  }

  throw new ExtractorError("Terlalu banyak pengalihan (redirect) URL.", 502);
}
