export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBytes(
  bytes: Uint8Array,
  filename: string,
  mimeType: string
): void {
  const copy = new Uint8Array(bytes);
  downloadBlob(new Blob([copy], { type: mimeType }), filename);
}

export function downloadText(
  text: string,
  filename: string,
  mimeType: string
): void {
  downloadBlob(new Blob([text], { type: mimeType }), filename);
}

export function buildBaseFilename(filename: string, fallback: string): string {
  return (
    filename
      .replace(/\.[^.]+$/, "")
      .replace(/[\r\n\t\0<>:"/\\|?*]+/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || fallback
  );
}
