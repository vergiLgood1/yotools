export type {
  ExtractedMedia,
  MediaFormat,
  MediaKind,
  MediaPlatform,
  MediaType,
} from "@yotools/contracts";

export class ExtractorError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ExtractorError";
    this.statusCode = statusCode;
  }
}
