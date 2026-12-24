import { describe, expect, it } from "bun:test";
import {
  buildHtmlFromPages,
  buildMarkdownFromPages,
  buildPlainTextFromPages,
  type PdfTextPage,
} from "../pdf-text";
import { normalizePdfError } from "../pdf-render";

const SAMPLE_PAGES: PdfTextPage[] = [
  {
    pageNumber: 1,
    lines: [
      { text: "Judul Laporan", fontSize: 24 },
      { text: "Pengantar dokumen ini.", fontSize: 12 },
      { text: "Kesimpulan akhir.", fontSize: 12 },
      { text: "• Poin pertama", fontSize: 12 },
      { text: "• Poin <kedua>", fontSize: 12 },
    ],
    text: "Judul Laporan\nPengantar dokumen ini.\nKesimpulan akhir.\n• Poin pertama\n• Poin <kedua>",
  },
  {
    pageNumber: 2,
    lines: [
      { text: "Sub Bagian", fontSize: 18 },
      { text: "Isi bagian kedua & penutup.", fontSize: 12 },
    ],
    text: "Sub Bagian\nIsi bagian kedua & penutup.",
  },
];

describe("PDF text conversion helpers", () => {
  it("builds plain text with page separators", () => {
    const output = buildPlainTextFromPages(SAMPLE_PAGES);
    expect(output).toContain("--- Halaman 1 ---");
    expect(output).toContain("--- Halaman 2 ---");
    expect(output).toContain("Isi bagian kedua & penutup.");
  });

  it("builds markdown headings, paragraphs, bullets, and page breaks", () => {
    const markdown = buildMarkdownFromPages(SAMPLE_PAGES);
    expect(markdown).toContain("# Judul Laporan");
    expect(markdown).toContain(
      "Pengantar dokumen ini. Kesimpulan akhir."
    );
    expect(markdown).toContain("- Poin pertama\n- Poin <kedua>");
    expect(markdown).toContain("## Sub Bagian");
    expect(markdown).toContain("\n\n---\n\n");
  });

  it("builds escaped HTML sections with lists", () => {
    const html = buildHtmlFromPages(SAMPLE_PAGES);
    expect(html).toContain("<h1>Judul Laporan</h1>");
    expect(html).toContain("<h2>Sub Bagian</h2>");
    expect(html).toContain("<li>Poin &lt;kedua&gt;</li>");
    expect(html).toContain("Isi bagian kedua &amp; penutup.");
    expect(html).toContain('data-page="1"');
    expect(html).not.toContain("<kedua>");
  });

  it("normalizes encrypted and invalid PDF errors", () => {
    expect(normalizePdfError({ name: "PasswordException" }).message).toBe(
      "PDF terenkripsi. Buka kunci berkas terlebih dahulu."
    );
    expect(normalizePdfError({ name: "InvalidPDFException" }).message).toBe(
      "Berkas PDF tidak valid atau rusak."
    );
  });
});
