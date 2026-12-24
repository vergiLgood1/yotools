import { loadPdfJs, normalizePdfError } from "./pdf-render";

export interface PdfTextLine {
  text: string;
  fontSize: number;
}

export interface PdfTextPage {
  pageNumber: number;
  lines: PdfTextLine[];
  text: string;
}

interface RawTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
}

interface RawLine {
  y: number;
  fontSize: number;
  items: RawTextItem[];
}

export async function extractPdfTextPages(
  pdfBytes: Uint8Array | ArrayBuffer,
  pageIndices: number[]
): Promise<PdfTextPage[]> {
  if (pageIndices.length === 0) return [];

  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data:
      pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes),
    disableWorkerRendering: true,
  });

  let pdf;
  try {
    pdf = await loadingTask.promise;
  } catch (error) {
    await loadingTask.destroy().catch(() => undefined);
    throw normalizePdfError(error);
  }

  try {
    const pages: PdfTextPage[] = [];

    for (const pageIndex of pageIndices) {
      const pageNumber = pageIndex + 1;
      const page = await pdf.getPage(pageNumber);
      try {
        const content = await page.getTextContent();
        const rawLines: RawLine[] = [];

        for (const item of content.items) {
          if (!("str" in item) || !item.str.trim()) continue;
          const transform = Array.isArray(item.transform)
            ? item.transform
            : [1, 0, 0, 1, 0, 0];
          const x = Number(transform[4] ?? 0);
          const y = Number(transform[5] ?? 0);
          const fontSize =
            Math.abs(Number(item.height) || Number(transform[3]) || 12) || 12;
          const rawItem: RawTextItem = {
            str: item.str,
            x,
            y,
            width: Number(item.width) || 0,
            fontSize,
          };

          const tolerance = Math.max(1.5, fontSize * 0.35);
          const existing = rawLines.find(
            (line) => Math.abs(line.y - y) <= tolerance
          );
          if (existing) {
            existing.items.push(rawItem);
            existing.fontSize = Math.max(existing.fontSize, fontSize);
          } else {
            rawLines.push({
              y,
              fontSize,
              items: [rawItem],
            });
          }
        }

        rawLines.sort((a, b) => b.y - a.y);
        const lines: PdfTextLine[] = rawLines
          .map((line) => {
            const sortedItems = [...line.items].sort((a, b) => a.x - b.x);
            let text = "";
            let previousEnd: number | null = null;

            for (const item of sortedItems) {
              const needsSpace =
                text.length > 0 &&
                !text.endsWith(" ") &&
                !item.str.startsWith(" ") &&
                previousEnd !== null &&
                item.x - previousEnd > Math.max(0.8, line.fontSize * 0.12);
              if (needsSpace) text += " ";
              text += item.str;
              previousEnd = item.x + item.width;
            }

            return {
              text: text.replace(/\s+/g, " ").trim(),
              fontSize: line.fontSize,
            };
          })
          .filter((line) => line.text.length > 0);

        pages.push({
          pageNumber,
          lines,
          text: lines.map((line) => line.text).join("\n"),
        });
      } finally {
        page.cleanup();
      }
    }

    return pages;
  } catch (error) {
    throw normalizePdfError(error);
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}

export function buildPlainTextFromPages(pages: PdfTextPage[]): string {
  return pages
    .map((page) => `--- Halaman ${page.pageNumber} ---\n${page.text}`)
    .join("\n\n");
}

function getMedianFontSize(pages: PdfTextPage[]): number {
  const sizes = pages
    .flatMap((page) => page.lines.map((line) => line.fontSize))
    .filter((size) => Number.isFinite(size) && size > 0)
    .sort((a, b) => a - b);
  if (sizes.length === 0) return 12;
  return sizes[Math.floor(sizes.length / 2)] || 12;
}

function getHeadingPrefix(fontSize: number, median: number): string {
  if (fontSize >= median * 1.8) return "#";
  if (fontSize >= median * 1.4) return "##";
  if (fontSize >= median * 1.2) return "###";
  return "";
}

function isBulletLine(text: string): boolean {
  return /^[•●▪◦]\s*/.test(text);
}

function stripBullet(text: string): string {
  return text.replace(/^[•●▪◦]\s*/, "").trim();
}

export function buildMarkdownFromPages(pages: PdfTextPage[]): string {
  const median = getMedianFontSize(pages);
  const sections: string[] = [];

  for (const page of pages) {
    const blocks: string[] = [];
    let paragraph: string[] = [];
    let listItems: string[] = [];

    const flushParagraph = () => {
      if (paragraph.length > 0) {
        blocks.push(paragraph.join(" "));
        paragraph = [];
      }
    };

    const flushList = () => {
      if (listItems.length > 0) {
        blocks.push(listItems.map((item) => `- ${item}`).join("\n"));
        listItems = [];
      }
    };

    for (const line of page.lines) {
      if (isBulletLine(line.text)) {
        flushParagraph();
        listItems.push(stripBullet(line.text));
        continue;
      }
      flushList();

      const heading = getHeadingPrefix(line.fontSize, median);
      if (heading && line.text.length <= 140) {
        flushParagraph();
        blocks.push(`${heading} ${line.text}`);
        continue;
      }

      paragraph.push(line.text);
    }
    flushParagraph();
    flushList();

    if (blocks.length > 0) {
      sections.push(blocks.join("\n\n"));
    }
  }

  return sections.join("\n\n---\n\n");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildHtmlFromPages(pages: PdfTextPage[]): string {
  const median = getMedianFontSize(pages);
  const pageHtml: string[] = [];

  for (const page of pages) {
    const blocks: string[] = [];
    let paragraph: string[] = [];
    let listItems: string[] = [];

    const flushParagraph = () => {
      if (paragraph.length > 0) {
        blocks.push(`<p>${escapeHtml(paragraph.join(" "))}</p>`);
        paragraph = [];
      }
    };

    const flushList = () => {
      if (listItems.length > 0) {
        blocks.push(
          `<ul>${listItems
            .map((item) => `<li>${escapeHtml(item)}</li>`)
            .join("")}</ul>`
        );
        listItems = [];
      }
    };

    for (const line of page.lines) {
      if (isBulletLine(line.text)) {
        flushParagraph();
        listItems.push(stripBullet(line.text));
        continue;
      }
      flushList();

      const prefix = getHeadingPrefix(line.fontSize, median);
      if (prefix && line.text.length <= 140) {
        flushParagraph();
        const tag = prefix.length === 1 ? "h1" : prefix.length === 2 ? "h2" : "h3";
        blocks.push(`<${tag}>${escapeHtml(line.text)}</${tag}>`);
        continue;
      }

      paragraph.push(line.text);
    }
    flushParagraph();
    flushList();

    pageHtml.push(
      `<section data-page="${page.pageNumber}">\n${blocks.join("\n")}\n</section>`
    );
  }

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hasil Konversi PDF</title>
<style>
body { font-family: system-ui, sans-serif; line-height: 1.6; max-width: 780px; margin: 40px auto; padding: 0 20px; color: #18181b; }
section { margin-bottom: 48px; }
</style>
</head>
<body>
${pageHtml.join("\n")}
</body>
</html>`;
}
