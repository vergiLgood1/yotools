import {
  PDFDocument,
  PDFHexString,
  PDFName,
  type PDFPage,
} from "pdf-lib";
import { addPdfPageOnA4 } from "./pdf-a4";

export interface MergeBookmarkInput {
  bytes: ArrayBuffer;
  title?: string;
}

export interface MergeWithBookmarksResult {
  bytes: Uint8Array;
  pageCount: number;
  bookmarkCount: number;
}

function addBookmarks(
  doc: PDFDocument,
  bookmarks: Array<{ title: string; page: PDFPage }>
): void {
  if (bookmarks.length === 0) return;

  const { context, catalog } = doc;
  const itemRefs = bookmarks.map(() => context.nextRef());
  const outlinesRef = context.nextRef();
  const outlinesDict = context.obj({
    Type: "Outlines",
    Count: bookmarks.length,
  });

  bookmarks.forEach((bookmark, index) => {
    const dest = context.obj([]);
    dest.push(bookmark.page.ref);
    dest.push(PDFName.of("Fit"));

    const itemDict = context.obj({
      Title: PDFHexString.fromText(bookmark.title),
      Parent: outlinesRef,
      Dest: dest,
    });

    if (index > 0) {
      itemDict.set(PDFName.of("Prev"), itemRefs[index - 1]);
    }
    if (index < bookmarks.length - 1) {
      itemDict.set(PDFName.of("Next"), itemRefs[index + 1]);
    }
    context.assign(itemRefs[index], itemDict);
  });

  outlinesDict.set(PDFName.of("First"), itemRefs[0]);
  outlinesDict.set(
    PDFName.of("Last"),
    itemRefs[itemRefs.length - 1]
  );
  context.assign(outlinesRef, outlinesDict);
  catalog.set(PDFName.of("Outlines"), outlinesRef);
}

export async function mergePdfsWithBookmarks(
  inputs: MergeBookmarkInput[]
): Promise<MergeWithBookmarksResult> {
  if (inputs.length === 0) {
    throw new Error("Pilih minimal 1 berkas PDF untuk digabungkan.");
  }

  const merged = await PDFDocument.create();
  const bookmarks: Array<{ title: string; page: PDFPage }> = [];

  for (let index = 0; index < inputs.length; index += 1) {
    const input = inputs[index];
    const source = await PDFDocument.load(input.bytes);
    const sourcePages = source.getPages();
    if (sourcePages.length === 0) continue;

    let startPage: PDFPage | null = null;
    for (const page of sourcePages) {
      const outputPage = await addPdfPageOnA4(merged, page);
      if (!startPage) startPage = outputPage;
    }

    const title =
      input.title?.trim() || `Dokumen ${index + 1}`;
    if (startPage) {
      bookmarks.push({
        title,
        page: startPage,
      });
    }
  }

  if (merged.getPageCount() === 0) {
    throw new Error("Tidak ada halaman PDF yang dapat digabungkan.");
  }

  addBookmarks(merged, bookmarks);

  return {
    bytes: await merged.save({ useObjectStreams: true }),
    pageCount: merged.getPageCount(),
    bookmarkCount: bookmarks.length,
  };
}
