export type MediaPlatform =
  | "facebook"
  | "instagram"
  | "tiktok"
  | "x"
  | "youtube"
  | "direct"
  | "web";

export type MediaType = "video" | "audio" | "image";

export type MediaKind = "video" | "audio" | "photo" | "mixed";

export interface MediaFormat {
  id: string;
  label: string;
  quality: string;
  type: MediaType;
  ext: string;
  url: string;
  mimeType?: string;
  bitrate?: number;
  width?: number;
  height?: number;
  hasAudio?: boolean;
  hasVideo?: boolean;
  convertToMp3?: boolean;
  estimatedSizeLabel?: string;
}

export interface ExtractedMedia {
  platform: MediaPlatform;
  originalUrl: string;
  resolvedUrl: string;
  title: string;
  description?: string;
  author?: string;
  durationSeconds?: number;
  thumbnailUrl?: string;
  mediaKind: MediaKind;
  formats: MediaFormat[];
  extractedAt: string;
}

export class ExtractorError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ExtractorError";
    this.statusCode = statusCode;
  }
}
