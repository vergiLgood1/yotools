import { describe, expect, it } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { fillPdfFormBuffer, inspectPdfForm } from "../pdf-form";

async function createFormPdf(): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 500]);
  const form = doc.getForm();

  form.createTextField("nama").addToPage(page, {
    x: 20,
    y: 450,
    width: 220,
    height: 24,
  });

  const catatan = form.createTextField("catatan");
  catatan.enableMultiline();
  catatan.addToPage(page, { x: 20, y: 390, width: 220, height: 50 });

  form.createCheckBox("setuju").addToPage(page, {
    x: 20,
    y: 360,
    width: 18,
    height: 18,
  });

  const kota = form.createDropdown("kota");
  kota.addOptions(["Bandung", "Jakarta"]);
  kota.select("Bandung");
  kota.addToPage(page, { x: 20, y: 320, width: 150, height: 24 });

  const ukuran = form.createRadioGroup("ukuran");
  ukuran.addOptionToPage("S", page, { x: 20, y: 280, width: 18, height: 18 });
  ukuran.addOptionToPage("M", page, { x: 60, y: 280, width: 18, height: 18 });

  const minat = form.createOptionList("minat");
  minat.addOptions(["Desain", "Kode", "Musik"]);
  minat.enableMultiselect();
  minat.addToPage(page, { x: 20, y: 180, width: 150, height: 70 });

  const bytes = await doc.save();
  return bytes.slice().buffer;
}

describe("PDF form helpers", () => {
  it("inspects field types, options, and defaults", async () => {
    const input = await createFormPdf();
    const inspection = await inspectPdfForm(input);

    expect(inspection.pageCount).toBe(1);
    expect(inspection.fields.map((field) => field.name)).toEqual([
      "nama",
      "catatan",
      "setuju",
      "kota",
      "ukuran",
      "minat",
    ]);

    const text = inspection.fields.find((field) => field.name === "nama");
    expect(text?.type).toBe("text");
    expect(text?.value).toBe("");

    const multiline = inspection.fields.find(
      (field) => field.name === "catatan"
    );
    expect(multiline?.multiline).toBe(true);

    const dropdown = inspection.fields.find((field) => field.name === "kota");
    expect(dropdown?.type).toBe("dropdown");
    expect(dropdown?.value).toBe("Bandung");
    expect(dropdown?.options).toEqual(["Bandung", "Jakarta"]);

    const radio = inspection.fields.find((field) => field.name === "ukuran");
    expect(radio?.type).toBe("radio");
    expect(radio?.options).toEqual(["S", "M"]);

    const list = inspection.fields.find((field) => field.name === "minat");
    expect(list?.type).toBe("optionlist");
    expect(list?.multiselect).toBe(true);
    expect(list?.value).toEqual([]);
  });

  it("fills all field types and optionally flattens the form", async () => {
    const input = await createFormPdf();
    const filledBytes = await fillPdfFormBuffer(input, {
      nama: "Budi",
      catatan: "Baris satu\nBaris dua",
      setuju: true,
      kota: "Jakarta",
      ukuran: "M",
      minat: ["Kode", "Musik"],
    });

    const inspection = await inspectPdfForm(filledBytes.slice().buffer);
    expect(
      Object.fromEntries(
        inspection.fields.map((field) => [field.name, field.value])
      )
    ).toEqual({
      nama: "Budi",
      catatan: "Baris satu\nBaris dua",
      setuju: true,
      kota: "Jakarta",
      ukuran: "M",
      minat: ["Kode", "Musik"],
    });

    const flattenedBytes = await fillPdfFormBuffer(
      input,
      { nama: "Siti", setuju: false },
      { flatten: true }
    );
    const flattened = await inspectPdfForm(flattenedBytes.slice().buffer);
    expect(flattened.fields).toHaveLength(0);
  });
});
