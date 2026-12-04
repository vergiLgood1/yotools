export type OutputImageMime = "image/webp" | "image/jpeg" | "image/png";

export interface ImageOptimizeOptions {
  outputMime: OutputImageMime;
  quality: number; // 0.1 - 1.0
  maxDimension: number; // 0 = keep original
}

export interface OptimizedImageResult {
  id: string;
  originalName: string;
  outputName: string;
  originalSize: number;
  optimizedSize: number;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  outputMime: OutputImageMime;
  blob: Blob;
  previewUrl: string;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** exponent;
  return `${value >= 100 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
}

export function calculateScaledDimensions(
  width: number,
  height: number,
  maxDimension: number
): { width: number; height: number } {
  if (maxDimension <= 0 || (width <= maxDimension && height <= maxDimension)) {
    return { width, height };
  }

  const ratio = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export function buildOptimizedFilename(
  originalName: string,
  outputMime: OutputImageMime
): string {
  const base = originalName.replace(/\.[^.]+$/, "") || "image";
  const ext =
    outputMime === "image/webp"
      ? "webp"
      : outputMime === "image/jpeg"
        ? "jpg"
        : "png";
  return `${base}-optimized.${ext}`;
}

export async function optimizeImageFile(
  file: File,
  options: ImageOptimizeOptions
): Promise<OptimizedImageResult> {
  const bitmap = await createImageBitmap(file);

  try {
    const originalWidth = bitmap.width;
    const originalHeight = bitmap.height;
    const scaled = calculateScaledDimensions(
      originalWidth,
      originalHeight,
      options.maxDimension
    );

    const canvas = document.createElement("canvas");
    canvas.width = scaled.width;
    canvas.height = scaled.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung Canvas 2D context.");
    }

    if (options.outputMime === "image/jpeg") {
      // JPEG does not support alpha transparency; paint white background first
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, scaled.width, scaled.height);
    }

    ctx.drawImage(bitmap, 0, 0, scaled.width, scaled.height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error(`Gagal mengonversi ${file.name}.`));
          }
        },
        options.outputMime,
        options.outputMime === "image/png" ? undefined : options.quality
      );
    });

    const previewUrl = URL.createObjectURL(blob);

    return {
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      originalName: file.name,
      outputName: buildOptimizedFilename(file.name, options.outputMime),
      originalSize: file.size,
      optimizedSize: blob.size,
      originalWidth,
      originalHeight,
      outputWidth: scaled.width,
      outputHeight: scaled.height,
      outputMime: options.outputMime,
      blob,
      previewUrl,
    };
  } finally {
    bitmap.close();
  }
}
