import { degrees, PDFDocument, type PDFPage } from "pdf-lib";

export const A4_PAGE_WIDTH = 595.28;
export const A4_PAGE_HEIGHT = 841.89;

function normalizeRotation(angle: number): 0 | 90 | 180 | 270 {
  const normalized = (((Math.round(angle / 90) * 90) % 360) + 360) % 360;
  return normalized as 0 | 90 | 180 | 270;
}

export async function addPdfPageOnA4(
  target: PDFDocument,
  sourcePage: PDFPage
): Promise<PDFPage> {
  const outputPage = target.addPage([A4_PAGE_WIDTH, A4_PAGE_HEIGHT]);
  const crop = sourcePage.getCropBox();
  const width = crop.width > 0 ? crop.width : sourcePage.getWidth();
  const height = crop.height > 0 ? crop.height : sourcePage.getHeight();

  if (width <= 0 || height <= 0 || !sourcePage.node.Contents()) {
    return outputPage;
  }

  const rotation = normalizeRotation(sourcePage.getRotation().angle);
  const rotated = rotation === 90 || rotation === 270;
  const displayWidth = rotated ? height : width;
  const displayHeight = rotated ? width : height;
  const scale = Math.min(
    A4_PAGE_WIDTH / displayWidth,
    A4_PAGE_HEIGHT / displayHeight
  );
  const drawWidth = width * scale;
  const drawHeight = height * scale;

  let x = (A4_PAGE_WIDTH - drawWidth) / 2;
  let y = (A4_PAGE_HEIGHT - drawHeight) / 2;
  if (rotation === 90) {
    x = (A4_PAGE_WIDTH - drawHeight) / 2;
    y = (A4_PAGE_HEIGHT + drawWidth) / 2;
  } else if (rotation === 180) {
    x = (A4_PAGE_WIDTH + drawWidth) / 2;
    y = (A4_PAGE_HEIGHT + drawHeight) / 2;
  } else if (rotation === 270) {
    x = (A4_PAGE_WIDTH + drawHeight) / 2;
    y = (A4_PAGE_HEIGHT - drawWidth) / 2;
  }

  const embeddedPage = await target.embedPage(sourcePage, {
    left: crop.x,
    bottom: crop.y,
    right: crop.x + width,
    top: crop.y + height,
  });

  outputPage.drawPage(embeddedPage, {
    x,
    y,
    width: drawWidth,
    height: drawHeight,
    rotate: degrees(-rotation),
  });

  return outputPage;
}
