import type {
  ExtractedMedia,
  MediaFormat,
  MediaPlatform,
} from "@/lib/extractors/types";

const HISTORY_STORAGE_KEY = "yotools:recent-extractions:v1";

export interface HistoryItem {
  url: string;
  title: string;
  platform: MediaPlatform;
  mediaKind: ExtractedMedia["mediaKind"];
  extractedAt: string;
}

export const PLATFORM_LABELS: Record<MediaPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X / Twitter",
  youtube: "YouTube",
  direct: "Direct Media",
  web: "Web Media",
};

export const MEDIA_KIND_LABELS: Record<ExtractedMedia["mediaKind"], string> = {
  video: "Video",
  audio: "Musik / Audio",
  photo: "Foto",
  mixed: "Video & Audio",
};

export function formatDuration(seconds?: number): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function loadExtractionHistory(): HistoryItem[] {
  try {
    const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as HistoryItem[];
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveExtractionHistory(
  prev: HistoryItem[],
  item: ExtractedMedia
): HistoryItem[] {
  const next: HistoryItem[] = [
    {
      url: item.originalUrl,
      title: item.title,
      platform: item.platform,
      mediaKind: item.mediaKind,
      extractedAt: item.extractedAt,
    },
    ...prev.filter((entry) => entry.url !== item.originalUrl),
  ].slice(0, 6);

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }

  return next;
}

export function clearExtractionHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function downloadMediaToDevice(
  format: MediaFormat,
  title: string,
  onProgress: (percent: number) => void
): Promise<void> {
  const params = new URLSearchParams({
    url: format.url,
    filename: title || "yotools-media",
    ext: format.ext,
  });
  if (format.convertToMp3) {
    params.set("convert", "mp3");
  }

  const res = await fetch(`/api/download?${params.toString()}`);
  if (!res.ok) {
    const errBody = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(errBody?.error || `Unduhan gagal (HTTP ${res.status}).`);
  }

  const contentLength = Number(res.headers.get("content-length") || "0");
  let blob: Blob;

  if (contentLength > 0 && res.body) {
    const reader = res.body.getReader();
    const chunks: BlobPart[] = [];
    let received = 0;

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        onProgress(Math.min(100, Math.round((received / contentLength) * 100)));
      }
    }

    blob = new Blob(chunks, {
      type:
        res.headers.get("content-type") ||
        format.mimeType ||
        "application/octet-stream",
    });
  } else {
    blob = await res.blob();
    onProgress(100);
  }

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  const safeName = (title || "yotools-media")
    .replace(/[<>:"/\\|?*]+/g, "")
    .trim()
    .slice(0, 64);
  anchor.download = `${safeName || "yotools-media"}.${format.ext}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
